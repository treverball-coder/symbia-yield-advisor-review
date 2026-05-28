"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const dynamicComparison_1 = require("../lib/sandbox/dynamicComparison");
const probabilisticAdapter_1 = require("../lib/sandbox/probabilisticAdapter");
const scenarioState_1 = require("../lib/sandbox/scenarioState");
const schemaTypes_1 = require("../lib/sandbox/schemaTypes");
const validationSummary_1 = require("../lib/sandbox/validationSummary");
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
function readText(path) {
    return (0, node_fs_1.readFileSync)(path, "utf8");
}
function assertRequiredFilesExist() {
    const requiredFiles = [
        "lib/sandbox/deterministicEngine.ts",
        "lib/sandbox/parityHarness.ts",
        "lib/sandbox/scenarioState.ts",
        "lib/sandbox/probabilisticAdapter.ts",
        "lib/sandbox/dynamicComparison.ts",
        "lib/sandbox/influenceMapState.ts",
        "lib/sandbox/validationSummary.ts",
        "components/sandbox/LocalScenarioSandbox.tsx",
        "components/sandbox/DynamicScenarioComparisonTable.tsx",
        "components/sandbox/DynamicInfluenceMapPanel.tsx",
        "components/sandbox/ValidationDisclosureStatusPanel.tsx",
        "data/sandbox/scenarioDefaults.json",
        "data/sandbox/parityFixtures.json",
        "data/sandbox/syntheticProbabilisticSummaries.json",
        "scripts/phase4d-parity-check.ts",
        "scripts/phase4e-state-check.ts",
        "scripts/phase4f-probabilistic-adapter-check.ts",
        "scripts/phase4g-dynamic-wiring-check.ts",
        "scripts/phase4h-comparison-governance-check.ts",
        "scripts/phase4i-influence-map-check.ts",
        "scripts/phase4j-validation-disclosure-check.ts",
        "scripts/phase4k-final-qa-check.ts"
    ];
    requiredFiles.forEach((relativePath) => {
        assert((0, node_fs_1.existsSync)((0, node_path_1.join)(root, relativePath)), `Required Phase 4 artifact missing: ${relativePath}`);
    });
}
function assertNoProductionSurface() {
    assert(!(0, node_fs_1.existsSync)((0, node_path_1.join)(root, "app", "api")), "app/api directory must not exist.");
    assert(!(0, node_fs_1.existsSync)((0, node_path_1.join)(root, "app", "actions.ts")), "server action file must not exist.");
    assert(!(0, node_fs_1.existsSync)((0, node_path_1.join)(root, "middleware.ts")), "middleware/auth surface must not be introduced in Phase 4.");
    assert(!(0, node_fs_1.existsSync)((0, node_path_1.join)(root, "lib", "auth")), "auth library directory must not exist.");
    assert(!(0, node_fs_1.existsSync)((0, node_path_1.join)(root, "lib", "uploads")), "upload library directory must not exist.");
    assert(!(0, node_fs_1.existsSync)((0, node_path_1.join)(root, "lib", "tenanting")), "tenanting library directory must not exist.");
    const packageJson = readText((0, node_path_1.join)(root, "package.json"));
    assert(!/server\s+action/i.test(packageJson), "Package metadata must not reference server actions.");
    assert(!/auth|tenant|upload/i.test(packageJson), "Package metadata must not introduce auth, tenanting, or upload tooling.");
}
function assertDisclosureLabelsPresent(componentSource) {
    const requiredLabels = [
        "Synthetic sandbox",
        "Reviewer-safe",
        "Local calculation only",
        "No live customer data",
        "No production API",
        "Not pilot-calibrated",
        "Not a production recommendation",
        "Protected mechanics excluded",
        "Probabilistic overlay only",
        "Production architecture deferred"
    ];
    requiredLabels.forEach((label) => {
        assert(componentSource.includes(label), `Disclosure label missing from UI source: ${label}`);
    });
}
function assertNoProtectedProbabilisticFields(summariesFile) {
    const payload = JSON.stringify(summariesFile);
    const forbiddenTerms = [
        "prior_id",
        "posterior_id",
        "posterior_source",
        "simulation_pathway_reference",
        "compression_rule",
        "traceability_reference",
        "ranking_weight",
        "controller_payload",
        "production_payload"
    ];
    forbiddenTerms.forEach((term) => {
        assert(!payload.toLowerCase().includes(term), `Protected probabilistic term exposed: ${term}`);
    });
}
function buildSummaryForState(state, defaultsFile, summariesFile) {
    const allowedScenarioIds = defaultsFile.scenarios.map((scenario) => scenario.scenario_id);
    const activeRuntime = state.scenarios_by_id[state.active_scenario_id];
    const activeOutput = activeRuntime?.output;
    const overlay = activeOutput ? (0, probabilisticAdapter_1.buildProbabilisticAdapterOutput)(activeOutput, summariesFile, allowedScenarioIds) : undefined;
    const comparison = (0, dynamicComparison_1.buildDynamicScenarioComparisonResult)(state, summariesFile, allowedScenarioIds);
    const influence = (0, influenceMapState_1.buildInfluenceMapState)(activeRuntime, overlay);
    const summary = (0, validationSummary_1.buildCentralSandboxValidationSummary)(state, summariesFile, allowedScenarioIds, comparison, influence);
    return { activeRuntime, overlay, comparison, influence, summary };
}
function main() {
    assertRequiredFilesExist();
    assertNoProductionSurface();
    const defaultsFile = readJson(scenarioDefaultsPath);
    const summariesFile = readJson(summariesPath);
    const allowedScenarioIds = defaultsFile.scenarios.map((scenario) => scenario.scenario_id);
    assert(defaultsFile.scenarios.length <= schemaTypes_1.MAX_SCENARIOS, "Scenario limit exceeds six scenarios.");
    assert(defaultsFile.sandbox_metadata.max_scenarios === schemaTypes_1.MAX_SCENARIOS, "Sandbox metadata must advertise max_scenarios = 6.");
    assertNoProtectedProbabilisticFields(summariesFile);
    const defaultScanIssues = (0, scanForbiddenFields_1.scanForbiddenFields)({ defaultsFile, summariesFile }).filter((issue) => issue.severity === "error");
    assert(defaultScanIssues.length === 0, `Default sandbox payload has ${defaultScanIssues.length} forbidden field issue(s).`);
    const state = (0, scenarioState_1.createInitialScenarioSandboxState)(defaultsFile);
    const result = buildSummaryForState(state, defaultsFile, summariesFile);
    assert(result.summary.overall_status === "pass", `Final central validation summary should pass, got ${result.summary.overall_status}.`);
    assert(!(0, validationSummary_1.shouldDisableDynamicDisplays)(result.summary), "Default final state should allow dynamic displays.");
    assert(result.comparison.not_recommendation === true, "Comparison output must retain not-recommendation boundary.");
    assert(result.comparison.rows.every((row) => row.not_recommendation === true), "Every comparison row must retain not-recommendation boundary.");
    assert(result.comparison.rows.length <= schemaTypes_1.MAX_SCENARIOS, "Comparison rows exceed max scenario limit.");
    assert(result.influence.disclosure_level === "reviewer_safe", "Influence map must be reviewer-safe.");
    assert(result.overlay?.overlay_mode === "reviewer_safe_probabilistic_scaffold_overlay", "Overlay must remain reviewer-safe scaffold mode.");
    const baseline = state.scenarios_by_id[state.baseline_scenario_id];
    assert(Boolean(baseline?.output), "Baseline deterministic output missing.");
    const checkIds = baseline.output?.validation_status.checks.map((check) => check.check_id) ?? [];
    ["q_t_chain", "A_t_chain", "rho_t_chain", "finite_outputs", "nonnegative_values"].forEach((checkId) => {
        assert(checkIds.includes(checkId), `Deterministic validation check missing: ${checkId}`);
    });
    assert(baseline.output?.annual_outputs.every((row) => Number.isFinite(row.DeltaC_t) && Number.isFinite(row.q_t) && Number.isFinite(row.A_t) && Number.isFinite(row.rho_t)), "DeltaC_t/q_t/A_t/rho_t outputs must be finite.");
    assert(baseline.output?.annual_outputs.every((row) => row.DeltaC_t >= 0 && row.q_t >= 0 && row.A_t >= 0 && row.rho_t >= 0), "DeltaC_t/q_t/A_t/rho_t outputs must be nonnegative.");
    let invalidState = (0, scenarioState_1.updateScenarioInputs)(state, defaultsFile, "high_risk_only", { q_t_scalar: 1.2 });
    invalidState = { ...invalidState, active_scenario_id: "high_risk_only" };
    const invalidResult = buildSummaryForState(invalidState, defaultsFile, summariesFile);
    assert(invalidResult.summary.overall_status === "fail", "Invalid scenario should fail central validation.");
    assert((0, validationSummary_1.shouldDisableDynamicDisplays)(invalidResult.summary), "Invalid scenario should disable dynamic displays.");
    assert(invalidResult.influence.disabled, "Invalid scenario should disable influence highlighting.");
    assert(invalidResult.comparison.rows.find((row) => row.scenario_id === "high_risk_only")?.comparison_eligibility === "not_comparable", "Invalid scenario should be not comparable.");
    const injectionIssues = (0, scanForbiddenFields_1.scanForbiddenFields)({ api_route: "/api/production", posterior_source_id: "unsafe", production_payload: true }).filter((issue) => issue.severity === "error");
    assert(injectionIssues.length >= 3, "Forbidden-field injection should be detected.");
    const disclosureSource = readText((0, node_path_1.join)(root, "components", "sandbox", "DynamicDisclosureStrip.tsx"));
    assertDisclosureLabelsPresent(disclosureSource);
    const sourceBundle = [
        readText((0, node_path_1.join)(root, "components", "sandbox", "DynamicScenarioComparisonTable.tsx")),
        readText((0, node_path_1.join)(root, "components", "sandbox", "ProbabilisticOverlayPanel.tsx")),
        readText((0, node_path_1.join)(root, "components", "sandbox", "DynamicInfluenceMapPanel.tsx")),
        readText((0, node_path_1.join)(root, "components", "sandbox", "ValidationDisclosureStatusPanel.tsx"))
    ].join("\n");
    const unsafeLanguage = /best investment|recommended investment|guaranteed savings|pilot-calibrated result|production-ready model/i.test(sourceBundle);
    assert(!unsafeLanguage, "Unsafe production or recommendation language detected in UI source bundle.");
    console.log("Symbia Yield Phase 4K final QA check");
    console.log("Required artifacts: pass");
    console.log("Scenario limit <= 6: pass");
    console.log("Central validation summary: pass");
    console.log("Disclosure labels: pass");
    console.log("Forbidden-field injection detection: pass");
    console.log("No API/server-action/auth/upload/tenanting surface: pass");
    console.log("Protected probabilistic fields absent: pass");
    console.log("q_t / A_t / rho_t separation: pass");
    console.log("Final status: pass");
}
main();
