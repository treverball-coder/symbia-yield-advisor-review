import { readFileSync } from "node:fs";
import { join } from "node:path";

import { buildDynamicScenarioComparisonRows } from "../lib/sandbox/dynamicComparison";
import {
  createInitialScenarioSandboxState,
  updateScenarioInputs
} from "../lib/sandbox/scenarioState";
import type { ScenarioDefaultsFile, SyntheticProbabilisticSummariesFile } from "../lib/sandbox/schemaTypes";

const root = process.cwd();
const scenarioDefaultsPath = join(root, "data", "sandbox", "scenarioDefaults.json");
const summariesPath = join(root, "data", "sandbox", "syntheticProbabilisticSummaries.json");

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(message);
}

function main(): void {
  const defaultsFile = readJson<ScenarioDefaultsFile>(scenarioDefaultsPath);
  const summariesFile = readJson<SyntheticProbabilisticSummariesFile>(summariesPath);
  const allowedScenarioIds = defaultsFile.scenarios.map((scenario) => scenario.scenario_id);
  let state = createInitialScenarioSandboxState(defaultsFile);

  const scenarioForEdit = "high_risk_only";
  const baselineBefore = state.scenarios_by_id[scenarioForEdit].output?.summary.discounted_cumulative_rho_t_final ?? 0;
  state = updateScenarioInputs(state, defaultsFile, scenarioForEdit, { uplift: 0.2 });
  const baselineAfter = state.scenarios_by_id[scenarioForEdit].output?.summary.discounted_cumulative_rho_t_final ?? 0;
  assert(baselineAfter !== baselineBefore, "Edited input did not update discounted retained economics.");

  const activeOutput = state.scenarios_by_id[scenarioForEdit].output;
  assert(Boolean(activeOutput?.annual_outputs.length), "Active output annual series missing.");
  assert((activeOutput?.annual_outputs[0]?.rho_t ?? 0) >= 0, "Annual rho_t invalid.");
  assert((activeOutput?.summary.discounted_cumulative_roi_final ?? 0) >= 0, "Discounted cumulative ROI invalid.");

  const comparisonRows = buildDynamicScenarioComparisonRows(state, summariesFile, allowedScenarioIds);
  assert(comparisonRows.length === state.selected_scenario_ids.length, "Comparison row count does not match selected scenarios.");
  assert(comparisonRows.every((row) => row.not_recommendation), "Comparison row lost not-recommendation boundary.");
  assert(comparisonRows.every((row) => row.comparison_eligibility === "not_comparable" || (row.synthetic_comparison_order ?? 0) > 0), "Comparison ordering missing.");
  assert(comparisonRows.every((row) => allowedScenarioIds.includes(row.scenario_id)), "Unknown scenario in comparison rows.");
  assert(comparisonRows.every((row) => row.validation_status !== "fail"), "Unexpected validation failure in dynamic comparison rows.");

  console.log("Symbia Yield Phase 4G dynamic wiring check");
  console.log("Active scenario edited output changed: pass");
  console.log("Dynamic retained economics output: pass");
  console.log("Dynamic selected scenario comparison: pass");
  console.log("Not-recommendation boundary: pass");
  console.log("Scenario count:", comparisonRows.length);
}

main();
