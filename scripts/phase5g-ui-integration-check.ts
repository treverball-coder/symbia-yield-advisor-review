import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import scenarioDefaultsFile from "../data/sandbox/scenarioDefaults.json";
import { computeForScenario } from "../lib/sandbox/deterministicEngine";
import { buildProbabilisticUiAdapterOutput } from "../lib/sandbox/probabilisticUiAdapter";
import type { DeterministicEngineInput, ScenarioDefaultsFile } from "../lib/sandbox/schemaTypes";
import type { CorePropagationStageId } from "../lib/sandbox/probabilisticTypes";
import { scanForbiddenFields } from "../lib/validation/scanForbiddenFields";

const scenarioDefaults = scenarioDefaultsFile as ScenarioDefaultsFile;
const ROOT = process.cwd();
const EXPECTED_CORE_ORDER: CorePropagationStageId[] = ["DeltaC_t", "q_t", "A_t", "rho_t"];
const REQUIRED_DISCLOSURE_LABELS = [
  "Local deterministic calculation",
  "Synthetic probabilistic range",
  "Not pilot-calibrated",
  "No real customer data",
  "No production recommendation",
  "Protected mechanics excluded"
] as const;

const FORBIDDEN_UI_LANGUAGE: RegExp[] = [
  /\brecommended\b/i,
  /\bbest\b/i,
  /\bapproved\b/i,
  /investment[-_\s]+ready/i,
  /actuarially[-_\s]+certified/i,
  /guaranteed[-_\s]+savings/i,
  /validated\s+recommendation/i,
  /pilot[-_\s]+calibrated\s+(confidence|result|estimate)/i,
  /production[-_\s]+ready/i
];

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

function buildDeterministicInput(scenarioIndex: number): DeterministicEngineInput {
  const scenario = scenarioDefaults.scenarios[scenarioIndex];
  return {
    ...scenario.inputs,
    years: scenarioDefaults.base_inputs.years,
    tiers: scenarioDefaults.base_inputs.tiers,
    uplift_multipliers: scenarioDefaults.base_inputs.uplift_multipliers,
    calculation_mode: "deterministic_local_synthetic"
  };
}

function walkFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((entry) => {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) return walkFiles(fullPath);
    return [fullPath];
  });
}

function scanNoApiRoutesOrServerActions(): void {
  const files = walkFiles(ROOT).filter((path) =>
    !path.includes("node_modules") &&
    !path.includes(".next") &&
    !path.includes(".phase4d-build") &&
    !path.includes(".git")
  );

  const apiRouteFiles = files.filter((path) => {
    const rel = relative(ROOT, path).replace(/\\/g, "/");
    return rel.startsWith("app/api/") || rel.endsWith("/route.ts") || rel.endsWith("/route.tsx");
  });

  const serverActionFiles = files.filter((path) => {
    if (!/\.(ts|tsx|js|jsx)$/.test(path)) return false;
    const text = readFileSync(path, "utf8");
    const singleQuoteDirective = "'use " + "server'";
    const doubleQuoteDirective = '"use ' + 'server"';
    return text.includes(singleQuoteDirective) || text.includes(doubleQuoteDirective);
  });

  assert(apiRouteFiles.length === 0, `API route files introduced: ${apiRouteFiles.join(", ")}`);
  assert(serverActionFiles.length === 0, `Server action files introduced: ${serverActionFiles.join(", ")}`);
}

function scanUnsafeUiLanguage(value: unknown, path = "root"): string[] {
  const issues: string[] = [];
  if (Array.isArray(value)) {
    value.forEach((item, index) => issues.push(...scanUnsafeUiLanguage(item, `${path}[${index}]`)));
    return issues;
  }
  if (value !== null && typeof value === "object") {
    Object.entries(value as Record<string, unknown>).forEach(([key, nestedValue]) => {
      issues.push(...scanUnsafeUiLanguage(nestedValue, `${path}.${key}`));
    });
    return issues;
  }
  if (typeof value !== "string") return issues;

  // This exact label is required as a boundary marker and is not decision advice.
  if (value === "No production recommendation") return issues;

  FORBIDDEN_UI_LANGUAGE.forEach((pattern) => {
    if (pattern.test(value)) issues.push(`${path}: ${String(pattern)} in ${JSON.stringify(value)}`);
  });
  return issues;
}

function assertCollapsedUiSource(): void {
  const source = readFileSync(join(ROOT, "components/sandbox/LocalScenarioSandbox.tsx"), "utf8");
  ["Synthetic probabilistic range", "Stage uncertainty propagation", "Synthetic uncertainty posture"].forEach((title) => {
    const pattern = new RegExp(`<DetailsSection title=\\"${title}\\" label=\\"collapsed\\">`);
    assert(pattern.test(source), `Collapsed-by-default container missing or not labeled collapsed: ${title}`);
  });

  assert(!/title=\"Synthetic probabilistic range\"[^>]*open=/.test(source), "Synthetic probabilistic range container must not be forced open.");
  assert(!/title=\"Stage uncertainty propagation\"[^>]*open=/.test(source), "Stage uncertainty propagation container must not be forced open.");
  assert(!/title=\"Synthetic uncertainty posture\"[^>]*open=/.test(source), "Synthetic uncertainty posture container must not be forced open.");
}

function assertUiAdapterOutput(): void {
  const deterministicInput = buildDeterministicInput(0);
  const deterministicOutput = computeForScenario(deterministicInput, false);
  const uiOutput = buildProbabilisticUiAdapterOutput(deterministicInput, deterministicOutput);

  assert(uiOutput.display_mode === "reviewer_safe_minimal_ui", "UI adapter display mode mismatch.");
  assert(uiOutput.deterministic_control.label === "Local deterministic calculation", "Deterministic control label missing.");
  assert(uiOutput.synthetic_probabilistic_range.label === "Synthetic probabilistic range", "Probabilistic range label missing.");
  assert(uiOutput.deterministic_probabilistic_distinction_preserved === true, "Deterministic/probabilistic distinction flag failed.");
  assert(uiOutput.retained_economics_roi_downstream_of_rho_t === true, "Retained economics / ROI downstream guard failed.");
  assert(uiOutput.protected_internals_excluded_from_ui === true, "Protected internals exclusion flag failed.");
  assert(uiOutput.runtime_output.distribution_summary.economic_summary_status === "phase5e_downstream_of_rho_t", "Phase 5E economic summary not present in UI output.");
  assert(uiOutput.runtime_output.distribution_summary.stage_propagation_status === "phase5d_seeded_synthetic_stage_propagated", "Phase 5D stage propagation not present in UI output.");

  REQUIRED_DISCLOSURE_LABELS.forEach((label) => {
    assert(uiOutput.disclosure_labels.includes(label), `Required UI disclosure label missing: ${label}`);
  });

  assert(JSON.stringify(uiOutput.stage_uncertainty_propagation.pathway_order) === JSON.stringify(EXPECTED_CORE_ORDER), "Core pathway order drifted in UI adapter.");
  EXPECTED_CORE_ORDER.forEach((stageId, index) => {
    const stage = uiOutput.stage_uncertainty_propagation.final_year_stage_ranges.find((candidate) => candidate.stage_id === stageId);
    if (stage === undefined) throw new Error(`UI adapter missing ${stageId} stage.`);
    assert(stage.pathway_position === index + 1, `UI adapter ${stageId} pathway position mismatch.`);
    assert(Number.isFinite(stage.p05) && Number.isFinite(stage.p50) && Number.isFinite(stage.p95), `${stageId} UI interval is non-finite.`);
    assert(stage.p05 <= stage.p50 && stage.p50 <= stage.p95, `${stageId} UI interval order failed.`);
  });

  [
    uiOutput.synthetic_probabilistic_range.retained_economics,
    uiOutput.synthetic_probabilistic_range.roi
  ].forEach((interval, index) => {
    assert(Number.isFinite(interval.p05) && Number.isFinite(interval.p50) && Number.isFinite(interval.p95), `UI economic interval ${index} is non-finite.`);
    assert(interval.p05 <= interval.p50 && interval.p50 <= interval.p95, `UI economic interval ${index} order failed.`);
  });

  assert(uiOutput.synthetic_uncertainty_posture.probability_of_positive_retained_economics >= 0 && uiOutput.synthetic_uncertainty_posture.probability_of_positive_retained_economics <= 1, "Positive retained economics probability out of bounds.");
  assert(uiOutput.synthetic_uncertainty_posture.probability_of_clearing_program_cost_threshold >= 0 && uiOutput.synthetic_uncertainty_posture.probability_of_clearing_program_cost_threshold <= 1, "Program cost threshold probability out of bounds.");

  const forbiddenIssues = scanForbiddenFields(uiOutput).filter((issue) => issue.severity === "error");
  assert(forbiddenIssues.length === 0, `Forbidden field scan failed for UI adapter output: ${JSON.stringify(forbiddenIssues, null, 2)}`);

  const unsafeLanguageIssues = scanUnsafeUiLanguage(uiOutput);
  assert(unsafeLanguageIssues.length === 0, `Unsafe UI language detected: ${unsafeLanguageIssues.join("; ")}`);
}

function main(): void {
  assertUiAdapterOutput();
  assertCollapsedUiSource();
  scanNoApiRoutesOrServerActions();
  console.log("Phase 5G UI integration check passed: reviewer-safe minimal UI adapter, collapsed probabilistic containers, q/A/rho UI separation, no protected fields, and no API/server-action surfaces.");
}

main();
