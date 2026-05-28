import type { AnnualOutput, DeterministicEngineOutput } from "./schemaTypes";
import {
  type BoundedUncertaintyRange,
  type ProbabilisticEngineInput,
  type ProbabilisticIntervalStyle,
  type ProbabilisticStageId,
  type StageDistributionSummary,
  type StagePropagationOutput
} from "./probabilisticTypes";
import { createSeededRandom } from "./seededRandom";
import {
  boundsAroundBase,
  clamp,
  drawBoundedSyntheticValue,
  percentileSummary
} from "./syntheticDistributions";

const CORE_STAGE_ORDER: Array<"DeltaC_t" | "q_t" | "A_t" | "rho_t"> = [
  "DeltaC_t",
  "q_t",
  "A_t",
  "rho_t"
];

const STAGE_LABELS: Record<ProbabilisticStageId, string> = {
  DeltaC_t: "Gross preventable opportunity",
  q_t: "Action emergence",
  A_t: "Attribution-visible effect",
  rho_t: "Contract-realized economics",
  retained_economics: "Retained economics",
  ROI: "Return multiple"
};

type PercentileConfig = {
  lower: number;
  upper: number;
};

type PropagatedYearValues = {
  year: number;
  DeltaC_t: number[];
  q_t: number[];
  A_t: number[];
  rho_t: number[];
  retained_economics: number[];
  ROI: number[];
};

function percentileConfig(intervalStyle: ProbabilisticIntervalStyle): PercentileConfig {
  if (intervalStyle === "p10_p50_p90") return { lower: 0.1, upper: 0.9 };
  return { lower: 0.05, upper: 0.95 };
}

function scalarRange(input: ProbabilisticEngineInput, stageId: "q_t" | "A_t" | "rho_t"): BoundedUncertaintyRange {
  switch (stageId) {
    case "q_t":
      return input.uncertainty_profile.q_t;
    case "A_t":
      return input.uncertainty_profile.A_t;
    case "rho_t":
      return input.uncertainty_profile.rho_t;
  }
}

function deterministicScalar(input: ProbabilisticEngineInput, stageId: "q_t" | "A_t" | "rho_t"): number {
  switch (stageId) {
    case "q_t":
      return input.deterministic_input_reference.q_t_scalar;
    case "A_t":
      return input.deterministic_input_reference.A_t_scalar;
    case "rho_t":
      return input.deterministic_input_reference.rho_t_scalar;
  }
}

function safeDivide(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator)) return 0;
  if (Math.abs(denominator) <= 1e-9) return 0;
  return numerator / denominator;
}

function discountFactor(input: ProbabilisticEngineInput, row: AnnualOutput): number {
  if (Math.abs(row.rho_t) > 1e-9) return row.discounted_rho_t / row.rho_t;
  return 1 / Math.pow(1 + input.deterministic_input_reference.discount_rate, row.year - 1);
}

function theoreticalProductBounds(
  upstreamBounds: { lower: number; upper: number },
  scalarBounds: { lower: number; upper: number }
): { lower: number; upper: number } {
  const candidates = [
    upstreamBounds.lower * scalarBounds.lower,
    upstreamBounds.lower * scalarBounds.upper,
    upstreamBounds.upper * scalarBounds.lower,
    upstreamBounds.upper * scalarBounds.upper
  ];

  return {
    lower: Math.min(...candidates),
    upper: Math.max(...candidates)
  };
}

function buildSummary(
  stageId: ProbabilisticStageId,
  year: number,
  pathwayPosition: number,
  deterministicControlValue: number,
  values: number[],
  intervalStyle: ProbabilisticIntervalStyle,
  declaredBounds: { lower: number; upper: number },
  propagationScope: StageDistributionSummary["propagation_scope"]
): StageDistributionSummary {
  const percentiles = percentileConfig(intervalStyle);
  const summary = percentileSummary(values, percentiles.lower, percentiles.upper, declaredBounds);

  return {
    stage_id: stageId,
    stage_label: STAGE_LABELS[stageId],
    year,
    pathway_position: pathwayPosition,
    p05: summary.p05,
    p50: summary.p50,
    p95: summary.p95,
    mean: summary.mean,
    interval_width: summary.interval_width,
    min_observed: summary.min_observed,
    max_observed: summary.max_observed,
    lower_bound: summary.lower_bound,
    upper_bound: summary.upper_bound,
    finite: summary.finite,
    ordered: summary.ordered,
    bounded: true,
    synthetic_demo_only: true,
    disclosure_level: "reviewer_safe",
    runtime_stage_mode: "seeded_synthetic_draw_summary",
    propagation_status: "phase5d_seeded_synthetic_stage_propagated",
    propagation_scope: propagationScope,
    deterministic_control_value: deterministicControlValue
  };
}

function propagateYear(
  input: ProbabilisticEngineInput,
  row: AnnualOutput,
  cumulativeDiscountedRhoByDraw: number[]
): { values: PropagatedYearValues; summaries: StageDistributionSummary[] } {
  const drawCount = input.run_config.draw_count;
  const yearSeed = input.run_config.seed + row.year * 104729;
  const deltaRandom = createSeededRandom(yearSeed + 11);
  const qRandom = createSeededRandom(yearSeed + 23);
  const aRandom = createSeededRandom(yearSeed + 37);
  const rhoRandom = createSeededRandom(yearSeed + 53);

  const deltaBounds = boundsAroundBase(row.DeltaC_t, input.uncertainty_profile.cost_basis);
  const qScalarBounds = boundsAroundBase(deterministicScalar(input, "q_t"), scalarRange(input, "q_t"));
  const aScalarBounds = boundsAroundBase(deterministicScalar(input, "A_t"), scalarRange(input, "A_t"));
  const rhoScalarBounds = boundsAroundBase(deterministicScalar(input, "rho_t"), scalarRange(input, "rho_t"));
  const qBounds = theoreticalProductBounds(deltaBounds, qScalarBounds);
  const aBounds = theoreticalProductBounds(qBounds, aScalarBounds);
  const rhoBounds = theoreticalProductBounds(aBounds, rhoScalarBounds);
  const currentDiscountFactor = discountFactor(input, row);

  const propagated: PropagatedYearValues = {
    year: row.year,
    DeltaC_t: [],
    q_t: [],
    A_t: [],
    rho_t: [],
    retained_economics: [],
    ROI: []
  };

  for (let drawIndex = 0; drawIndex < drawCount; drawIndex += 1) {
    const deltaDraw = Math.max(
      0,
      drawBoundedSyntheticValue(deltaRandom, row.DeltaC_t, input.uncertainty_profile.cost_basis, "triangular")
    );
    const qScalar = clamp(
      drawBoundedSyntheticValue(qRandom, deterministicScalar(input, "q_t"), scalarRange(input, "q_t"), "beta_surrogate"),
      0,
      1
    );
    const aScalar = clamp(
      drawBoundedSyntheticValue(aRandom, deterministicScalar(input, "A_t"), scalarRange(input, "A_t"), "beta_surrogate"),
      0,
      1
    );
    const rhoScalar = clamp(
      drawBoundedSyntheticValue(rhoRandom, deterministicScalar(input, "rho_t"), scalarRange(input, "rho_t"), "beta_surrogate"),
      0,
      1
    );

    const qDraw = deltaDraw * qScalar;
    const aDraw = qDraw * aScalar;
    const rhoDraw = aDraw * rhoScalar;
    cumulativeDiscountedRhoByDraw[drawIndex] += rhoDraw * currentDiscountFactor;
    const retainedDraw = cumulativeDiscountedRhoByDraw[drawIndex];
    const roiDraw = safeDivide(retainedDraw, row.discounted_cumulative_program_cost);

    propagated.DeltaC_t.push(deltaDraw);
    propagated.q_t.push(qDraw);
    propagated.A_t.push(aDraw);
    propagated.rho_t.push(rhoDraw);
    propagated.retained_economics.push(retainedDraw);
    propagated.ROI.push(roiDraw);
  }

  const retainedBounds = {
    lower: Math.min(...propagated.retained_economics),
    upper: Math.max(...propagated.retained_economics)
  };
  const roiBounds = {
    lower: Math.min(...propagated.ROI),
    upper: Math.max(...propagated.ROI)
  };

  return {
    values: propagated,
    summaries: [
      buildSummary("DeltaC_t", row.year, 1, row.DeltaC_t, propagated.DeltaC_t, input.run_config.interval_style, deltaBounds, "DeltaC_q_A_rho"),
      buildSummary("q_t", row.year, 2, row.q_t, propagated.q_t, input.run_config.interval_style, qBounds, "DeltaC_q_A_rho"),
      buildSummary("A_t", row.year, 3, row.A_t, propagated.A_t, input.run_config.interval_style, aBounds, "DeltaC_q_A_rho"),
      buildSummary("rho_t", row.year, 4, row.rho_t, propagated.rho_t, input.run_config.interval_style, rhoBounds, "DeltaC_q_A_rho"),
      buildSummary("retained_economics", row.year, 5, row.discounted_cumulative_rho_t, propagated.retained_economics, input.run_config.interval_style, retainedBounds, "schema_compatibility_retained_roi"),
      buildSummary("ROI", row.year, 6, row.discounted_cumulative_roi, propagated.ROI, input.run_config.interval_style, roiBounds, "schema_compatibility_retained_roi")
    ]
  };
}

export function propagateSeededSyntheticStages(
  input: ProbabilisticEngineInput,
  deterministicOutput: DeterministicEngineOutput
): StagePropagationOutput {
  const cumulativeDiscountedRhoByDraw = Array.from({ length: input.run_config.draw_count }, () => 0);
  const stageSummaries: StageDistributionSummary[] = [];

  deterministicOutput.annual_outputs.forEach((row) => {
    const yearPropagation = propagateYear(input, row, cumulativeDiscountedRhoByDraw);
    stageSummaries.push(...yearPropagation.summaries);
  });

  return {
    scenario_id: input.scenario_id,
    scenario_label: input.scenario_label,
    stage_summaries: stageSummaries,
    stage_order: [...CORE_STAGE_ORDER],
    propagation_status: "phase5d_seeded_synthetic_stage_propagated",
    propagation_scope: "DeltaC_q_A_rho",
    retained_roi_interpretation_status: "preliminary_schema_compatibility_only"
  };
}
