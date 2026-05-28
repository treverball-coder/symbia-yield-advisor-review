import { runSeededSyntheticMonteCarloRuntime } from "./probabilisticEngine";
import { buildProbabilisticEngineInput } from "./probabilisticInputAdapter";
import type { DeterministicEngineInput, DeterministicEngineOutput, ValidationSeverity } from "./schemaTypes";
import type { CorePropagationStageId, ProbabilisticEngineOutput, ScenarioUncertaintyPosture } from "./probabilisticTypes";

export type ProbabilisticUiInterval = {
  p05: number;
  p50: number;
  p95: number;
  deterministic_control_value: number;
};

export type ProbabilisticUiStageRange = ProbabilisticUiInterval & {
  stage_id: CorePropagationStageId;
  stage_label: string;
  year: number;
  pathway_position: number;
};

export type ProbabilisticUiAdapterOutput = {
  ui_adapter_version: "phase5g_minimal_ui_adapter_v0_1";
  scenario_id: string;
  scenario_label: string;
  display_mode: "reviewer_safe_minimal_ui";
  deterministic_control: {
    retained_economics: number;
    roi: number;
    label: "Local deterministic calculation";
  };
  synthetic_probabilistic_range: {
    retained_economics: ProbabilisticUiInterval;
    roi: ProbabilisticUiInterval;
    label: "Synthetic probabilistic range";
  };
  stage_uncertainty_propagation: {
    pathway_order: CorePropagationStageId[];
    final_year_stage_ranges: ProbabilisticUiStageRange[];
    label: "Stage uncertainty propagation";
    q_a_rho_ui_separation_preserved: true;
  };
  synthetic_uncertainty_posture: {
    posture: ScenarioUncertaintyPosture;
    probability_of_positive_retained_economics: number;
    probability_of_clearing_program_cost_threshold: number;
    label: "Synthetic uncertainty posture";
  };
  disclosure_labels: [
    "Local deterministic calculation",
    "Synthetic probabilistic range",
    "Not pilot-calibrated",
    "No real customer data",
    "No production recommendation",
    "Protected mechanics excluded"
  ];
  validation_label: "Synthetic probabilistic runtime: QA passed" | "Synthetic probabilistic runtime: QA review";
  reviewer_safe_display_label: "Reviewer-safe display: protected mechanics excluded";
  deterministic_probabilistic_distinction_preserved: true;
  retained_economics_roi_downstream_of_rho_t: true;
  protected_internals_excluded_from_ui: true;
  runtime_output: ProbabilisticEngineOutput;
};

const CORE_STAGE_ORDER: CorePropagationStageId[] = ["DeltaC_t", "q_t", "A_t", "rho_t"];

function statusLabel(status: ValidationSeverity): ProbabilisticUiAdapterOutput["validation_label"] {
  return status === "pass" ? "Synthetic probabilistic runtime: QA passed" : "Synthetic probabilistic runtime: QA review";
}

function interval(p05: number, p50: number, p95: number, deterministicControlValue: number): ProbabilisticUiInterval {
  return {
    p05,
    p50,
    p95,
    deterministic_control_value: deterministicControlValue
  };
}

export function buildProbabilisticUiAdapterOutput(
  deterministicInput: DeterministicEngineInput,
  deterministicOutput: DeterministicEngineOutput
): ProbabilisticUiAdapterOutput {
  const probabilisticInput = buildProbabilisticEngineInput(deterministicInput, { seeded_runtime: true });
  const runtimeOutput = runSeededSyntheticMonteCarloRuntime(probabilisticInput, deterministicOutput);
  const economicSummary = runtimeOutput.distribution_summary.economic_summary;

  if (economicSummary === undefined) {
    throw new Error("Phase 5G UI adapter requires Phase 5E economic summaries.");
  }

  const finalYear = deterministicOutput.annual_outputs[deterministicOutput.annual_outputs.length - 1]?.year;
  if (finalYear === undefined) {
    throw new Error("Phase 5G UI adapter requires deterministic annual outputs.");
  }

  const finalStageRanges = CORE_STAGE_ORDER.map((stageId) => {
    const stage = runtimeOutput.distribution_summary.annual_stage_summaries.find(
      (candidate) => candidate.year === finalYear && candidate.stage_id === stageId
    );
    if (stage === undefined) throw new Error(`Missing Phase 5G stage range for ${stageId}.`);

    return {
      stage_id: stageId,
      stage_label: stage.stage_label,
      year: stage.year,
      pathway_position: stage.pathway_position,
      ...interval(stage.p05, stage.p50, stage.p95, stage.deterministic_control_value ?? stage.p50)
    };
  });

  return {
    ui_adapter_version: "phase5g_minimal_ui_adapter_v0_1",
    scenario_id: runtimeOutput.scenario_id,
    scenario_label: runtimeOutput.scenario_label,
    display_mode: "reviewer_safe_minimal_ui",
    deterministic_control: {
      retained_economics: deterministicOutput.summary.discounted_cumulative_rho_t_final,
      roi: deterministicOutput.summary.discounted_cumulative_roi_final,
      label: "Local deterministic calculation"
    },
    synthetic_probabilistic_range: {
      retained_economics: interval(
        economicSummary.final_summary.cumulative_retained_economics.p05,
        economicSummary.final_summary.cumulative_retained_economics.p50,
        economicSummary.final_summary.cumulative_retained_economics.p95,
        deterministicOutput.summary.discounted_cumulative_rho_t_final
      ),
      roi: interval(
        economicSummary.final_summary.cumulative_roi.p05,
        economicSummary.final_summary.cumulative_roi.p50,
        economicSummary.final_summary.cumulative_roi.p95,
        deterministicOutput.summary.discounted_cumulative_roi_final
      ),
      label: "Synthetic probabilistic range"
    },
    stage_uncertainty_propagation: {
      pathway_order: [...CORE_STAGE_ORDER],
      final_year_stage_ranges: finalStageRanges,
      label: "Stage uncertainty propagation",
      q_a_rho_ui_separation_preserved: true
    },
    synthetic_uncertainty_posture: {
      posture: economicSummary.scenario_uncertainty_posture,
      probability_of_positive_retained_economics: economicSummary.threshold_probabilities.probability_of_positive_retained_economics,
      probability_of_clearing_program_cost_threshold: economicSummary.threshold_probabilities.probability_of_clearing_program_cost_threshold,
      label: "Synthetic uncertainty posture"
    },
    disclosure_labels: [
      "Local deterministic calculation",
      "Synthetic probabilistic range",
      "Not pilot-calibrated",
      "No real customer data",
      "No production recommendation",
      "Protected mechanics excluded"
    ],
    validation_label: statusLabel(runtimeOutput.validation_status.overall_status),
    reviewer_safe_display_label: "Reviewer-safe display: protected mechanics excluded",
    deterministic_probabilistic_distinction_preserved: true,
    retained_economics_roi_downstream_of_rho_t: true,
    protected_internals_excluded_from_ui: true,
    runtime_output: runtimeOutput
  };
}
