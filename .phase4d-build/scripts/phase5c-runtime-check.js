"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const scenarioDefaults_json_1 = __importDefault(require("../data/sandbox/scenarioDefaults.json"));
const deterministicEngine_1 = require("../lib/sandbox/deterministicEngine");
const probabilisticComparison_1 = require("../lib/sandbox/probabilisticComparison");
const probabilisticEngine_1 = require("../lib/sandbox/probabilisticEngine");
const probabilisticInputAdapter_1 = require("../lib/sandbox/probabilisticInputAdapter");
const probabilisticValidation_1 = require("../lib/sandbox/probabilisticValidation");
const scanForbiddenFields_1 = require("../lib/validation/scanForbiddenFields");
const scenarioDefaults = scenarioDefaults_json_1.default;
const ROOT = process.cwd();
function buildDeterministicInput(scenarioIndex) {
    const scenario = scenarioDefaults.scenarios[scenarioIndex];
    return {
        ...scenario.inputs,
        years: scenarioDefaults.base_inputs.years,
        tiers: scenarioDefaults.base_inputs.tiers,
        uplift_multipliers: scenarioDefaults.base_inputs.uplift_multipliers,
        calculation_mode: "deterministic_local_synthetic"
    };
}
function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}
function stableRuntimeSummary(value) {
    return JSON.stringify(value);
}
function walkFiles(dir) {
    if (!(0, node_fs_1.existsSync)(dir))
        return [];
    const entries = (0, node_fs_1.readdirSync)(dir);
    return entries.flatMap((entry) => {
        const fullPath = (0, node_path_1.join)(dir, entry);
        const stat = (0, node_fs_1.statSync)(fullPath);
        if (stat.isDirectory())
            return walkFiles(fullPath);
        return [fullPath];
    });
}
function scanNoApiRoutesOrServerActions() {
    const files = walkFiles(ROOT).filter((path) => !path.includes("node_modules") && !path.includes(".next") && !path.includes(".phase4d-build"));
    const apiRouteFiles = files.filter((path) => {
        const rel = (0, node_path_1.relative)(ROOT, path).replace(/\\/g, "/");
        return rel.startsWith("app/api/") || rel.endsWith("/route.ts") || rel.endsWith("/route.tsx");
    });
    const serverActionFiles = files.filter((path) => {
        if (!/\.(ts|tsx|js|jsx)$/.test(path))
            return false;
        const text = (0, node_fs_1.readFileSync)(path, "utf8");
        const singleQuoteDirective = "'use " + "server'";
        const doubleQuoteDirective = '"use ' + 'server"';
        return text.includes(singleQuoteDirective) || text.includes(doubleQuoteDirective);
    });
    return { apiRouteFiles, serverActionFiles };
}
const deterministicInputs = scenarioDefaults.scenarios.map((_scenario, index) => buildDeterministicInput(index));
const deterministicOutputs = deterministicInputs.map((input) => (0, deterministicEngine_1.computeForScenario)(input, false));
const probabilisticInputs = deterministicInputs.map((input) => (0, probabilisticInputAdapter_1.buildProbabilisticEngineInput)(input, { seeded_runtime: true, seed: 52026, draw_count: 1000 }));
const sameSeedOutputsA = probabilisticInputs.map((input, index) => (0, probabilisticEngine_1.runSeededSyntheticMonteCarloRuntime)(input, deterministicOutputs[index]));
const sameSeedOutputsB = probabilisticInputs.map((input, index) => (0, probabilisticEngine_1.runSeededSyntheticMonteCarloRuntime)(input, deterministicOutputs[index]));
const differentSeedInputs = deterministicInputs.map((input) => (0, probabilisticInputAdapter_1.buildProbabilisticEngineInput)(input, { seeded_runtime: true, seed: 52027, draw_count: 1000 }));
const differentSeedOutputs = differentSeedInputs.map((input, index) => (0, probabilisticEngine_1.runSeededSyntheticMonteCarloRuntime)(input, deterministicOutputs[index]));
const comparisonOutput = (0, probabilisticComparison_1.buildProbabilisticComparisonOutput)(sameSeedOutputsA);
probabilisticInputs.forEach((input) => {
    const validation = (0, probabilisticValidation_1.validateProbabilisticEngineInput)(input);
    assert(validation.overall_status === "pass", `${input.scenario_id} Phase 5C probabilistic input validation failed.`);
    assert(input.run_config.seed === 52026, `${input.scenario_id} seed mismatch.`);
    assert(input.run_config.draw_count === 1000, `${input.scenario_id} draw_count mismatch.`);
    assert(input.run_config.scaffold_only === false, `${input.scenario_id} must be Phase 5C runtime input, not scaffold input.`);
});
sameSeedOutputsA.forEach((output, index) => {
    const deterministicOutput = deterministicOutputs[index];
    const sameSeedOutput = sameSeedOutputsB[index];
    const differentSeedOutput = differentSeedOutputs[index];
    assert(output.validation_status.overall_status === "pass", `${output.scenario_id} Phase 5C output validation failed.`);
    assert(output.runtime_metadata.engine_version === "phase5c_seeded_synthetic_monte_carlo_v0_1", `${output.scenario_id} runtime version mismatch.`);
    assert(output.runtime_metadata.scaffold_only === false, `${output.scenario_id} must not present as Phase 5B scaffold.`);
    assert(output.runtime_metadata.full_monte_carlo_runtime === true, `${output.scenario_id} must present as local seeded synthetic runtime.`);
    assert(output.disclosure_status.synthetic_demo_only === true, `${output.scenario_id} synthetic disclosure missing.`);
    assert(output.disclosure_status.not_pilot_calibrated === true, `${output.scenario_id} pilot-calibration boundary missing.`);
    assert(output.disclosure_status.no_production_api === true, `${output.scenario_id} production API boundary missing.`);
    assert(output.disclosure_status.no_production_recommendation === true, `${output.scenario_id} production recommendation boundary missing.`);
    assert(output.distribution_summary.q_a_rho_separation_preserved === true, `${output.scenario_id} q/A/rho separation not preserved.`);
    assert(output.distribution_summary.deterministic_values_not_overwritten === true, `${output.scenario_id} deterministic boundary not preserved.`);
    assert(output.deterministic_control_summary.discounted_cumulative_roi_final === deterministicOutput.summary.discounted_cumulative_roi_final, `${output.scenario_id} deterministic control summary drifted.`);
    assert(stableRuntimeSummary(output.distribution_summary) === stableRuntimeSummary(sameSeedOutput.distribution_summary), `${output.scenario_id} same seed did not reproduce identical distribution summary.`);
    output.distribution_summary.annual_stage_summaries.forEach((stage) => {
        assert(stage.runtime_stage_mode === "seeded_synthetic_draw_summary", `${output.scenario_id} ${stage.stage_id} year ${stage.year} is not a seeded summary.`);
        assert(stage.bounded === true, `${output.scenario_id} ${stage.stage_id} year ${stage.year} bounded flag missing.`);
        assert(stage.finite === true, `${output.scenario_id} ${stage.stage_id} year ${stage.year} finite flag missing.`);
        assert(stage.ordered === true, `${output.scenario_id} ${stage.stage_id} year ${stage.year} interval ordering failed.`);
        const lower = Math.min(stage.lower_bound ?? stage.p05, stage.upper_bound ?? stage.p95);
        const upper = Math.max(stage.lower_bound ?? stage.p05, stage.upper_bound ?? stage.p95);
        assert((stage.min_observed ?? stage.p05) >= lower - 1e-9, `${output.scenario_id} ${stage.stage_id} year ${stage.year} fell below bounds.`);
        assert((stage.max_observed ?? stage.p95) <= upper + 1e-9, `${output.scenario_id} ${stage.stage_id} year ${stage.year} exceeded bounds.`);
    });
    const roi = output.distribution_summary.roi_summary;
    assert(roi.final_year_p05 <= roi.final_year_p50 && roi.final_year_p50 <= roi.final_year_p95, `${output.scenario_id} ROI interval ordering failed.`);
    const hasNonzeroDeterministicSignal = Math.abs(deterministicOutput.summary.discounted_cumulative_roi_final) > 1e-9;
    if (hasNonzeroDeterministicSignal) {
        assert(stableRuntimeSummary(output.distribution_summary.roi_summary) !== stableRuntimeSummary(differentSeedOutput.distribution_summary.roi_summary), `${output.scenario_id} different seed did not change ROI summary.`);
    }
});
const forbiddenIssues = [
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(probabilisticInputs),
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(sameSeedOutputsA),
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(comparisonOutput)
].filter((issue) => issue.severity === "error");
assert(forbiddenIssues.length === 0, `${forbiddenIssues.length} forbidden-field issue(s) detected in Phase 5C runtime.`);
const routeScan = scanNoApiRoutesOrServerActions();
assert(routeScan.apiRouteFiles.length === 0, `API route or route-handler files detected: ${routeScan.apiRouteFiles.join(", ")}`);
assert(routeScan.serverActionFiles.length === 0, `Server-action files detected: ${routeScan.serverActionFiles.join(", ")}`);
console.log("Symbia Yield Phase 5C seeded synthetic Monte Carlo runtime check");
console.log("Mode: local seeded synthetic probabilistic runtime infrastructure");
console.table(sameSeedOutputsA.map((output) => ({
    scenario_id: output.scenario_id,
    scenario_label: output.scenario_label,
    validation_status: output.validation_status.overall_status,
    protected_field_scan_status: output.validation_status.protected_field_scan_status,
    stage_separation_status: output.validation_status.stage_separation_status,
    disclosure_status: output.validation_status.disclosure_status,
    seed: output.runtime_metadata.seed,
    draw_count: output.runtime_metadata.draw_count,
    scaffold_only: output.runtime_metadata.scaffold_only,
    full_monte_carlo_runtime: output.runtime_metadata.full_monte_carlo_runtime,
    roi_p05: output.distribution_summary.roi_summary.final_year_p05,
    roi_p50: output.distribution_summary.roi_summary.final_year_p50,
    roi_p95: output.distribution_summary.roi_summary.final_year_p95
})));
console.log("Same-seed reproducibility: pass");
console.log("Different-seed variation: pass where deterministic signal is nonzero");
console.log("Boundedness checks: pass");
console.log("Forbidden-field scan: pass");
console.log("API/server-action surface scan: pass");
console.log("Phase 5D staged q_t/A_t/rho_t propagation: implemented in runtime; validated by phase5d:propagation-check");
