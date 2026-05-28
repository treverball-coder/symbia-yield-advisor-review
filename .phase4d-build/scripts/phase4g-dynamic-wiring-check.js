"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const dynamicComparison_1 = require("../lib/sandbox/dynamicComparison");
const scenarioState_1 = require("../lib/sandbox/scenarioState");
const root = process.cwd();
const scenarioDefaultsPath = (0, node_path_1.join)(root, "data", "sandbox", "scenarioDefaults.json");
const summariesPath = (0, node_path_1.join)(root, "data", "sandbox", "syntheticProbabilisticSummaries.json");
function readJson(path) {
    return JSON.parse((0, node_fs_1.readFileSync)(path, "utf8"));
}
function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}
function main() {
    const defaultsFile = readJson(scenarioDefaultsPath);
    const summariesFile = readJson(summariesPath);
    const allowedScenarioIds = defaultsFile.scenarios.map((scenario) => scenario.scenario_id);
    let state = (0, scenarioState_1.createInitialScenarioSandboxState)(defaultsFile);
    const scenarioForEdit = "high_risk_only";
    const baselineBefore = state.scenarios_by_id[scenarioForEdit].output?.summary.discounted_cumulative_rho_t_final ?? 0;
    state = (0, scenarioState_1.updateScenarioInputs)(state, defaultsFile, scenarioForEdit, { uplift: 0.2 });
    const baselineAfter = state.scenarios_by_id[scenarioForEdit].output?.summary.discounted_cumulative_rho_t_final ?? 0;
    assert(baselineAfter !== baselineBefore, "Edited input did not update discounted retained economics.");
    const activeOutput = state.scenarios_by_id[scenarioForEdit].output;
    assert(Boolean(activeOutput?.annual_outputs.length), "Active output annual series missing.");
    assert((activeOutput?.annual_outputs[0]?.rho_t ?? 0) >= 0, "Annual rho_t invalid.");
    assert((activeOutput?.summary.discounted_cumulative_roi_final ?? 0) >= 0, "Discounted cumulative ROI invalid.");
    const comparisonRows = (0, dynamicComparison_1.buildDynamicScenarioComparisonRows)(state, summariesFile, allowedScenarioIds);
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
