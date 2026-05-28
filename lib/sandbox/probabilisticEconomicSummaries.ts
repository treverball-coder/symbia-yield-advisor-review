import type { AnnualOutput, DeterministicEngineOutput } from "./schemaTypes";
import type {
  EconomicIntervalSummary,
  ProbabilisticEconomicSummaryOutput,
  ScenarioUncertaintyPosture,
  StageDistributionSummary
} from "./probabilisticTypes";

function finite(value: number): boolean {
  return Number.isFinite(value) && !Number.isNaN(value);
}

function safeDivide(value: number, denominator: number): number {
  if (!finite(value) || !finite(denominator) || Math.abs(denominator) <= 1e-9) return 0;
  return value / denominator;
}

function orderedInterval(p05: number, p50: number, p95: number): { p05: number; p50: number; p95: number } {
  const ordered = [p05, p50, p95].slice().sort((a, b) => a - b);
  return { p05: ordered[0], p50: ordered[1], p95: ordered[2] };
}

function toInterval(
  p05: number,
  p50: number,
  p95: number,
  deterministicControlValue: number,
  mean?: number
): EconomicIntervalSummary {
  const interval = orderedInterval(p05, p50, p95);
  const candidateMean = mean ?? Number.NaN;
  const inferredMean = finite(candidateMean) ? candidateMean : interval.p50;

  return {
    p05: interval.p05,
    p50: interval.p50,
    p95: interval.p95,
    mean: inferredMean,
    interval_width: interval.p95 - interval.p05,
    finite: [interval.p05, interval.p50, interval.p95, inferredMean, deterministicControlValue].every(finite),
    ordered: interval.p05 <= interval.p50 && interval.p50 <= interval.p95,
    deterministic_control_value: deterministicControlValue,
    synthetic_demo_only: true,
    disclosure_level: "reviewer_safe"
  };
}

function stageFor(stages: StageDistributionSummary[], year: number, stageId: StageDistributionSummary["stage_id"]): StageDistributionSummary | undefined {
  return stages.find((stage) => stage.year === year && stage.stage_id === stageId);
}

function probabilityAboveThreshold(interval: EconomicIntervalSummary, threshold: number): number {
  if (!interval.finite || !finite(threshold)) return 0;
  if (interval.p95 <= threshold) return 0;
  if (interval.p05 >= threshold) return 1;
  if (Math.abs(interval.p95 - interval.p05) <= 1e-9) return interval.p50 > threshold ? 1 : 0;
  return Math.max(0, Math.min(1, (interval.p95 - threshold) / (interval.p95 - interval.p05)));
}

function postureFromFinalInterval(roi: EconomicIntervalSummary, retained: EconomicIntervalSummary): ScenarioUncertaintyPosture {
  const center = Math.max(Math.abs(roi.p50), 1);
  const widthRatio = roi.interval_width / center;
  const crossesPositiveRetained = retained.p05 <= 0 && retained.p95 >= 0;
  const crossesCostThreshold = roi.p05 <= 1 && roi.p95 >= 1;

  if (crossesPositiveRetained || (crossesCostThreshold && widthRatio > 0.15)) return "high uncertainty";
  if (widthRatio > 0.5 || crossesCostThreshold) return "elevated uncertainty";
  if (widthRatio > 0.2) return "moderate uncertainty";
  return "lower uncertainty";
}

function buildAnnualSummary(row: AnnualOutput, stages: StageDistributionSummary[]) {
  const rhoStage = stageFor(stages, row.year, "rho_t");
  const cumulativeRetainedStage = stageFor(stages, row.year, "retained_economics");
  const cumulativeRoiStage = stageFor(stages, row.year, "ROI");

  const annualRetained = toInterval(
    rhoStage?.p05 ?? row.rho_t,
    rhoStage?.p50 ?? row.rho_t,
    rhoStage?.p95 ?? row.rho_t,
    row.rho_t,
    rhoStage?.mean
  );

  const annualRoi = toInterval(
    safeDivide(annualRetained.p05, row.annual_program_cost),
    safeDivide(annualRetained.p50, row.annual_program_cost),
    safeDivide(annualRetained.p95, row.annual_program_cost),
    row.annual_roi,
    safeDivide(annualRetained.mean ?? annualRetained.p50, row.annual_program_cost)
  );

  const cumulativeRetained = toInterval(
    cumulativeRetainedStage?.p05 ?? row.discounted_cumulative_rho_t,
    cumulativeRetainedStage?.p50 ?? row.discounted_cumulative_rho_t,
    cumulativeRetainedStage?.p95 ?? row.discounted_cumulative_rho_t,
    row.discounted_cumulative_rho_t,
    cumulativeRetainedStage?.mean
  );

  const cumulativeRoi = toInterval(
    cumulativeRoiStage?.p05 ?? row.discounted_cumulative_roi,
    cumulativeRoiStage?.p50 ?? row.discounted_cumulative_roi,
    cumulativeRoiStage?.p95 ?? row.discounted_cumulative_roi,
    row.discounted_cumulative_roi,
    cumulativeRoiStage?.mean
  );

  return {
    year: row.year,
    annual_retained_economics: annualRetained,
    cumulative_retained_economics: cumulativeRetained,
    annual_roi: annualRoi,
    cumulative_roi: cumulativeRoi,
    rho_t_source_stage_present: rhoStage !== undefined
  };
}

export function buildProbabilisticEconomicSummary(
  scenarioId: string,
  scenarioLabel: string,
  stageSummaries: StageDistributionSummary[],
  deterministicOutput: DeterministicEngineOutput
): ProbabilisticEconomicSummaryOutput {
  const annualSummaries = deterministicOutput.annual_outputs.map((row) => buildAnnualSummary(row, stageSummaries));
  const fallbackYear = deterministicOutput.annual_outputs[deterministicOutput.annual_outputs.length - 1];
  const finalAnnualSummary = annualSummaries[annualSummaries.length - 1] ?? buildAnnualSummary(fallbackYear, stageSummaries);
  const positiveProbability = probabilityAboveThreshold(finalAnnualSummary.cumulative_retained_economics, 0);
  const clearsProgramCostProbability = probabilityAboveThreshold(finalAnnualSummary.cumulative_roi, 1);

  return {
    scenario_id: scenarioId,
    scenario_label: scenarioLabel,
    economic_summary_status: "phase5e_downstream_of_rho_t",
    annual_summaries: annualSummaries,
    final_summary: {
      final_year: finalAnnualSummary.year,
      retained_economics: finalAnnualSummary.annual_retained_economics,
      roi: finalAnnualSummary.annual_roi,
      cumulative_retained_economics: finalAnnualSummary.cumulative_retained_economics,
      cumulative_roi: finalAnnualSummary.cumulative_roi
    },
    threshold_probabilities: {
      probability_of_positive_retained_economics: positiveProbability,
      probability_of_clearing_program_cost_threshold: clearsProgramCostProbability,
      synthetic_probability_only: true,
      calculation_basis: "interval_heuristic_from_phase5d_stage_summaries"
    },
    scenario_uncertainty_posture: postureFromFinalInterval(finalAnnualSummary.cumulative_roi, finalAnnualSummary.cumulative_retained_economics),
    deterministic_values_not_overwritten: true,
    rho_t_upstream_of_economics: true,
    economics_do_not_back_propagate: true,
    synthetic_demo_only: true,
    disclosure_level: "reviewer_safe"
  };
}
