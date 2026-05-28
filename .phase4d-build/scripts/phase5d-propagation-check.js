"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const scenarioDefaults_json_1 = __importDefault(require("../data/sandbox/scenarioDefaults.json"));
const deterministicEngine_1 = require("../lib/sandbox/deterministicEngine");
const probabilisticEngine_1 = require("../lib/sandbox/probabilisticEngine");
const probabilisticInputAdapter_1 = require("../lib/sandbox/probabilisticInputAdapter");
const probabilisticPropagationValidation_1 = require("../lib/sandbox/probabilisticPropagationValidation");
const scanForbiddenFields_1 = require("../lib/validation/scanForbiddenFields");
const scenarioDefaults = scenarioDefaults_json_1.default;
const ROOT = process.cwd();
const CORE_STAGE_ORDER = ["DeltaC_t", "q_t", "A_t", "rho_t"];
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
function buildPropagationOutputFromRuntime(output) {
    return {
        scenario_id: output.scenario_id,
        scenario_label: output.scenario_label,
        stage_summaries: output.distribution_summary.annual_stage_summaries,
        stage_order: [...CORE_STAGE_ORDER],
        propagation_status: "phase5d_seeded_synthetic_stage_propagated",
        propagation_scope: "DeltaC_q_A_rho",
        retained_roi_interpretation_status: "preliminary_schema_compatibility_only"
    };
}
function stageHasForbiddenContamination(stage, forbiddenTerms) {
    const text = JSON.stringify(stage).toLowerCase();
    return forbiddenTerms.some((term) => text.includes(term.toLowerCase()));
}
const deterministicInputs = scenarioDefaults.scenarios.map((_scenario, index) => buildDeterministicInput(index));
const deterministicOutputs = deterministicInputs.map((input) => (0, deterministicEngine_1.computeForScenario)(input, false));
const probabilisticInputs = deterministicInputs.map((input) => (0, probabilisticInputAdapter_1.buildProbabilisticEngineInput)(input, { seeded_runtime: true, seed: 52026, draw_count: 1000 }));
const sameSeedOutputsA = probabilisticInputs.map((input, index) => (0, probabilisticEngine_1.runSeededSyntheticMonteCarloRuntime)(input, deterministicOutputs[index]));
const sameSeedOutputsB = probabilisticInputs.map((input, index) => (0, probabilisticEngine_1.runSeededSyntheticMonteCarloRuntime)(input, deterministicOutputs[index]));
const differentSeedInputs = deterministicInputs.map((input) => (0, probabilisticInputAdapter_1.buildProbabilisticEngineInput)(input, { seeded_runtime: true, seed: 52027, draw_count: 1000 }));
const differentSeedOutputs = differentSeedInputs.map((input, index) => (0, probabilisticEngine_1.runSeededSyntheticMonteCarloRuntime)(input, deterministicOutputs[index]));
const propagationOutputs = sameSeedOutputsA.map(buildPropagationOutputFromRuntime);
sameSeedOutputsA.forEach((output, index) => {
    const deterministicOutput = deterministicOutputs[index];
    const sameSeedOutput = sameSeedOutputsB[index];
    const differentSeedOutput = differentSeedOutputs[index];
    const propagationOutput = propagationOutputs[index];
    const propagationValidation = (0, probabilisticPropagationValidation_1.validateStagePropagationOutput)(propagationOutput);
    assert(output.validation_status.overall_status === "pass", `${output.scenario_id} Phase 5D probabilistic output validation failed.`);
    assert(propagationValidation.overall_status === "pass", `${output.scenario_id} Phase 5D stage propagation validation failed.`);
    assert(propagationValidation.core_stage_presence_status === "pass", `${output.scenario_id} core stage presence failed.`);
    assert(propagationValidation.core_stage_order_status === "pass", `${output.scenario_id} core stage order failed.`);
    assert(propagationValidation.core_stage_separation_status === "pass", `${output.scenario_id} core stage separation failed.`);
    assert(propagationValidation.layer_contamination_status === "pass", `${output.scenario_id} layer contamination check failed.`);
    assert(propagationValidation.protected_field_scan_status === "pass", `${output.scenario_id} propagation forbidden-field scan failed.`);
    assert(output.distribution_summary.stage_propagation_status === "phase5d_seeded_synthetic_stage_propagated", `${output.scenario_id} propagation status missing.`);
    assert(output.distribution_summary.pathway_propagation_scope === "DeltaC_q_A_rho", `${output.scenario_id} propagation scope missing.`);
    assert(output.distribution_summary.retained_roi_interpretation_status === "preliminary_schema_compatibility_only", `${output.scenario_id} retained/ROI deferral status missing.`);
    assert(output.distribution_summary.q_a_rho_separation_preserved === true, `${output.scenario_id} q/A/rho separation not preserved.`);
    assert(output.distribution_summary.deterministic_values_not_overwritten === true, `${output.scenario_id} deterministic values were overwritten.`);
    assert(output.deterministic_control_summary.discounted_cumulative_roi_final === deterministicOutput.summary.discounted_cumulative_roi_final, `${output.scenario_id} deterministic control summary drifted.`);
    assert(stableRuntimeSummary(output.distribution_summary) === stableRuntimeSummary(sameSeedOutput.distribution_summary), `${output.scenario_id} same seed did not reproduce identical propagated distribution summary.`);
    deterministicOutput.annual_outputs.forEach((row) => {
        const stagesForYear = output.distribution_summary.annual_stage_summaries
            .filter((stage) => stage.year === row.year && CORE_STAGE_ORDER.includes(stage.stage_id))
            .sort((a, b) => a.pathway_position - b.pathway_position);
        const stageIds = stagesForYear.map((stage) => stage.stage_id).join("|");
        assert(stageIds === CORE_STAGE_ORDER.join("|"), `${output.scenario_id} year ${row.year} propagated stage order failed.`);
        stagesForYear.forEach((stage) => {
            assert(stage.runtime_stage_mode === "seeded_synthetic_draw_summary", `${output.scenario_id} ${stage.stage_id} year ${stage.year} is not seeded.`);
            assert(stage.propagation_status === "phase5d_seeded_synthetic_stage_propagated", `${output.scenario_id} ${stage.stage_id} propagation status missing.`);
            assert(stage.propagation_scope === "DeltaC_q_A_rho", `${output.scenario_id} ${stage.stage_id} propagation scope missing.`);
            assert(stage.finite === true, `${output.scenario_id} ${stage.stage_id} finite flag missing.`);
            assert(stage.ordered === true, `${output.scenario_id} ${stage.stage_id} interval order failed.`);
            assert(stage.p05 <= stage.p50 && stage.p50 <= stage.p95, `${output.scenario_id} ${stage.stage_id} percentile order failed.`);
            assert(stage.p05 >= -1e-9, `${output.scenario_id} ${stage.stage_id} has negative synthetic economics.`);
        });
        const qStage = stagesForYear.find((stage) => stage.stage_id === "q_t");
        const aStage = stagesForYear.find((stage) => stage.stage_id === "A_t");
        const rhoStage = stagesForYear.find((stage) => stage.stage_id === "rho_t");
        assert(qStage !== undefined && !stageHasForbiddenContamination(qStage, ["attribution", "contract", "realization", "rho_t"]), `${output.scenario_id} year ${row.year} q_t layer contamination detected.`);
        assert(aStage !== undefined && !stageHasForbiddenContamination(aStage, ["contract", "realization", "rho_t"]), `${output.scenario_id} year ${row.year} A_t realization contamination detected.`);
        assert(rhoStage !== undefined && !stageHasForbiddenContamination(rhoStage, ["action emergence", "q_t"]), `${output.scenario_id} year ${row.year} rho_t upstream contamination detected.`);
    });
    const hasNonzeroDeterministicSignal = Math.abs(deterministicOutput.summary.discounted_cumulative_roi_final) > 1e-9;
    if (hasNonzeroDeterministicSignal) {
        assert(stableRuntimeSummary(output.distribution_summary.roi_summary) !== stableRuntimeSummary(differentSeedOutput.distribution_summary.roi_summary), `${output.scenario_id} different seed did not change propagated ROI summary.`);
    }
});
const forbiddenIssues = [
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(probabilisticInputs),
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(sameSeedOutputsA),
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(propagationOutputs)
].filter((issue) => issue.severity === "error");
assert(forbiddenIssues.length === 0, `${forbiddenIssues.length} forbidden-field issue(s) detected in Phase 5D propagation.`);
const routeScan = scanNoApiRoutesOrServerActions();
assert(routeScan.apiRouteFiles.length === 0, `API route or route-handler files detected: ${routeScan.apiRouteFiles.join(", ")}`);
assert(routeScan.serverActionFiles.length === 0, `Server-action files detected: ${routeScan.serverActionFiles.join(", ")}`);
console.log("Symbia Yield Phase 5D q_t / A_t / rho_t distribution propagation check");
console.log("Mode: local seeded synthetic propagation through DeltaC_t → q_t → A_t → rho_t");
console.table(sameSeedOutputsA.map((output) => ({
    scenario_id: output.scenario_id,
    scenario_label: output.scenario_label,
    validation_status: output.validation_status.overall_status,
    protected_field_scan_status: output.validation_status.protected_field_scan_status,
    stage_separation_status: output.validation_status.stage_separation_status,
    disclosure_status: output.validation_status.disclosure_status,
    propagation_status: output.distribution_summary.stage_propagation_status,
    propagation_scope: output.distribution_summary.pathway_propagation_scope,
    retained_roi_status: output.distribution_summary.retained_roi_interpretation_status,
    rho_p05: output.distribution_summary.annual_stage_summaries.find((stage) => stage.stage_id === "rho_t" && stage.year === 10)?.p05 ?? 0,
    rho_p50: output.distribution_summary.annual_stage_summaries.find((stage) => stage.stage_id === "rho_t" && stage.year === 10)?.p50 ?? 0,
    rho_p95: output.distribution_summary.annual_stage_summaries.find((stage) => stage.stage_id === "rho_t" && stage.year === 10)?.p95 ?? 0
})));
console.log("Same-seed propagated reproducibility: pass");
console.log("Different-seed propagated variation: pass where deterministic signal is nonzero");
console.log("Core stage presence/order/separation: pass");
console.log("Layer contamination checks: pass");
console.log("Forbidden-field scan: pass");
console.log("API/server-action surface scan: pass");
console.log("Phase 5E retained economics / ROI interval polish: deferred");
