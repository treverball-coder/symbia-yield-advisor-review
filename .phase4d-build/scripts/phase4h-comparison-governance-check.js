"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const dynamicComparison_1 = require("../lib/sandbox/dynamicComparison");
const scenarioState_1 = require("../lib/sandbox/scenarioState");
const scanForbiddenFields_1 = require("../lib/validation/scanForbiddenFields");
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
function approxEqual(a, b, tolerance = 1e-6) {
    return Math.abs(a - b) <= tolerance;
}
function main() {
    const defaultsFile = readJson(scenarioDefaultsPath);
    const summariesFile = readJson(summariesPath);
    const allowedScenarioIds = defaultsFile.scenarios.map((scenario) => scenario.scenario_id);
    let state = (0, scenarioState_1.createInitialScenarioSandboxState)(defaultsFile);
    const validResult = (0, dynamicComparison_1.buildDynamicScenarioComparisonResult)(state, summariesFile, allowedScenarioIds);
    assert(validResult.not_recommendation === true, "Comparison result lost not-recommendation boundary.");
    assert(validResult.conservative_boundary_label === "synthetic comparison order", "Conservative boundary label missing.");
    assert(validResult.rows.length === state.selected_scenario_ids.length, "Comparison row count mismatch.");
    assert(validResult.rows.every((row) => row.not_recommendation), "A comparison row lost not-recommendation boundary.");
    assert(validResult.rows.every((row) => row.comparison_basis === "discounted_cumulative_rho_t"), "Comparison basis drifted from locked governance basis.");
    assert(validResult.rows.every((row) => row.conservative_comparison_note.includes("not a recommendation")), "Conservative comparison note missing.");
    assert(validResult.rows.filter((row) => row.comparison_eligibility === "comparable").every((row) => row.synthetic_comparison_order !== null), "Comparable rows must have order labels.");
    const baselineRuntime = state.scenarios_by_id[state.baseline_scenario_id];
    const baselineRow = validResult.rows.find((row) => row.scenario_id === state.baseline_scenario_id);
    assert(Boolean(baselineRuntime.output), "Baseline output missing.");
    assert(Boolean(baselineRow), "Baseline row missing.");
    assert(approxEqual(baselineRow?.delta_discounted_cumulative_rho_t_vs_baseline ?? Number.NaN, 0), "Baseline retained delta should be zero.");
    assert(approxEqual(baselineRow?.delta_discounted_cumulative_roi_vs_baseline ?? Number.NaN, 0), "Baseline ROI delta should be zero.");
    assert(approxEqual(baselineRow?.delta_year_10_rho_t_vs_baseline ?? Number.NaN, 0), "Baseline year 10 rho_t delta should be zero.");
    const scenarioForInvalid = "high_risk_only";
    state = (0, scenarioState_1.updateScenarioInputs)(state, defaultsFile, scenarioForInvalid, { q_t_scalar: 1.25 });
    const invalidResult = (0, dynamicComparison_1.buildDynamicScenarioComparisonResult)(state, summariesFile, allowedScenarioIds);
    const invalidRow = invalidResult.rows.find((row) => row.scenario_id === scenarioForInvalid);
    assert(Boolean(invalidRow), "Invalid scenario row missing.");
    assert(invalidRow?.comparison_eligibility === "not_comparable", "Invalid scenario should be not comparable.");
    assert(invalidRow?.synthetic_comparison_order === null, "Invalid scenario should not receive a valid order.");
    assert(invalidRow?.synthetic_comparison_order_label === "not comparable", "Invalid scenario should display not comparable label.");
    assert(invalidResult.rows.filter((row) => row.comparison_eligibility === "comparable").every((row) => row.validation_status !== "fail"), "Failed scenarios must not rank as comparable.");
    assert(invalidResult.rows.filter((row) => row.comparison_eligibility === "comparable").length < invalidResult.rows.length, "Invalid scenario did not reduce comparable row count.");
    const scanIssues = (0, scanForbiddenFields_1.scanForbiddenFields)({ validResult, invalidResult }).filter((issue) => issue.severity === "error");
    assert(scanIssues.length === 0, `Forbidden field scan failed: ${scanIssues.map((issue) => `${issue.path}: ${issue.message}`).join("; ")}`);
    assert(state.selected_scenario_ids.length <= state.max_scenarios, "Scenario count exceeds Phase 4H limit.");
    console.log("Symbia Yield Phase 4H comparison governance check");
    console.log("Conservative comparison basis: pass");
    console.log("Baseline deltas: pass");
    console.log("Invalid scenario exclusion: pass");
    console.log("Not-recommendation boundary: pass");
    console.log("Forbidden-field scan: pass");
    console.log("Scenario count:", state.selected_scenario_ids.length);
}
main();
