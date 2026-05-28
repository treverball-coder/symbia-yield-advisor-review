"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const scenarioDefaults_json_1 = __importDefault(require("../data/sandbox/scenarioDefaults.json"));
const deterministicEngine_1 = require("../lib/sandbox/deterministicEngine");
const probabilisticComparison_1 = require("../lib/sandbox/probabilisticComparison");
const probabilisticEngine_1 = require("../lib/sandbox/probabilisticEngine");
const probabilisticInputAdapter_1 = require("../lib/sandbox/probabilisticInputAdapter");
const probabilisticValidation_1 = require("../lib/sandbox/probabilisticValidation");
const scanForbiddenFields_1 = require("../lib/validation/scanForbiddenFields");
const scenarioDefaults = scenarioDefaults_json_1.default;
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
const deterministicInputs = scenarioDefaults.scenarios.map((_scenario, index) => buildDeterministicInput(index));
const deterministicOutputs = deterministicInputs.map((input) => (0, deterministicEngine_1.computeForScenario)(input, false));
const probabilisticInputs = deterministicInputs.map((input) => (0, probabilisticInputAdapter_1.buildProbabilisticEngineInput)(input));
const probabilisticOutputs = probabilisticInputs.map((input, index) => (0, probabilisticEngine_1.runProbabilisticEngineScaffold)(input, deterministicOutputs[index]));
const comparisonOutput = (0, probabilisticComparison_1.buildProbabilisticComparisonOutput)(probabilisticOutputs);
probabilisticInputs.forEach((input) => {
    const validation = (0, probabilisticValidation_1.validateProbabilisticEngineInput)(input);
    assert(validation.overall_status === "pass", `${input.scenario_id} probabilistic input validation failed.`);
});
probabilisticOutputs.forEach((output, index) => {
    const deterministicOutput = deterministicOutputs[index];
    assert(output.validation_status.overall_status === "pass", `${output.scenario_id} probabilistic output validation failed.`);
    assert(output.runtime_metadata.scaffold_only === true, `${output.scenario_id} must remain scaffold-only.`);
    assert(output.runtime_metadata.full_monte_carlo_runtime === false, `${output.scenario_id} must not present as full Monte Carlo runtime.`);
    assert(output.distribution_summary.q_a_rho_separation_preserved === true, `${output.scenario_id} did not preserve q/A/rho separation.`);
    assert(output.distribution_summary.deterministic_values_not_overwritten === true, `${output.scenario_id} deterministic boundary not preserved.`);
    assert(output.deterministic_control_summary.discounted_cumulative_roi_final === deterministicOutput.summary.discounted_cumulative_roi_final, `${output.scenario_id} deterministic control summary drifted.`);
    const finalRoi = output.distribution_summary.roi_summary;
    assert(finalRoi.final_year_p05 <= finalRoi.final_year_p50 && finalRoi.final_year_p50 <= finalRoi.final_year_p95, `${output.scenario_id} ROI interval ordering failed.`);
});
const forbiddenIssues = [
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(probabilisticInputs),
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(probabilisticOutputs),
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(comparisonOutput)
].filter((issue) => issue.severity === "error");
assert(forbiddenIssues.length === 0, `${forbiddenIssues.length} forbidden-field issue(s) detected in Phase 5B scaffold.`);
console.log("Symbia Yield Phase 5B probabilistic schema/scaffold check");
console.log("Mode: local synthetic probabilistic schema scaffold only");
console.table(probabilisticOutputs.map((output) => ({
    scenario_id: output.scenario_id,
    scenario_label: output.scenario_label,
    validation_status: output.validation_status.overall_status,
    protected_field_scan_status: output.validation_status.protected_field_scan_status,
    stage_separation_status: output.validation_status.stage_separation_status,
    disclosure_status: output.validation_status.disclosure_status,
    scaffold_only: output.runtime_metadata.scaffold_only,
    full_monte_carlo_runtime: output.runtime_metadata.full_monte_carlo_runtime
})));
console.log(`Comparison rows: ${comparisonOutput.comparison_rows.length}`);
console.log("Forbidden-field scan: pass");
