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
const probabilisticEconomicValidation_1 = require("../lib/sandbox/probabilisticEconomicValidation");
const probabilisticInputAdapter_1 = require("../lib/sandbox/probabilisticInputAdapter");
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
function finite(value) {
    return Number.isFinite(value) && !Number.isNaN(value);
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
const probabilisticInputs = deterministicInputs.map((input) => (0, probabilisticInputAdapter_1.buildProbabilisticEngineInput)(input, { seeded_runtime: true, seed: 52028, draw_count: 1000 }));
const probabilisticOutputs = probabilisticInputs.map((input, index) => (0, probabilisticEngine_1.runSeededSyntheticMonteCarloRuntime)(input, deterministicOutputs[index]));
const comparisonOutput = (0, probabilisticComparison_1.buildProbabilisticComparisonOutput)(probabilisticOutputs);
probabilisticOutputs.forEach((output, index) => {
    const deterministicOutput = deterministicOutputs[index];
    const economicSummary = output.distribution_summary.economic_summary;
    assert(output.validation_status.overall_status === "pass", `${output.scenario_id} probabilistic output validation failed.`);
    assert(output.distribution_summary.stage_propagation_status === "phase5d_seeded_synthetic_stage_propagated", `${output.scenario_id} Phase 5D propagation missing.`);
    assert(output.distribution_summary.economic_summary_status === "phase5e_downstream_of_rho_t", `${output.scenario_id} Phase 5E economic summary status missing.`);
    if (economicSummary === undefined)
        throw new Error(`${output.scenario_id} economic summary missing.`);
    assert(economicSummary.economic_summary_status === "phase5e_downstream_of_rho_t", `${output.scenario_id} economic summary status mismatch.`);
    assert(economicSummary.rho_t_upstream_of_economics === true, `${output.scenario_id} retained economics / ROI must remain downstream of rho_t.`);
    assert(economicSummary.economics_do_not_back_propagate === true, `${output.scenario_id} economics must not back-propagate into q_t, A_t, or rho_t.`);
    assert(economicSummary.deterministic_values_not_overwritten === true, `${output.scenario_id} deterministic boundary missing.`);
    assert(output.deterministic_control_summary.discounted_cumulative_roi_final === deterministicOutput.summary.discounted_cumulative_roi_final, `${output.scenario_id} deterministic control summary drifted.`);
    const economicValidation = (0, probabilisticEconomicValidation_1.validateProbabilisticEconomicSummary)(economicSummary);
    assert(economicValidation.overall_status === "pass", `${output.scenario_id} Phase 5E economic validation failed.`);
    assert(economicValidation.retained_economics_status === "pass", `${output.scenario_id} retained economics validation failed.`);
    assert(economicValidation.roi_status === "pass", `${output.scenario_id} ROI validation failed.`);
    assert(economicValidation.threshold_probability_status === "pass", `${output.scenario_id} threshold probability validation failed.`);
    assert(economicValidation.rho_downstream_status === "pass", `${output.scenario_id} rho downstream validation failed.`);
    assert(economicValidation.protected_field_scan_status === "pass", `${output.scenario_id} economic forbidden-field scan failed.`);
    economicSummary.annual_summaries.forEach((annual) => {
        assert(annual.rho_t_source_stage_present === true, `${output.scenario_id} year ${annual.year} missing rho_t source stage.`);
        [annual.annual_retained_economics, annual.cumulative_retained_economics, annual.annual_roi, annual.cumulative_roi].forEach((interval) => {
            assert([interval.p05, interval.p50, interval.p95, interval.interval_width].every(finite), `${output.scenario_id} year ${annual.year} has non-finite economic interval.`);
            assert(interval.p05 <= interval.p50 && interval.p50 <= interval.p95, `${output.scenario_id} year ${annual.year} economic interval ordering failed.`);
            assert(interval.synthetic_demo_only === true && interval.disclosure_level === "reviewer_safe", `${output.scenario_id} year ${annual.year} economic interval disclosure failed.`);
        });
    });
    assert(economicSummary.threshold_probabilities.probability_of_positive_retained_economics >= 0, `${output.scenario_id} positive retained probability below zero.`);
    assert(economicSummary.threshold_probabilities.probability_of_positive_retained_economics <= 1, `${output.scenario_id} positive retained probability above one.`);
    assert(economicSummary.threshold_probabilities.probability_of_clearing_program_cost_threshold >= 0, `${output.scenario_id} threshold probability below zero.`);
    assert(economicSummary.threshold_probabilities.probability_of_clearing_program_cost_threshold <= 1, `${output.scenario_id} threshold probability above one.`);
    assert(economicSummary.threshold_probabilities.synthetic_probability_only === true, `${output.scenario_id} threshold probability synthetic label missing.`);
});
comparisonOutput.comparison_rows.forEach((row) => {
    assert(row.comparison_language === "synthetic_interval_context_only", `${row.scenario_id} comparison language drifted.`);
    assert(row.probabilistic_roi_p05 <= row.probabilistic_roi_p50 && row.probabilistic_roi_p50 <= row.probabilistic_roi_p95, `${row.scenario_id} comparison ROI interval ordering failed.`);
    if (row.retained_economics_p05 !== undefined && row.retained_economics_p50 !== undefined && row.retained_economics_p95 !== undefined) {
        assert(row.retained_economics_p05 <= row.retained_economics_p50 && row.retained_economics_p50 <= row.retained_economics_p95, `${row.scenario_id} comparison retained interval ordering failed.`);
    }
    if (row.probability_of_positive_retained_economics !== undefined) {
        assert(row.probability_of_positive_retained_economics >= 0 && row.probability_of_positive_retained_economics <= 1, `${row.scenario_id} positive retained comparison probability out of range.`);
    }
    if (row.probability_of_clearing_program_cost_threshold !== undefined) {
        assert(row.probability_of_clearing_program_cost_threshold >= 0 && row.probability_of_clearing_program_cost_threshold <= 1, `${row.scenario_id} threshold comparison probability out of range.`);
    }
});
const forbiddenIssues = [
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(probabilisticInputs),
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(probabilisticOutputs),
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(comparisonOutput)
].filter((issue) => issue.severity === "error");
assert(forbiddenIssues.length === 0, `${forbiddenIssues.length} forbidden-field issue(s) detected in Phase 5E economic summaries.`);
const routeScan = scanNoApiRoutesOrServerActions();
assert(routeScan.apiRouteFiles.length === 0, `API route or route-handler files detected: ${routeScan.apiRouteFiles.join(", ")}`);
assert(routeScan.serverActionFiles.length === 0, `Server-action files detected: ${routeScan.serverActionFiles.join(", ")}`);
console.log("Symbia Yield Phase 5E probabilistic retained economics + ROI interval summary check");
console.log("Mode: local seeded synthetic economic summaries downstream of rho_t");
console.table(probabilisticOutputs.map((output) => ({
    scenario_id: output.scenario_id,
    scenario_label: output.scenario_label,
    validation_status: output.validation_status.overall_status,
    economic_summary_status: output.distribution_summary.economic_summary_status,
    retained_p05: output.distribution_summary.economic_summary?.final_summary.cumulative_retained_economics.p05 ?? 0,
    retained_p50: output.distribution_summary.economic_summary?.final_summary.cumulative_retained_economics.p50 ?? 0,
    retained_p95: output.distribution_summary.economic_summary?.final_summary.cumulative_retained_economics.p95 ?? 0,
    roi_p05: output.distribution_summary.economic_summary?.final_summary.cumulative_roi.p05 ?? 0,
    roi_p50: output.distribution_summary.economic_summary?.final_summary.cumulative_roi.p50 ?? 0,
    roi_p95: output.distribution_summary.economic_summary?.final_summary.cumulative_roi.p95 ?? 0,
    positive_retained_probability: output.distribution_summary.economic_summary?.threshold_probabilities.probability_of_positive_retained_economics ?? 0,
    clears_program_cost_probability: output.distribution_summary.economic_summary?.threshold_probabilities.probability_of_clearing_program_cost_threshold ?? 0,
    uncertainty_posture: output.distribution_summary.economic_summary?.scenario_uncertainty_posture ?? "missing"
})));
console.log("Retained economics intervals: pass");
console.log("ROI intervals: pass");
console.log("Threshold probabilities: pass");
console.log("q_t/A_t/rho_t separation and downstream economics boundary: pass");
console.log("Forbidden-field scan: pass");
console.log("API/server-action surface scan: pass");
console.log("Phase 5F deterministic/probabilistic parity + QA harness hardening: deferred");
