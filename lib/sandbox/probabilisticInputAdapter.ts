import type { DeterministicEngineInput } from "./schemaTypes";
import {
  type BoundedUncertaintyRange,
  type ProbabilisticEngineInput,
  type ProbabilisticIntervalStyle,
  type ScenarioUncertaintyProfile
} from "./probabilisticTypes";
import { buildProbabilisticDisclosureStatus } from "./probabilisticDisclosure";

const DEFAULT_DRAW_COUNT = 1000;
const DEFAULT_SEED = 52026;
const MAX_DRAW_COUNT = 2000;

function boundedRange(
  lowerMultiplier: number,
  upperMultiplier: number,
  reviewerSafeLabel: BoundedUncertaintyRange["reviewer_safe_label"]
): BoundedUncertaintyRange {
  return {
    enabled: true,
    lower_multiplier: lowerMultiplier,
    upper_multiplier: upperMultiplier,
    reviewer_safe_label: reviewerSafeLabel
  };
}

export function buildDefaultScenarioUncertaintyProfile(
  deterministicInput: DeterministicEngineInput
): ScenarioUncertaintyProfile {
  const disclosureStatus = buildProbabilisticDisclosureStatus();

  return {
    profile_id: `${deterministicInput.scenario_id}_phase5_reviewer_safe_uncertainty_profile`,
    profile_label: "Reviewer-safe bounded synthetic uncertainty profile",
    uplift: boundedRange(0.9, 1.1, "placeholder"),
    q_t: boundedRange(0.9, 1.1, "placeholder"),
    A_t: boundedRange(0.9, 1.1, "placeholder"),
    rho_t: boundedRange(0.9, 1.1, "placeholder"),
    program_cost: boundedRange(0.95, 1.05, "placeholder"),
    cost_basis: boundedRange(0.95, 1.05, "placeholder"),
    disclosure_status: disclosureStatus
  };
}

export type BuildProbabilisticInputOptions = {
  seed?: number;
  draw_count?: number;
  interval_style?: ProbabilisticIntervalStyle;
  uncertainty_profile?: ScenarioUncertaintyProfile;
  seeded_runtime?: boolean;
};

export function buildProbabilisticEngineInput(
  deterministicInput: DeterministicEngineInput,
  options: BuildProbabilisticInputOptions = {}
): ProbabilisticEngineInput {
  const seededRuntime = options.seeded_runtime === true;
  const disclosureStatus = buildProbabilisticDisclosureStatus({ seeded_runtime: seededRuntime });
  const drawCount = Math.min(Math.max(options.draw_count ?? DEFAULT_DRAW_COUNT, 1), MAX_DRAW_COUNT);

  return {
    scenario_id: deterministicInput.scenario_id,
    scenario_label: deterministicInput.scenario_label,
    deterministic_input_reference: deterministicInput,
    run_config: {
      seed: options.seed ?? DEFAULT_SEED,
      draw_count: drawCount,
      time_horizon_years: deterministicInput.time_horizon_years,
      interval_style: options.interval_style ?? "p05_p50_p95",
      calculation_mode: "local_synthetic_probabilistic",
      local_only: true,
      synthetic_demo_only: true,
      scaffold_only: !seededRuntime
    },
    uncertainty_profile: options.uncertainty_profile ?? {
      ...buildDefaultScenarioUncertaintyProfile(deterministicInput),
      disclosure_status: disclosureStatus
    },
    disclosure_status: disclosureStatus
  };
}
