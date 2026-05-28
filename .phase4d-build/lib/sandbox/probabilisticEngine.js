"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runProbabilisticEngineScaffold = runProbabilisticEngineScaffold;
exports.runSeededSyntheticMonteCarloRuntime = runSeededSyntheticMonteCarloRuntime;
const probabilisticDisclosure_1 = require("./probabilisticDisclosure");
const probabilisticValidation_1 = require("./probabilisticValidation");
const probabilisticStagePropagation_1 = require("./probabilisticStagePropagation");
const probabilisticPropagationValidation_1 = require("./probabilisticPropagationValidation");
const probabilisticEconomicSummaries_1 = require("./probabilisticEconomicSummaries");
const STAGE_LABELS = {
    DeltaC_t: "Gross preventable opportunity",
    q_t: "Action emergence",
    A_t: "Attribution-visible effect",
    rho_t: "Contract-realized economics",
    retained_economics: "Retained economics",
    ROI: "Return multiple"
};
function valueForStage(row, stageId) {
    switch (stageId) {
        case "DeltaC_t":
            return row.DeltaC_t;
        case "q_t":
            return row.q_t;
        case "A_t":
            return row.A_t;
        case "rho_t":
            return row.rho_t;
        case "retained_economics":
            return row.discounted_cumulative_rho_t;
        case "ROI":
            return row.discounted_cumulative_roi;
    }
}
function buildPlaceholderStageSummary(row, stageId, pathwayPosition) {
    const value = valueForStage(row, stageId);
    return {
        stage_id: stageId,
        stage_label: STAGE_LABELS[stageId],
        year: row.year,
        pathway_position: pathwayPosition,
        p05: value,
        p50: value,
        p95: value,
        mean: value,
        interval_width: 0,
        min_observed: value,
        max_observed: value,
        lower_bound: value,
        upper_bound: value,
        finite: Number.isFinite(value) && !Number.isNaN(value),
        ordered: true,
        bounded: true,
        synthetic_demo_only: true,
        disclosure_level: "reviewer_safe",
        runtime_stage_mode: "placeholder_summary"
    };
}
function zeroSummary() {
    return {
        year_1_rho_t: 0,
        year_10_rho_t: 0,
        cumulative_rho_t_final: 0,
        cumulative_roi_final: 0,
        discounted_cumulative_rho_t_final: 0,
        discounted_cumulative_roi_final: 0,
        breakeven_year_label: "Not available"
    };
}
function buildPlaceholderDistributionSummary(input, deterministicOutput) {
    const annualStageSummaries = deterministicOutput.annual_outputs.flatMap((row) => probabilisticValidation_1.PROBABILISTIC_STAGE_ORDER.map((stageId, index) => buildPlaceholderStageSummary(row, stageId, index + 1)));
    const finalRow = deterministicOutput.annual_outputs[deterministicOutput.annual_outputs.length - 1];
    const finalRetainedEconomics = finalRow?.discounted_cumulative_rho_t ?? 0;
    const finalRoi = finalRow?.discounted_cumulative_roi ?? 0;
    return {
        scenario_id: input.scenario_id,
        scenario_label: input.scenario_label,
        interval_style: input.run_config.interval_style,
        annual_stage_summaries: annualStageSummaries,
        retained_economics_summary: {
            final_year_p05: finalRetainedEconomics,
            final_year_p50: finalRetainedEconomics,
            final_year_p95: finalRetainedEconomics
        },
        roi_summary: {
            final_year_p05: finalRoi,
            final_year_p50: finalRoi,
            final_year_p95: finalRoi
        },
        stage_order: [...probabilisticValidation_1.PROBABILISTIC_STAGE_ORDER],
        q_a_rho_separation_preserved: true,
        deterministic_values_not_overwritten: true,
        synthetic_demo_only: true
    };
}
function buildSeededDistributionSummary(input, deterministicOutput) {
    const propagationOutput = (0, probabilisticStagePropagation_1.propagateSeededSyntheticStages)(input, deterministicOutput);
    const propagationValidation = (0, probabilisticPropagationValidation_1.validateStagePropagationOutput)(propagationOutput);
    const propagatedOutput = {
        ...propagationOutput,
        validation_status: propagationValidation
    };
    const annualStageSummaries = propagatedOutput.stage_summaries;
    const economicSummary = (0, probabilisticEconomicSummaries_1.buildProbabilisticEconomicSummary)(input.scenario_id, input.scenario_label, annualStageSummaries, deterministicOutput);
    return {
        scenario_id: input.scenario_id,
        scenario_label: input.scenario_label,
        interval_style: input.run_config.interval_style,
        annual_stage_summaries: annualStageSummaries,
        retained_economics_summary: {
            final_year_p05: economicSummary.final_summary.cumulative_retained_economics.p05,
            final_year_p50: economicSummary.final_summary.cumulative_retained_economics.p50,
            final_year_p95: economicSummary.final_summary.cumulative_retained_economics.p95,
            probability_of_positive_retained_economics: economicSummary.threshold_probabilities.probability_of_positive_retained_economics,
            probability_of_clearing_cost_threshold: economicSummary.threshold_probabilities.probability_of_clearing_program_cost_threshold
        },
        roi_summary: {
            final_year_p05: economicSummary.final_summary.cumulative_roi.p05,
            final_year_p50: economicSummary.final_summary.cumulative_roi.p50,
            final_year_p95: economicSummary.final_summary.cumulative_roi.p95
        },
        stage_order: [...probabilisticValidation_1.PROBABILISTIC_STAGE_ORDER],
        stage_propagation_status: propagatedOutput.propagation_status,
        pathway_propagation_scope: propagatedOutput.propagation_scope,
        retained_roi_interpretation_status: propagatedOutput.retained_roi_interpretation_status,
        economic_summary_status: economicSummary.economic_summary_status,
        economic_summary: economicSummary,
        q_a_rho_separation_preserved: true,
        deterministic_values_not_overwritten: true,
        synthetic_demo_only: true
    };
}
function runProbabilisticEngineScaffold(input, deterministicOutput) {
    const disclosureStatus = (0, probabilisticDisclosure_1.buildProbabilisticDisclosureStatus)();
    const inputValidation = (0, probabilisticValidation_1.validateProbabilisticEngineInput)(input);
    const deterministicSummary = deterministicOutput.summary ?? zeroSummary();
    const distributionSummary = buildPlaceholderDistributionSummary(input, deterministicOutput);
    const provisionalOutput = {
        scenario_id: input.scenario_id,
        scenario_label: input.scenario_label,
        deterministic_control_summary: deterministicSummary,
        distribution_summary: distributionSummary,
        validation_status: inputValidation,
        disclosure_status: disclosureStatus,
        runtime_metadata: {
            engine_version: "phase5b_schema_scaffold_v0_1",
            seed: input.run_config.seed,
            draw_count: input.run_config.draw_count,
            calculation_mode: "local_synthetic_probabilistic",
            local_only: true,
            synthetic_only: true,
            scaffold_only: true,
            full_monte_carlo_runtime: false
        }
    };
    const outputValidation = (0, probabilisticValidation_1.validateProbabilisticEngineOutput)(provisionalOutput);
    return {
        ...provisionalOutput,
        validation_status: outputValidation
    };
}
function runSeededSyntheticMonteCarloRuntime(input, deterministicOutput) {
    const disclosureStatus = (0, probabilisticDisclosure_1.buildProbabilisticDisclosureStatus)({ seeded_runtime: true });
    const runtimeInput = {
        ...input,
        run_config: {
            ...input.run_config,
            scaffold_only: false
        },
        uncertainty_profile: {
            ...input.uncertainty_profile,
            disclosure_status: disclosureStatus
        },
        disclosure_status: disclosureStatus
    };
    const inputValidation = (0, probabilisticValidation_1.validateProbabilisticEngineInput)(runtimeInput);
    const deterministicSummary = deterministicOutput.summary ?? zeroSummary();
    const distributionSummary = buildSeededDistributionSummary(runtimeInput, deterministicOutput);
    const provisionalOutput = {
        scenario_id: runtimeInput.scenario_id,
        scenario_label: runtimeInput.scenario_label,
        deterministic_control_summary: deterministicSummary,
        distribution_summary: distributionSummary,
        validation_status: inputValidation,
        disclosure_status: disclosureStatus,
        runtime_metadata: {
            engine_version: "phase5c_seeded_synthetic_monte_carlo_v0_1",
            seed: runtimeInput.run_config.seed,
            draw_count: runtimeInput.run_config.draw_count,
            calculation_mode: "local_synthetic_probabilistic",
            local_only: true,
            synthetic_only: true,
            scaffold_only: false,
            full_monte_carlo_runtime: true
        }
    };
    const outputValidation = (0, probabilisticValidation_1.validateProbabilisticEngineOutput)(provisionalOutput);
    return {
        ...provisionalOutput,
        validation_status: outputValidation
    };
}
