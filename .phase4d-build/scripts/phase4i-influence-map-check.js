"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const probabilisticAdapter_1 = require("../lib/sandbox/probabilisticAdapter");
const scenarioState_1 = require("../lib/sandbox/scenarioState");
const influenceMapState_1 = require("../lib/sandbox/influenceMapState");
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
const protectedGraphTerms = [
    /bayesian graph/i,
    /posterior source/i,
    /posterior lineage/i,
    /compression rule/i,
    /traceability reference/i,
    /protected weight/i,
    /production controller/i,
    /production recommendation/i
];
function assertNoProtectedGraphTerms(value) {
    const serialized = JSON.stringify(value);
    protectedGraphTerms.forEach((pattern) => {
        assert(!pattern.test(serialized), `Protected graph or production term detected: ${pattern}`);
    });
}
function main() {
    const defaultsFile = readJson(scenarioDefaultsPath);
    const summariesFile = readJson(summariesPath);
    const allowedScenarioIds = defaultsFile.scenarios.map((scenario) => scenario.scenario_id);
    let state = (0, scenarioState_1.createInitialScenarioSandboxState)(defaultsFile);
    const scenarioId = "high_risk_only";
    const baselineRuntime = state.scenarios_by_id[scenarioId];
    const baselineChangedKeys = (0, influenceMapState_1.getChangedInputKeys)(baselineRuntime.current_inputs, baselineRuntime.defaults);
    assert(baselineChangedKeys.length === 0, "Default scenario should not report changed inputs.");
    const qMapping = (0, influenceMapState_1.mapInputKeyToInfluence)("q_t_scalar");
    assert(qMapping.nodes.length === 1 && qMapping.nodes[0] === "node_q_t", "q_t change should highlight q_t node only.");
    assert(qMapping.edges.includes("edge_q_to_A") && qMapping.edges.includes("edge_A_to_rho") && qMapping.edges.includes("edge_rho_to_roi"), "q_t change should highlight downstream safe edges.");
    const aMapping = (0, influenceMapState_1.mapInputKeyToInfluence)("A_t_scalar");
    assert(aMapping.nodes.length === 1 && aMapping.nodes[0] === "node_A_t", "A_t change should highlight attribution-visible node only.");
    assert(!aMapping.nodes.includes("node_q_t"), "A_t change must not rewrite q_t node.");
    assert(aMapping.edges.includes("edge_A_to_rho") && aMapping.edges.includes("edge_rho_to_roi"), "A_t change should highlight downstream safe edges.");
    const rhoMapping = (0, influenceMapState_1.mapInputKeyToInfluence)("rho_t_scalar");
    assert(rhoMapping.nodes.length === 1 && rhoMapping.nodes[0] === "node_rho_t", "rho_t change should highlight realization node only.");
    assert(!rhoMapping.nodes.includes("node_q_t") && !rhoMapping.nodes.includes("node_A_t"), "rho_t change must not rewrite q_t or A_t nodes.");
    assert(rhoMapping.edges.includes("edge_rho_to_roi"), "rho_t change should highlight retained-economics edge.");
    const costMapping = (0, influenceMapState_1.mapInputKeyToInfluence)("program_cost_pmpy");
    assert(costMapping.nodes.includes("node_roi"), "Program cost should affect ROI / retained economics node.");
    assert(!costMapping.nodes.includes("node_q_t") && !costMapping.nodes.includes("node_A_t") && !costMapping.nodes.includes("node_rho_t"), "Program cost must not rewrite q_t/A_t/rho_t stages.");
    state = (0, scenarioState_1.updateScenarioInputs)(state, defaultsFile, scenarioId, {
        q_t_scalar: 0.7,
        A_t_scalar: 0.72,
        rho_t_scalar: 0.58,
        program_cost_pmpy: 168
    });
    const activeRuntime = state.scenarios_by_id[scenarioId];
    const output = activeRuntime.output;
    assert(Boolean(output), "Edited scenario output missing.");
    const overlay = (0, probabilisticAdapter_1.buildProbabilisticAdapterOutput)(output, summariesFile, allowedScenarioIds);
    const influenceState = (0, influenceMapState_1.buildInfluenceMapState)(activeRuntime, overlay);
    assert(influenceState.disclosure_level === "reviewer_safe", "Influence state must remain reviewer_safe.");
    assert(!influenceState.disabled, `Influence state unexpectedly disabled: ${influenceState.disabled_reason ?? "unknown"}`);
    assert(influenceState.changed_input_keys.includes("q_t_scalar"), "q_t_scalar edit not detected.");
    assert(influenceState.changed_input_keys.includes("A_t_scalar"), "A_t_scalar edit not detected.");
    assert(influenceState.changed_input_keys.includes("rho_t_scalar"), "rho_t_scalar edit not detected.");
    assert(influenceState.changed_input_keys.includes("program_cost_pmpy"), "program_cost_pmpy edit not detected.");
    assert(influenceState.highlighted_node_ids.includes("node_q_t"), "q_t node not highlighted.");
    assert(influenceState.highlighted_node_ids.includes("node_A_t"), "A_t node not highlighted.");
    assert(influenceState.highlighted_node_ids.includes("node_rho_t"), "rho_t node not highlighted.");
    assert(influenceState.highlighted_node_ids.includes("node_roi"), "ROI / retained economics node not highlighted.");
    assert(influenceState.highlighted_edge_ids.includes("edge_q_to_A"), "q_t downstream edge not highlighted.");
    assert(influenceState.highlighted_edge_ids.includes("edge_A_to_rho"), "A_t downstream edge not highlighted.");
    assert(influenceState.highlighted_edge_ids.includes("edge_rho_to_roi"), "rho_t downstream edge not highlighted.");
    assert(influenceState.why_changed_messages.some((message) => message.input_key === "A_t_scalar" && message.affected_stage_id === "stage_A_t"), "A_t why-changed message missing.");
    const invalidState = (0, scenarioState_1.updateScenarioInputs)(state, defaultsFile, scenarioId, { q_t_scalar: 1.2 });
    const disabledInfluenceState = (0, influenceMapState_1.buildInfluenceMapState)(invalidState.scenarios_by_id[scenarioId], overlay);
    assert(disabledInfluenceState.disabled, "Influence highlighting should disable when active scenario validation fails.");
    const scanIssues = (0, scanForbiddenFields_1.scanForbiddenFields)({ influenceState, disabledInfluenceState }).filter((issue) => issue.severity === "error");
    assert(scanIssues.length === 0, `Forbidden field scan failed: ${scanIssues.map((issue) => `${issue.path}: ${issue.message}`).join("; ")}`);
    assertNoProtectedGraphTerms({ influenceState, disabledInfluenceState });
    assert(state.selected_scenario_ids.length <= state.max_scenarios, "Scenario count exceeds Phase 4I limit.");
    console.log("Symbia Yield Phase 4I influence map check");
    console.log("Changed input mapping: pass");
    console.log("q_t / A_t / rho_t visual separation: pass");
    console.log("Program cost boundary: pass");
    console.log("Validation disable behavior: pass");
    console.log("Forbidden-field scan: pass");
    console.log("Scenario count:", state.selected_scenario_ids.length);
}
main();
