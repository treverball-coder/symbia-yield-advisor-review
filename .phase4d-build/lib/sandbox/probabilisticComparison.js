"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildProbabilisticComparisonOutput = buildProbabilisticComparisonOutput;
const probabilisticDisclosure_1 = require("./probabilisticDisclosure");
function postureFromInterval(p05, p95, p50) {
    const width = Math.abs(p95 - p05);
    const center = Math.max(Math.abs(p50), 1);
    const ratio = width / center;
    if (ratio <= 0.05)
        return "lower";
    if (ratio <= 0.2)
        return "moderate";
    if (ratio <= 0.5)
        return "elevated";
    return "high";
}
function buildProbabilisticComparisonOutput(outputs) {
    const rows = outputs.map((output) => {
        const roi = output.distribution_summary.roi_summary;
        const economicSummary = output.distribution_summary.economic_summary;
        return {
            scenario_id: output.scenario_id,
            scenario_label: output.scenario_label,
            deterministic_roi: output.deterministic_control_summary.discounted_cumulative_roi_final,
            probabilistic_roi_p05: roi.final_year_p05,
            probabilistic_roi_p50: roi.final_year_p50,
            probabilistic_roi_p95: roi.final_year_p95,
            retained_economics_p05: economicSummary?.final_summary.cumulative_retained_economics.p05,
            retained_economics_p50: economicSummary?.final_summary.cumulative_retained_economics.p50,
            retained_economics_p95: economicSummary?.final_summary.cumulative_retained_economics.p95,
            probability_of_positive_retained_economics: economicSummary?.threshold_probabilities.probability_of_positive_retained_economics,
            probability_of_clearing_program_cost_threshold: economicSummary?.threshold_probabilities.probability_of_clearing_program_cost_threshold,
            uncertainty_posture: postureFromInterval(roi.final_year_p05, roi.final_year_p95, roi.final_year_p50),
            scenario_uncertainty_posture: economicSummary?.scenario_uncertainty_posture,
            comparison_language: "synthetic_interval_context_only"
        };
    });
    return {
        selected_scenario_ids: outputs.map((output) => output.scenario_id),
        comparison_rows: rows,
        calculation_mode: "local_synthetic_probabilistic",
        no_recommendation: true,
        synthetic_demo_only: true,
        disclosure_status: (0, probabilisticDisclosure_1.buildProbabilisticDisclosureStatus)()
    };
}
