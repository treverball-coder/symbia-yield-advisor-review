import type {
  DeterministicEngineInput,
  DeterministicEngineOutput,
  ScenarioSummary,
  ValidationCheck,
  ValidationSeverity
} from "./schemaTypes";

export type ProbabilisticStageId =
  | "DeltaC_t"
  | "q_t"
  | "A_t"
  | "rho_t"
  | "retained_economics"
  | "ROI";

export type CorePropagationStageId = "DeltaC_t" | "q_t" | "A_t" | "rho_t";

export type ProbabilisticCalculationMode = "local_synthetic_probabilistic";

export type ProbabilisticIntervalStyle = "p05_p50_p95" | "p10_p50_p90";

export type ProbabilisticUncertaintyPosture = "lower" | "moderate" | "elevated" | "high";

export type ProbabilisticDisclosureStatus = {
  disclosure_level: "reviewer_safe";
  calculation_mode: ProbabilisticCalculationMode;
  synthetic_demo_only: true;
  local_only: true;
  scaffold_only: boolean;
  full_monte_carlo_runtime: boolean;
  not_pilot_calibrated: true;
  real_customer_data_allowed: false;
  live_customer_data_allowed: false;
  no_production_api: true;
  no_production_recommendation: true;
  protected_mechanics_excluded: true;
  live_update_from_observed_evidence: false;
  production_controller_outputs_excluded: true;
  protected_internals_allowed: false;
};

export type BoundedUncertaintyRange = {
  enabled: boolean;
  lower_multiplier: number;
  upper_multiplier: number;
  reviewer_safe_label: "placeholder" | "narrow" | "moderate" | "wide";
};

export type ScenarioUncertaintyProfile = {
  profile_id: string;
  profile_label: string;
  uplift: BoundedUncertaintyRange;
  q_t: BoundedUncertaintyRange;
  A_t: BoundedUncertaintyRange;
  rho_t: BoundedUncertaintyRange;
  program_cost: BoundedUncertaintyRange;
  cost_basis: BoundedUncertaintyRange;
  disclosure_status: ProbabilisticDisclosureStatus;
};

export type ProbabilisticEngineRunConfig = {
  seed: number;
  draw_count: number;
  time_horizon_years: number;
  interval_style: ProbabilisticIntervalStyle;
  calculation_mode: ProbabilisticCalculationMode;
  local_only: true;
  synthetic_demo_only: true;
  scaffold_only: boolean;
};

export type ProbabilisticEngineInput = {
  scenario_id: string;
  scenario_label: string;
  deterministic_input_reference: DeterministicEngineInput;
  run_config: ProbabilisticEngineRunConfig;
  uncertainty_profile: ScenarioUncertaintyProfile;
  disclosure_status: ProbabilisticDisclosureStatus;
};

export type StageDistributionSummary = {
  stage_id: ProbabilisticStageId;
  stage_label: string;
  year: number;
  pathway_position: number;
  p05: number;
  p50: number;
  p95: number;
  mean?: number;
  interval_width: number;
  min_observed?: number;
  max_observed?: number;
  lower_bound?: number;
  upper_bound?: number;
  finite: boolean;
  ordered: boolean;
  bounded: boolean;
  synthetic_demo_only: true;
  disclosure_level: "reviewer_safe";
  runtime_stage_mode: "placeholder_summary" | "seeded_synthetic_draw_summary";
  propagation_status?: "not_propagated" | "phase5d_seeded_synthetic_stage_propagated";
  propagation_scope?: "none" | "DeltaC_q_A_rho" | "schema_compatibility_retained_roi";
  deterministic_control_value?: number;
};

export type StagePropagationValidationStatus = {
  overall_status: ValidationSeverity;
  checks: ValidationCheck[];
  errors: string[];
  warnings: string[];
  core_stage_presence_status: "pass" | "fail";
  core_stage_order_status: "pass" | "fail";
  core_stage_separation_status: "pass" | "fail";
  layer_contamination_status: "pass" | "fail";
  finite_interval_status: "pass" | "fail";
  protected_field_scan_status: "pass" | "fail";
};

export type StagePropagationOutput = {
  scenario_id: string;
  scenario_label: string;
  stage_summaries: StageDistributionSummary[];
  stage_order: CorePropagationStageId[];
  propagation_status: "phase5d_seeded_synthetic_stage_propagated";
  propagation_scope: "DeltaC_q_A_rho";
  retained_roi_interpretation_status: "preliminary_schema_compatibility_only";
  validation_status?: StagePropagationValidationStatus;
};


export type EconomicIntervalSummary = {
  p05: number;
  p50: number;
  p95: number;
  mean?: number;
  interval_width: number;
  finite: boolean;
  ordered: boolean;
  deterministic_control_value: number;
  synthetic_demo_only: true;
  disclosure_level: "reviewer_safe";
};

export type AnnualEconomicSummary = {
  year: number;
  annual_retained_economics: EconomicIntervalSummary;
  cumulative_retained_economics: EconomicIntervalSummary;
  annual_roi: EconomicIntervalSummary;
  cumulative_roi: EconomicIntervalSummary;
  rho_t_source_stage_present: boolean;
};

export type ThresholdProbabilitySummary = {
  probability_of_positive_retained_economics: number;
  probability_of_clearing_program_cost_threshold: number;
  synthetic_probability_only: true;
  calculation_basis: "interval_heuristic_from_phase5d_stage_summaries";
};

export type ScenarioUncertaintyPosture = "lower uncertainty" | "moderate uncertainty" | "elevated uncertainty" | "high uncertainty";

export type ProbabilisticEconomicSummaryOutput = {
  scenario_id: string;
  scenario_label: string;
  economic_summary_status: "phase5e_downstream_of_rho_t";
  annual_summaries: AnnualEconomicSummary[];
  final_summary: {
    final_year: number;
    retained_economics: EconomicIntervalSummary;
    roi: EconomicIntervalSummary;
    cumulative_retained_economics: EconomicIntervalSummary;
    cumulative_roi: EconomicIntervalSummary;
  };
  threshold_probabilities: ThresholdProbabilitySummary;
  scenario_uncertainty_posture: ScenarioUncertaintyPosture;
  deterministic_values_not_overwritten: true;
  rho_t_upstream_of_economics: true;
  economics_do_not_back_propagate: true;
  synthetic_demo_only: true;
  disclosure_level: "reviewer_safe";
};

export type ProbabilisticEconomicValidationStatus = {
  overall_status: ValidationSeverity;
  checks: ValidationCheck[];
  errors: string[];
  warnings: string[];
  retained_economics_status: "pass" | "fail";
  roi_status: "pass" | "fail";
  threshold_probability_status: "pass" | "fail";
  deterministic_separation_status: "pass" | "fail";
  rho_downstream_status: "pass" | "fail";
  protected_field_scan_status: "pass" | "fail";
};

export type ScenarioDistributionSummary = {
  scenario_id: string;
  scenario_label: string;
  interval_style: ProbabilisticIntervalStyle;
  annual_stage_summaries: StageDistributionSummary[];
  retained_economics_summary: {
    final_year_p05: number;
    final_year_p50: number;
    final_year_p95: number;
    probability_of_positive_retained_economics?: number;
    probability_of_clearing_cost_threshold?: number;
  };
  roi_summary: {
    final_year_p05: number;
    final_year_p50: number;
    final_year_p95: number;
  };
  stage_order: ProbabilisticStageId[];
  stage_propagation_status?: "not_propagated" | "phase5d_seeded_synthetic_stage_propagated";
  pathway_propagation_scope?: "none" | "DeltaC_q_A_rho";
  retained_roi_interpretation_status?: "placeholder_only" | "preliminary_schema_compatibility_only";
  economic_summary_status?: "not_available" | "phase5e_downstream_of_rho_t";
  economic_summary?: ProbabilisticEconomicSummaryOutput;
  q_a_rho_separation_preserved: true;
  deterministic_values_not_overwritten: true;
  synthetic_demo_only: true;
};

export type ProbabilisticValidationStatus = {
  overall_status: ValidationSeverity;
  checks: ValidationCheck[];
  errors: string[];
  warnings: string[];
  protected_field_scan_status: "pass" | "fail";
  stage_separation_status: "pass" | "fail";
  disclosure_status: "pass" | "fail";
  runtime_boundary_status: "pass" | "fail";
};

export type ProbabilisticEngineOutput = {
  scenario_id: string;
  scenario_label: string;
  deterministic_control_summary: ScenarioSummary;
  distribution_summary: ScenarioDistributionSummary;
  validation_status: ProbabilisticValidationStatus;
  disclosure_status: ProbabilisticDisclosureStatus;
  runtime_metadata: {
    engine_version: "phase5b_schema_scaffold_v0_1" | "phase5c_seeded_synthetic_monte_carlo_v0_1";
    seed: number;
    draw_count: number;
    calculation_mode: ProbabilisticCalculationMode;
    local_only: true;
    synthetic_only: true;
    scaffold_only: boolean;
    full_monte_carlo_runtime: boolean;
  };
};

export type ProbabilisticComparisonRow = {
  scenario_id: string;
  scenario_label: string;
  deterministic_roi: number;
  probabilistic_roi_p05: number;
  probabilistic_roi_p50: number;
  probabilistic_roi_p95: number;
  retained_economics_p05?: number;
  retained_economics_p50?: number;
  retained_economics_p95?: number;
  probability_of_positive_retained_economics?: number;
  probability_of_clearing_program_cost_threshold?: number;
  uncertainty_posture: ProbabilisticUncertaintyPosture;
  scenario_uncertainty_posture?: ScenarioUncertaintyPosture;
  comparison_language: "synthetic_interval_context_only" | "probabilistic_output_unavailable";
};

export type ProbabilisticComparisonOutput = {
  selected_scenario_ids: string[];
  comparison_rows: ProbabilisticComparisonRow[];
  calculation_mode: ProbabilisticCalculationMode;
  no_recommendation: true;
  synthetic_demo_only: true;
  disclosure_status: ProbabilisticDisclosureStatus;
};

export type ProbabilisticScaffoldPair = {
  deterministic_output: DeterministicEngineOutput;
  probabilistic_output: ProbabilisticEngineOutput;
};
