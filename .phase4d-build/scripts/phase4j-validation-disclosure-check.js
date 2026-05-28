"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const validationSummary_1 = require("../lib/sandbox/validationSummary");
const dynamicComparison_1 = require("../lib/sandbox/dynamicComparison");
const probabilisticAdapter_1 = require("../lib/sandbox/probabilisticAdapter");
const influenceMapState_1 = require("../lib/sandbox/influenceMapState");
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
function buildSummaryForState(state, defaultsFile, summariesFile) {
    const allowedScenarioIds = defaultsFile.scenarios.map((scenario) => scenario.scenario_id);
    const activeRuntime = state.scenarios_by_id[state.active_scenario_id];
    const activeOutput = activeRuntime?.output;
    const overlay = activeOutput ? (0, probabilisticAdapter_1.buildProbabilisticAdapterOutput)(activeOutput, summariesFile, allowedScenarioIds) : undefined;
    const comparison = (0, dynamicComparison_1.buildDynamicScenarioComparisonResult)(state, summariesFile, allowedScenarioIds);
    const influence = (0, influenceMapState_1.buildInfluenceMapState)(activeRuntime, overlay);
    const summary = (0, validationSummary_1.buildCentralSandboxValidationSummary)(state, summariesFile, allowedScenarioIds, comparison, influence);
    return { summary, comparison, influence, overlay };
}
function assertNoApiOrServerActionSurface() {
    assert(!(0, node_fs_1.existsSync)((0, node_path_1.join)(root, "app", "api")), "app/api directory must not exist in Phase 4J.");
    const packageJson = (0, node_fs_1.readFileSync)((0, node_path_1.join)(root, "package.json"), "utf8");
    assert(!/server\s+action/i.test(packageJson), "Package metadata must not introduce server actions.");
}
function main() {
    const defaultsFile = readJson(scenarioDefaultsPath);
    const summariesFile = readJson(summariesPath);
    const allowedScenarioIds = defaultsFile.scenarios.map((scenario) => scenario.scenario_id);
    let state = (0, scenarioState_1.createInitialScenarioSandboxState)(defaultsFile);
    const defaultResult = buildSummaryForState(state, defaultsFile, summariesFile);
    assert(defaultResult.summary.overall_status === "pass", `Default central validation should pass, got ${defaultResult.summary.overall_status}.`);
    assert(!(0, validationSummary_1.shouldDisableDynamicDisplays)(defaultResult.summary), "Default central validation should allow dynamic displays.");
    assert(defaultResult.summary.required_disclosure_labels.includes("Synthetic sandbox"), "Synthetic sandbox disclosure label missing.");
    assert(defaultResult.summary.required_disclosure_labels.includes("Probabilistic overlay only"), "Probabilistic overlay disclosure label missing.");
    assert(defaultResult.summary.required_disclosure_labels.includes("Production architecture deferred"), "Production architecture deferred label missing.");
    const scenarioId = "high_risk_only";
    state = (0, scenarioState_1.updateScenarioInputs)(state, defaultsFile, scenarioId, { q_t_scalar: 1.2 });
    state = { ...state, active_scenario_id: scenarioId };
    const invalidResult = buildSummaryForState(state, defaultsFile, summariesFile);
    const invalidRow = invalidResult.comparison.rows.find((row) => row.scenario_id === scenarioId);
    assert(invalidResult.summary.overall_status === "fail", "Invalid scenario should produce central validation fail status.");
    assert((0, validationSummary_1.shouldDisableDynamicDisplays)(invalidResult.summary), "Invalid scenario should fail closed for dynamic displays.");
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
    };
    const injectedResult = buildSummaryForState(injectedState, defaultsFile, summariesFile);
    assert(injectedResult.summary.overall_status === "fail", "Forbidden-field injection should fail central validation.");
    assert((0, validationSummary_1.shouldDisableDynamicDisplays)(injectedResult.summary), "Forbidden-field injection should disable dynamic displays.");
    assert(injectedResult.summary.component_statuses.some((component) => component.component_id === "forbidden_field_scan" && component.status === "fail"), "Forbidden-field component should fail.");
    assert(injectedResult.summary.component_statuses.some((component) => component.component_id === "disclosure_completeness" && component.status === "fail"), "Disclosure component should fail when production_api_allowed is true.");
    const directForbiddenScan = (0, scanForbiddenFields_1.scanForbiddenFields)({ api_route: "/api/test", production_payload: true }).filter((issue) => issue.severity === "error");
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
