export const MAX_SCENARIOS = 6;
export const EPSILON = 1e-9;
export const PARITY_TOLERANCE = 1e-6;

export type RiskTier = "Low" | "Rising" | "High";

export type ScenarioType = "baseline" | "synthetic_comparison" | "custom_local";

export type CoverageByTier = Record<RiskTier, number>;

export type ValidationSeverity = "pass" | "warning" | "fail";

export type ValidationCheck = {
  check_id: string;
  label: string;
  status: ValidationSeverity;
  message?: string;
  max_abs_diff?: number;
};

export type ValidationStatus = {
  overall_status: ValidationSeverity;
  checks: ValidationCheck[];
  errors: string[];
  warnings: string[];
};

export type TierInput = {
  tier: RiskTier;
  share: number;
  pmpm_base: number;
  pcf: number;
  elasticity: number;
};

export type ScenarioEditableInputs = {
  scenario_id: string;
  scenario_label: string;
  population_n: number;
  uplift: number;
  program_cost_pmpy: number;
  coverage: CoverageByTier;
  q_t_scalar: number;
  A_t_scalar: number;
  rho_t_scalar: number;
  discount_rate: number;
  time_horizon_years: number;
};

export type DeterministicEngineInput = ScenarioEditableInputs & {
  years: number[];
  tiers: TierInput[];
  uplift_multipliers: number[];
  calculation_mode?: "deterministic_local_synthetic";
};

export type AnnualOutput = {
  year: number;
  DeltaC_t: number;
  q_t: number;
  A_t: number;
  rho_t: number;
  annual_program_cost: number;
  annual_roi: number;
  cumulative_rho_t: number;
  cumulative_program_cost: number;
  cumulative_roi: number;
  discounted_rho_t: number;
  discounted_program_cost: number;
  discounted_cumulative_rho_t: number;
  discounted_cumulative_program_cost: number;
  discounted_cumulative_roi: number;
};

export type ScenarioSummary = {
  year_1_rho_t: number;
  year_10_rho_t: number;
  cumulative_rho_t_final: number;
  cumulative_roi_final: number;
  discounted_cumulative_rho_t_final: number;
  discounted_cumulative_roi_final: number;
  breakeven_year_label: string;
};

export type DeterministicEngineOutput = {
  scenario_id: string;
  scenario_label: string;
  annual_outputs: AnnualOutput[];
  summary: ScenarioSummary;
  validation_status: ValidationStatus;
  scenario_metadata: {
    edited_from_default: boolean;
    calculation_mode: "deterministic_local_synthetic";
    source_reference: "excel_python_mvk_parity";
    local_only: true;
    synthetic_only: true;
  };
};

export type ScenarioDefinition = {
  scenario_id: string;
  scenario_label: string;
  scenario_type: ScenarioType;
  intervention_label: string;
  notes?: string;
  inputs: ScenarioEditableInputs;
};

export type ScenarioDefaultsFile = {
  sandbox_metadata: {
    sandbox_id: string;
    sandbox_version: string;
    source_demo_version: string;
    calculation_mode: "local_synthetic_deterministic";
    maturity_status: string;
    max_scenarios: number;
    standard_notice: string;
  };
  base_inputs: {
    years: number[];
    uplift_multipliers: number[];
    tiers: TierInput[];
    population_n: number;
    discount_rate: number;
  };
  scenarios: ScenarioDefinition[];
  disclosure_status: DisclosureStatus;
};

export type DisclosureStatus = {
  synthetic_sandbox: true;
  reviewer_safe: true;
  local_calculation_only: true;
  live_customer_data_allowed: false;
  production_api_allowed: false;
  pilot_calibrated: false;
  production_recommendation: false;
  protected_mechanics_excluded: true;
  phase5_production_architecture_deferred: true;
};

export type ScenarioCalculationStatus = "not_run" | "valid" | "warning" | "invalid";
export type ScenarioEditStatus = "default" | "edited" | "invalid";

export type ScenarioRuntimeState = {
  definition: ScenarioDefinition;
  defaults: ScenarioEditableInputs;
  current_inputs: ScenarioEditableInputs;
  edited_from_default: boolean;
  edit_status: ScenarioEditStatus;
  calculation_status: ScenarioCalculationStatus;
  validation_status: ValidationStatus;
  output?: DeterministicEngineOutput;
};

export type ScenarioSandboxState = {
  max_scenarios: typeof MAX_SCENARIOS;
  selected_scenario_ids: string[];
  active_scenario_id: string;
  baseline_scenario_id: string;
  scenarios_by_id: Record<string, ScenarioRuntimeState>;
  comparison_state: {
    comparison_basis: "discounted_cumulative_roi" | "cumulative_rho_t" | "retained_signal";
    conservative_ranking_enabled: true;
    recommendation_language_allowed: false;
  };
  disclosure_status: DisclosureStatus;
};

export type ScenarioInputPatch = Partial<Omit<ScenarioEditableInputs, "scenario_id" | "scenario_label" | "coverage">> & {
  coverage?: Partial<CoverageByTier>;
};


export type ProbabilisticDriverCategory =
  | "preventable_opportunity"
  | "action_emergence"
  | "attribution_visibility"
  | "contract_realization"
  | "program_cost"
  | "deployment_coverage"
  | "time_horizon";

export type InfluenceMapHighlightState = {
  highlighted_node_ids: string[];
  highlighted_edge_ids: string[];
  changed_stage_ids: string[];
  hotspot_stage_ids: string[];
};

export type SafeProbabilisticDisclosureFlags = DisclosureStatus & {
  synthetic_probabilistic_overlay_only: true;
  live_probabilistic_runtime: false;
};

export type ReviewerSafeProbabilisticSummary = {
  scenario_id: string;
  scenario_label: string;
  disclosure_level: "reviewer_safe";
  synthetic_demo_only: true;
  qualitative_uncertainty_label: "low" | "moderate" | "elevated" | "high";
  synthetic_retained_interval_label: string;
  fragility_label: "stable" | "moderate_fragility" | "fragile" | "not_applicable";
  driver_categories: ProbabilisticDriverCategory[];
  sensitivity_explanation: string;
  signal_strength_label: "none" | "weak" | "moderate" | "strong";
  scenario_comparison_posture: "baseline_reference" | "demonstrative_comparison_only" | "synthetic_signal_with_fragility";
  influence_map_highlight_state: InfluenceMapHighlightState;
  disclosure_flags: SafeProbabilisticDisclosureFlags;
};

export type SyntheticProbabilisticSummariesFile = {
  artifact_type: "phase4f_reviewer_safe_probabilistic_summaries";
  disclosure_level: "reviewer_safe";
  synthetic_demo_only: true;
  adapter_boundary_notice: string;
  summaries: ReviewerSafeProbabilisticSummary[];
};

export type ProbabilisticAdapterValidation = ValidationStatus & {
  protected_field_scan_status: "pass" | "fail";
  scenario_alignment_status: "pass" | "fail";
};

export type ProbabilisticAdapterOutput = {
  scenario_id: string;
  scenario_label: string;
  disclosure_level: "reviewer_safe";
  synthetic_demo_only: true;
  overlay_mode: "reviewer_safe_probabilistic_scaffold_overlay";
  retained_interval: {
    deterministic_display_label: string;
    synthetic_interval_label: string;
  };
  uncertainty: {
    qualitative_label: ReviewerSafeProbabilisticSummary["qualitative_uncertainty_label"];
    driver_categories: ProbabilisticDriverCategory[];
    sensitivity_explanation: string;
  };
  fragility: {
    fragility_label: ReviewerSafeProbabilisticSummary["fragility_label"];
    signal_strength_label: ReviewerSafeProbabilisticSummary["signal_strength_label"];
  };
  scenario_comparison_posture: {
    posture_label: ReviewerSafeProbabilisticSummary["scenario_comparison_posture"];
    not_recommendation: true;
  };
  influence_map_highlights: InfluenceMapHighlightState;
  validation_status: ProbabilisticAdapterValidation;
  disclosure_flags: SafeProbabilisticDisclosureFlags;
};

export type ParityFixture = {
  scenario_id: string;
  scenario_label: string;
  expected: {
    annual_outputs: AnnualOutput[];
    summary: Omit<ScenarioSummary, "breakeven_year_label">;
  };
};

export type ParityComparisonRow = {
  scenario_id: string;
  field: keyof AnnualOutput | keyof Omit<ScenarioSummary, "breakeven_year_label">;
  year?: number;
  actual: number;
  expected: number;
  abs_diff: number;
  status: "pass" | "review";
};

export type ParityComparisonResult = {
  scenario_id: string;
  tolerance: number;
  status: "pass" | "review";
  rows: ParityComparisonRow[];
};


export type CurveMetric = "annual_rho_t" | "annual_roi" | "discounted_cumulative_roi" | "cumulative_rho_t";

export type CurveSeriesPoint = {
  year: number;
  value: number;
  lower?: number;
  upper?: number;
};

export type CurveSeries = {
  scenario_id: string;
  scenario_label: string;
  active: boolean;
  edited: boolean;
  metric: CurveMetric;
  points: CurveSeriesPoint[];
};

export type ScenarioComparisonBasis =
  | "discounted_cumulative_rho_t"
  | "discounted_cumulative_roi"
  | "year_10_rho_t"
  | "validation_gated_retained_signal";

export type ScenarioComparisonEligibility = "comparable" | "not_comparable";

export type DynamicScenarioComparisonRow = {
  scenario_id: string;
  scenario_label: string;
  edited_status: "default" | "edited";
  comparison_eligibility: ScenarioComparisonEligibility;
  eligibility_note: string;
  discounted_cumulative_rho_t: number;
  discounted_cumulative_roi: number;
  year_10_rho_t: number;
  breakeven_year_label: string;
  primary_driver_label: string;
  delta_discounted_cumulative_rho_t_vs_baseline: number | null;
  delta_discounted_cumulative_roi_vs_baseline: number | null;
  delta_year_10_rho_t_vs_baseline: number | null;
  validation_status: ValidationSeverity;
  uncertainty_label: ReviewerSafeProbabilisticSummary["qualitative_uncertainty_label"];
  fragility_label: ReviewerSafeProbabilisticSummary["fragility_label"];
  synthetic_comparison_order: number | null;
  synthetic_comparison_order_label: string;
  comparison_basis: ScenarioComparisonBasis;
  comparison_basis_label: string;
  conservative_comparison_note: string;
  not_recommendation: true;
};

export type DynamicScenarioComparisonResult = {
  rows: DynamicScenarioComparisonRow[];
  comparison_basis: ScenarioComparisonBasis;
  comparison_basis_label: string;
  conservative_boundary_label: "synthetic comparison order";
  ranking_disabled: boolean;
  not_recommendation: true;
  interpretation_note: string;
};
export type InfluenceMapDisclosureLevel = "reviewer_safe";

export type InfluenceMapNodeStatus = "default" | "changed" | "hotspot" | "changed_hotspot" | "disabled";

export type ReviewerSafeInfluenceNode = {
  node_id: string;
  display_label: string;
  stage_label: string;
  short_explanation: string;
  status: InfluenceMapNodeStatus;
};

export type ReviewerSafeInfluenceEdge = {
  edge_id: string;
  source_node_id: string;
  target_node_id: string;
  safe_edge_label: string;
  highlighted: boolean;
};

export type WhyChangedMessage = {
  input_key: string;
  affected_stage_id: string;
  affected_stage_label: string;
  safe_explanation: string;
};

export type InfluenceMapState = {
  nodes: ReviewerSafeInfluenceNode[];
  edges: ReviewerSafeInfluenceEdge[];
  highlighted_node_ids: string[];
  highlighted_edge_ids: string[];
  changed_stage_ids: string[];
  hotspot_stage_ids: string[];
  active_scenario_id: string;
  changed_input_keys: string[];
  why_changed_messages: WhyChangedMessage[];
  disabled: boolean;
  disabled_reason?: string;
  disclosure_level: InfluenceMapDisclosureLevel;
  boundary_notice: string;
};

export type ValidationComponentStatus = {
  component_id: string;
  label: string;
  status: ValidationSeverity;
  message: string;
  blocking: boolean;
};

export type CentralSandboxValidationSummary = {
  overall_status: ValidationSeverity;
  component_statuses: ValidationComponentStatus[];
  required_disclosure_labels: string[];
  visible_warning_required: boolean;
  dynamic_displays_allowed: boolean;
  fail_closed_reasons: string[];
  errors: string[];
  warnings: string[];
};
