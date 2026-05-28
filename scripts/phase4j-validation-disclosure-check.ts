import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { buildCentralSandboxValidationSummary, shouldDisableDynamicDisplays } from "../lib/sandbox/validationSummary";
import { buildDynamicScenarioComparisonResult } from "../lib/sandbox/dynamicComparison";
import { buildProbabilisticAdapterOutput } from "../lib/sandbox/probabilisticAdapter";
import { buildInfluenceMapState } from "../lib/sandbox/influenceMapState";
import { createInitialScenarioSandboxState, updateScenarioInputs } from "../lib/sandbox/scenarioState";
import { scanForbiddenFields } from "../lib/validation/scanForbiddenFields";
import type { ScenarioDefaultsFile, ScenarioSandboxState, SyntheticProbabilisticSummariesFile } from "../lib/sandbox/schemaTypes";

const root = process.cwd();
const scenarioDefaultsPath = join(root, "data", "sandbox", "scenarioDefaults.json");
const summariesPath = join(root, "data", "sandbox", "syntheticProbabilisticSummaries.json");

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(message);
}

function buildSummaryForState(
  state: ScenarioSandboxState,
  defaultsFile: ScenarioDefaultsFile,
  summariesFile: SyntheticProbabilisticSummariesFile
) {
  const allowedScenarioIds = defaultsFile.scenarios.map((scenario) => scenario.scenario_id);
  const activeRuntime = state.scenarios_by_id[state.active_scenario_id];
  const activeOutput = activeRuntime?.output;
  const overlay = activeOutput ? buildProbabilisticAdapterOutput(activeOutput, summariesFile, allowedScenarioIds) : undefined;
  const comparison = buildDynamicScenarioComparisonResult(state, summariesFile, allowedScenarioIds);
  const influence = buildInfluenceMapState(activeRuntime, overlay);
  const summary = buildCentralSandboxValidationSummary(state, summariesFile, allowedScenarioIds, comparison, influence);

  return { summary, comparison, influence, overlay };
}

function assertNoApiOrServerActionSurface(): void {
  assert(!existsSync(join(root, "app", "api")), "app/api directory must not exist in Phase 4J.");
  const packageJson = readFileSync(join(root, "package.json"), "utf8");
  assert(!/server\s+action/i.test(packageJson), "Package metadata must not introduce server actions.");
}

function main(): void {
  const defaultsFile = readJson<ScenarioDefaultsFile>(scenarioDefaultsPath);
  const summariesFile = readJson<SyntheticProbabilisticSummariesFile>(summariesPath);
  const allowedScenarioIds = defaultsFile.scenarios.map((scenario) => scenario.scenario_id);
  let state = createInitialScenarioSandboxState(defaultsFile);

  const defaultResult = buildSummaryForState(state, defaultsFile, summariesFile);
  assert(defaultResult.summary.overall_status === "pass", `Default central validation should pass, got ${defaultResult.summary.overall_status}.`);
  assert(!shouldDisableDynamicDisplays(defaultResult.summary), "Default central validation should allow dynamic displays.");
  assert(defaultResult.summary.required_disclosure_labels.includes("Synthetic sandbox"), "Synthetic sandbox disclosure label missing.");
  assert(defaultResult.summary.required_disclosure_labels.includes("Probabilistic overlay only"), "Probabilistic overlay disclosure label missing.");
  assert(defaultResult.summary.required_disclosure_labels.includes("Production architecture deferred"), "Production architecture deferred label missing.");

  const scenarioId = "high_risk_only";
  state = updateScenarioInputs(state, defaultsFile, scenarioId, { q_t_scalar: 1.2 });
  state = { ...state, active_scenario_id: scenarioId };
  const invalidResult = buildSummaryForState(state, defaultsFile, summariesFile);
  const invalidRow = invalidResult.comparison.rows.find((row) => row.scenario_id === scenarioId);
  assert(invalidResult.summary.overall_status === "fail", "Invalid scenario should produce central validation fail status.");
  assert(shouldDisableDynamicDisplays(invalidResult.summary), "Invalid scenario should fail closed for dynamic displays.");
  assert(invalidRow?.comparison_eligibility === "not_comparable", "Invalid scenario should not be comparable.");
  assert(invalidRow?.synthetic_comparison_order === null, "Invalid scenario should not receive comparison order.");
  assert(invalidResult.influence.disabled, "Influence map should disable for failed active scenario.");

  const injectedState = {
    ...state,
    disclosure_status: {
      ...state.disclosure_status,
      production_api_allowed: true
    },
    api_route: "/api/unsafe-production-route"
  } as unknown as ScenarioSandboxState;
  const injectedResult = buildSummaryForState(injectedState, defaultsFile, summariesFile);
  assert(injectedResult.summary.overall_status === "fail", "Forbidden-field injection should fail central validation.");
  assert(shouldDisableDynamicDisplays(injectedResult.summary), "Forbidden-field injection should disable dynamic displays.");
  assert(injectedResult.summary.component_statuses.some((component) => component.component_id === "forbidden_field_scan" && component.status === "fail"), "Forbidden-field component should fail.");
  assert(injectedResult.summary.component_statuses.some((component) => component.component_id === "disclosure_completeness" && component.status === "fail"), "Disclosure component should fail when production_api_allowed is true.");

  const directForbiddenScan = scanForbiddenFields({ api_route: "/api/test", production_payload: true }).filter((issue) => issue.severity === "error");
  assert(directForbiddenScan.length >= 2, "Direct forbidden-field injection was not detected.");

  const baselineOutput = state.scenarios_by_id.baseline.output;
  assert(Boolean(baselineOutput), "Baseline output missing.");
  const chainChecks = baselineOutput?.validation_status.checks.map((check) => check.check_id) ?? [];
  assert(chainChecks.includes("q_t_chain"), "q_t chain validation missing.");
  assert(chainChecks.includes("A_t_chain"), "A_t chain validation missing.");
  assert(chainChecks.includes("rho_t_chain"), "rho_t chain validation missing.");

  assert(defaultsFile.scenarios.length <= 6, "Default scenario set exceeds six scenarios.");
  assert(allowedScenarioIds.length === defaultsFile.scenarios.length, "Allowed scenario ID alignment failed.");
  assertNoApiOrServerActionSurface();

  console.log("Symbia Yield Phase 4J validation/disclosure check");
  console.log("Central validation summary: pass");
  console.log("Invalid scenario fail-closed behavior: pass");
  console.log("Forbidden-field injection detection: pass");
  console.log("Disclosure labels: pass");
  console.log("No API/server-action surface: pass");
  console.log("q_t / A_t / rho_t separation checks: pass");
}

main();
