import { readFileSync } from "node:fs";
import { join } from "node:path";

import { computeForScenario } from "../lib/sandbox/deterministicEngine";
import { buildProbabilisticAdapterOutput, validateProbabilisticSummaryFile } from "../lib/sandbox/probabilisticAdapter";
import { buildEngineInputFromEditableInputs } from "../lib/sandbox/scenarioState";
import type { ScenarioDefaultsFile, SyntheticProbabilisticSummariesFile } from "../lib/sandbox/schemaTypes";

const root = process.cwd();
const scenarioDefaultsPath = join(root, "data", "sandbox", "scenarioDefaults.json");
const summariesPath = join(root, "data", "sandbox", "syntheticProbabilisticSummaries.json");

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

function main(): void {
  const defaultsFile = readJson<ScenarioDefaultsFile>(scenarioDefaultsPath);
  const summariesFile = readJson<SyntheticProbabilisticSummariesFile>(summariesPath);
  const allowedScenarioIds = defaultsFile.scenarios.map((scenario) => scenario.scenario_id);
  const fileValidation = validateProbabilisticSummaryFile(summariesFile, allowedScenarioIds);

  const rows = defaultsFile.scenarios.map((scenario) => {
    const engineInput = buildEngineInputFromEditableInputs(defaultsFile, scenario.inputs);
    const deterministicOutput = computeForScenario(engineInput, false);
    const overlay = buildProbabilisticAdapterOutput(deterministicOutput, summariesFile, allowedScenarioIds);
    return {
      scenario_id: scenario.scenario_id,
      scenario_label: scenario.scenario_label,
      deterministic_status: deterministicOutput.validation_status.overall_status,
      overlay_status: overlay.validation_status.overall_status,
      protected_field_scan: overlay.validation_status.protected_field_scan_status,
      scenario_alignment: overlay.validation_status.scenario_alignment_status,
      disclosure: overlay.disclosure_flags.reviewer_safe && overlay.disclosure_flags.synthetic_probabilistic_overlay_only ? "pass" : "fail"
    };
  });

  console.log("Symbia Yield Phase 4F probabilistic adapter check");
  console.log("Mode: reviewer-safe synthetic probabilistic overlay only");
  console.log("");
  console.table(rows);
  console.log("Summary file validation:", fileValidation.overall_status);
  console.log("Protected-field scan:", fileValidation.protected_field_scan_status);
  console.log("Scenario alignment:", fileValidation.scenario_alignment_status);

  const failed =
    fileValidation.overall_status === "fail" ||
    fileValidation.protected_field_scan_status === "fail" ||
    fileValidation.scenario_alignment_status === "fail" ||
    rows.some((row) => row.deterministic_status === "fail" || row.overlay_status === "fail" || row.protected_field_scan === "fail" || row.scenario_alignment === "fail" || row.disclosure === "fail");

  if (failed) process.exitCode = 1;
}

main();
