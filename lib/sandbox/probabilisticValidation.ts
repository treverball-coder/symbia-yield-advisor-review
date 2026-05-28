import { scanForbiddenFields } from "../validation/scanForbiddenFields";
import type { ValidationCheck, ValidationSeverity } from "./schemaTypes";
import {
  type ProbabilisticDisclosureStatus,
  type ProbabilisticEngineInput,
  type ProbabilisticEngineOutput,
  type ProbabilisticStageId,
  type ProbabilisticValidationStatus,
  type StageDistributionSummary
} from "./probabilisticTypes";
import { disclosureStatusIsReviewerSafe } from "./probabilisticDisclosure";

export const PROBABILISTIC_STAGE_ORDER: ProbabilisticStageId[] = [
  "DeltaC_t",
  "q_t",
  "A_t",
  "rho_t",
  "retained_economics",
  "ROI"
];

const MAX_PHASE5_DRAW_COUNT = 2000;

function isFiniteNumber(value: number): boolean {
  return Number.isFinite(value) && !Number.isNaN(value);
}

function pass(check_id: string, label: string, message?: string): ValidationCheck {
  return { check_id, label, status: "pass", message };
}

function fail(check_id: string, label: string, message: string): ValidationCheck {
  return { check_id, label, status: "fail", message };
}

function warning(check_id: string, label: string, message: string): ValidationCheck {
  return { check_id, label, status: "warning", message };
}

function statusFromChecks(checks: ValidationCheck[]): ValidationSeverity {
  if (checks.some((check) => check.status === "fail")) return "fail";
  if (checks.some((check) => check.status === "warning")) return "warning";
  return "pass";
}

function validationFromChecks(
  checks: ValidationCheck[],
  protectedFieldScanStatus: "pass" | "fail",
  stageSeparationStatus: "pass" | "fail",
  disclosureStatus: "pass" | "fail",
  runtimeBoundaryStatus: "pass" | "fail"
): ProbabilisticValidationStatus {
  const errors = checks
    .filter((check) => check.status === "fail")
    .map((check) => `${check.check_id}: ${check.message ?? check.label}`);
  const warnings = checks
    .filter((check) => check.status === "warning")
    .map((check) => `${check.check_id}: ${check.message ?? check.label}`);

  return {
    overall_status: statusFromChecks(checks),
    checks,
    errors,
    warnings,
    protected_field_scan_status: protectedFieldScanStatus,
    stage_separation_status: stageSeparationStatus,
    disclosure_status: disclosureStatus,
    runtime_boundary_status: runtimeBoundaryStatus
  };
}

export function validateProbabilisticDisclosureStatus(
  status: ProbabilisticDisclosureStatus
): ValidationCheck[] {
  const checks: ValidationCheck[] = [];

  checks.push(
    disclosureStatusIsReviewerSafe(status)
      ? pass("prob_disclosure_reviewer_safe", "Probabilistic disclosure flags are reviewer-safe")
      : fail("prob_disclosure_reviewer_safe", "Probabilistic disclosure flags are reviewer-safe", "One or more required disclosure flags is missing or unsafe.")
  );
  checks.push(
    (status.full_monte_carlo_runtime === false && status.scaffold_only === true) ||
      (status.full_monte_carlo_runtime === true && status.scaffold_only === false)
      ? pass("prob_runtime_scope_consistent", "Probabilistic runtime scope flags are internally consistent")
      : fail("prob_runtime_scope_consistent", "Probabilistic runtime scope flags are internally consistent", "scaffold_only and full_monte_carlo_runtime must not both be true or both be false.")
  );
  checks.push(
    status.no_production_api === true && status.no_production_recommendation === true
      ? pass("prob_no_production_boundary", "Production boundary is closed")
      : fail("prob_no_production_boundary", "Production boundary is closed", "Phase 5B output must remain non-production and non-recommending.")
  );
  checks.push(
    status.protected_mechanics_excluded === true && status.protected_internals_allowed === false
      ? pass("prob_protected_exclusion", "Protected mechanics are excluded")
      : fail("prob_protected_exclusion", "Protected mechanics are excluded", "Protected mechanics must remain excluded from reviewer-safe output.")
  );

  return checks;
}

export function validateProbabilisticEngineInput(input: ProbabilisticEngineInput): ProbabilisticValidationStatus {
  const checks: ValidationCheck[] = [];

  checks.push(
    input.run_config.calculation_mode === "local_synthetic_probabilistic"
      ? pass("prob_input_mode", "Input calculation mode is local synthetic probabilistic")
      : fail("prob_input_mode", "Input calculation mode is local synthetic probabilistic", "Unexpected probabilistic calculation mode.")
  );
  checks.push(
    Number.isInteger(input.run_config.seed) && isFiniteNumber(input.run_config.seed)
      ? pass("prob_seed_present", "Seed is present and reproducible")
      : fail("prob_seed_present", "Seed is present and reproducible", "Seed must be a finite integer.")
  );
  checks.push(
    Number.isInteger(input.run_config.draw_count) && input.run_config.draw_count > 0 && input.run_config.draw_count <= MAX_PHASE5_DRAW_COUNT
      ? pass("prob_draw_count_bounded", "Synthetic draw count is bounded")
      : fail("prob_draw_count_bounded", "Synthetic draw count is bounded", `draw_count must be between 1 and ${MAX_PHASE5_DRAW_COUNT}.`)
  );
  checks.push(
    input.run_config.time_horizon_years === input.deterministic_input_reference.time_horizon_years
      ? pass("prob_time_horizon_alignment", "Probabilistic time horizon aligns to deterministic control")
      : fail("prob_time_horizon_alignment", "Probabilistic time horizon aligns to deterministic control", "Time horizon must not drift from deterministic input reference.")
  );
  checks.push(
    input.scenario_id === input.deterministic_input_reference.scenario_id
      ? pass("prob_scenario_alignment", "Scenario identity aligns to deterministic control")
      : fail("prob_scenario_alignment", "Scenario identity aligns to deterministic control", "Probabilistic input must reference the same deterministic scenario.")
  );
  checks.push(...validateProbabilisticDisclosureStatus(input.disclosure_status));
  checks.push(...validateProbabilisticDisclosureStatus(input.uncertainty_profile.disclosure_status));

  const forbiddenIssues = scanForbiddenFields(input).filter((issue) => issue.severity === "error");
  checks.push(
    forbiddenIssues.length === 0
      ? pass("prob_input_forbidden_scan", "Input forbidden-field scan passed")
      : fail("prob_input_forbidden_scan", "Input forbidden-field scan passed", `${forbiddenIssues.length} forbidden-field issue(s) detected.`)
  );

  const protectedFieldScanStatus = forbiddenIssues.length === 0 ? "pass" : "fail";
  const disclosureStatus = checks.some((check) => check.check_id.startsWith("prob_disclosure") && check.status === "fail") ? "fail" : "pass";
  const runtimeBoundaryStatus = checks.some((check) => check.check_id === "prob_no_production_boundary" && check.status === "fail") ? "fail" : "pass";
  return validationFromChecks(checks, protectedFieldScanStatus, "pass", disclosureStatus, runtimeBoundaryStatus);
}

export function validateStageDistributionSummary(stage: StageDistributionSummary): ValidationCheck[] {
  const checks: ValidationCheck[] = [];

  checks.push(
    PROBABILISTIC_STAGE_ORDER.includes(stage.stage_id)
      ? pass(`prob_stage_${stage.stage_id}_allowed`, `${stage.stage_id} is an allowed stage`)
      : fail(`prob_stage_${stage.stage_id}_allowed`, `${stage.stage_id} is an allowed stage`, "Unexpected probabilistic stage id.")
  );
  checks.push(
    [stage.p05, stage.p50, stage.p95, stage.interval_width].every(isFiniteNumber)
      ? pass(`prob_stage_${stage.stage_id}_${stage.year}_finite`, `${stage.stage_id} year ${stage.year} values are finite`)
      : fail(`prob_stage_${stage.stage_id}_${stage.year}_finite`, `${stage.stage_id} year ${stage.year} values are finite`, "Stage distribution contains non-finite numeric values.")
  );
  checks.push(
    stage.p05 <= stage.p50 && stage.p50 <= stage.p95 && stage.ordered === true
      ? pass(`prob_stage_${stage.stage_id}_${stage.year}_ordered`, `${stage.stage_id} year ${stage.year} interval is ordered`)
      : fail(`prob_stage_${stage.stage_id}_${stage.year}_ordered`, `${stage.stage_id} year ${stage.year} interval is ordered`, "Expected p05 <= p50 <= p95.")
  );

  const lowerBound = stage.lower_bound ?? stage.min_observed ?? stage.p05;
  const upperBound = stage.upper_bound ?? stage.max_observed ?? stage.p95;
  const observedMin = stage.min_observed ?? stage.p05;
  const observedMax = stage.max_observed ?? stage.p95;
  checks.push(
    stage.bounded === true && observedMin >= Math.min(lowerBound, upperBound) - 1e-9 && observedMax <= Math.max(lowerBound, upperBound) + 1e-9
      ? pass(`prob_stage_${stage.stage_id}_${stage.year}_bounded`, `${stage.stage_id} year ${stage.year} values stay within declared bounds`)
      : fail(`prob_stage_${stage.stage_id}_${stage.year}_bounded`, `${stage.stage_id} year ${stage.year} values stay within declared bounds`, "Stage summary exceeded declared synthetic bounds.")
  );

  checks.push(
    stage.synthetic_demo_only === true && stage.disclosure_level === "reviewer_safe"
      ? pass(`prob_stage_${stage.stage_id}_${stage.year}_disclosure`, `${stage.stage_id} year ${stage.year} disclosure is reviewer-safe`)
      : fail(`prob_stage_${stage.stage_id}_${stage.year}_disclosure`, `${stage.stage_id} year ${stage.year} disclosure is reviewer-safe`, "Stage summary must remain reviewer-safe and synthetic-demo only.")
  );

  return checks;
}

export function validateStageSeparation(stages: StageDistributionSummary[]): ValidationCheck[] {
  const checks: ValidationCheck[] = [];
  const years = Array.from(new Set(stages.map((stage) => stage.year))).sort((a, b) => a - b);

  years.forEach((year) => {
    const yearStages = stages.filter((stage) => stage.year === year);
    const stageIds = yearStages.map((stage) => stage.stage_id);
    const uniqueStageIds = new Set(stageIds);
    const hasRequiredStages = PROBABILISTIC_STAGE_ORDER.every((stageId) => uniqueStageIds.has(stageId));
    const orderedPositions = yearStages
      .slice()
      .sort((a, b) => a.pathway_position - b.pathway_position)
      .map((stage) => stage.stage_id)
      .join("|");
    const expectedOrder = PROBABILISTIC_STAGE_ORDER.join("|");

    checks.push(
      hasRequiredStages && uniqueStageIds.size === PROBABILISTIC_STAGE_ORDER.length
        ? pass(`prob_stage_separation_year_${year}`, `Year ${year} preserves separated DeltaC/q/A/rho/retained/ROI objects`)
        : fail(`prob_stage_separation_year_${year}`, `Year ${year} preserves separated DeltaC/q/A/rho/retained/ROI objects`, "Missing or duplicated stage object.")
    );
    checks.push(
      orderedPositions === expectedOrder
        ? pass(`prob_stage_order_year_${year}`, `Year ${year} preserves pathway ordering`)
        : fail(`prob_stage_order_year_${year}`, `Year ${year} preserves pathway ordering`, "Expected DeltaC_t → q_t → A_t → rho_t → retained economics → ROI.")
    );
  });

  return checks;
}

export function validateProbabilisticEngineOutput(output: ProbabilisticEngineOutput): ProbabilisticValidationStatus {
  const checks: ValidationCheck[] = [];

  checks.push(
    output.runtime_metadata.calculation_mode === "local_synthetic_probabilistic"
      ? pass("prob_output_mode", "Output calculation mode is local synthetic probabilistic")
      : fail("prob_output_mode", "Output calculation mode is local synthetic probabilistic", "Unexpected output calculation mode.")
  );
  checks.push(
    (output.runtime_metadata.scaffold_only === true && output.runtime_metadata.full_monte_carlo_runtime === false) ||
      (output.runtime_metadata.scaffold_only === false && output.runtime_metadata.full_monte_carlo_runtime === true)
      ? pass("prob_output_runtime_scope", "Output runtime scope is internally consistent")
      : fail("prob_output_runtime_scope", "Output runtime scope is internally consistent", "Output must be either Phase 5B scaffold-only or Phase 5C seeded synthetic runtime, not both.")
  );
  checks.push(
    output.distribution_summary.q_a_rho_separation_preserved === true && output.distribution_summary.deterministic_values_not_overwritten === true
      ? pass("prob_output_control_boundary", "Deterministic control boundary preserved")
      : fail("prob_output_control_boundary", "Deterministic control boundary preserved", "Probabilistic scaffold must not overwrite deterministic outputs.")
  );
  checks.push(...validateProbabilisticDisclosureStatus(output.disclosure_status));
  output.distribution_summary.annual_stage_summaries.forEach((stage) => checks.push(...validateStageDistributionSummary(stage)));
  checks.push(...validateStageSeparation(output.distribution_summary.annual_stage_summaries));

  const forbiddenIssues = scanForbiddenFields(output).filter((issue) => issue.severity === "error");
  checks.push(
    forbiddenIssues.length === 0
      ? pass("prob_output_forbidden_scan", "Output forbidden-field scan passed")
      : fail("prob_output_forbidden_scan", "Output forbidden-field scan passed", `${forbiddenIssues.length} forbidden-field issue(s) detected.`)
  );

  const protectedFieldScanStatus = forbiddenIssues.length === 0 ? "pass" : "fail";
  const stageSeparationStatus = checks.some((check) => check.check_id.startsWith("prob_stage_separation") && check.status === "fail") ? "fail" : "pass";
  const disclosureStatus = checks.some((check) => check.check_id.startsWith("prob_disclosure") && check.status === "fail") ? "fail" : "pass";
  const runtimeBoundaryStatus = checks.some((check) => check.check_id === "prob_output_runtime_scope" && check.status === "fail") ? "fail" : "pass";

  if (output.validation_status.overall_status === "fail") {
    checks.push(warning("prob_output_self_validation_warning", "Output was returned with fail-closed validation status", "This may be expected for an invalid scaffold input."));
  }

  return validationFromChecks(checks, protectedFieldScanStatus, stageSeparationStatus, disclosureStatus, runtimeBoundaryStatus);
}
