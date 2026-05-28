import { scanForbiddenFields } from "../validation/scanForbiddenFields";
import type { ValidationCheck, ValidationSeverity } from "./schemaTypes";
import type {
  EconomicIntervalSummary,
  ProbabilisticEconomicSummaryOutput,
  ProbabilisticEconomicValidationStatus
} from "./probabilisticTypes";

function finite(value: number): boolean {
  return Number.isFinite(value) && !Number.isNaN(value);
}

function pass(check_id: string, label: string, message?: string): ValidationCheck {
  return { check_id, label, status: "pass", message };
}

function fail(check_id: string, label: string, message: string): ValidationCheck {
  return { check_id, label, status: "fail", message };
}

function statusFromChecks(checks: ValidationCheck[]): ValidationSeverity {
  if (checks.some((check) => check.status === "fail")) return "fail";
  if (checks.some((check) => check.status === "warning")) return "warning";
  return "pass";
}

function validationFromChecks(checks: ValidationCheck[]): ProbabilisticEconomicValidationStatus {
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
    retained_economics_status: checks.some((check) => check.check_id.startsWith("phase5e_retained") && check.status === "fail") ? "fail" : "pass",
    roi_status: checks.some((check) => check.check_id.startsWith("phase5e_roi") && check.status === "fail") ? "fail" : "pass",
    threshold_probability_status: checks.some((check) => check.check_id.startsWith("phase5e_threshold") && check.status === "fail") ? "fail" : "pass",
    deterministic_separation_status: checks.some((check) => check.check_id.startsWith("phase5e_deterministic") && check.status === "fail") ? "fail" : "pass",
    rho_downstream_status: checks.some((check) => check.check_id.startsWith("phase5e_rho") && check.status === "fail") ? "fail" : "pass",
    protected_field_scan_status: checks.some((check) => check.check_id === "phase5e_forbidden_field_scan" && check.status === "fail") ? "fail" : "pass"
  };
}

function validateInterval(prefix: string, interval: EconomicIntervalSummary): ValidationCheck[] {
  return [
    [interval.p05, interval.p50, interval.p95, interval.interval_width, interval.deterministic_control_value].every(finite)
      ? pass(`${prefix}_finite`, `${prefix} finite`)
      : fail(`${prefix}_finite`, `${prefix} finite`, "Economic interval contains non-finite values."),
    interval.p05 <= interval.p50 && interval.p50 <= interval.p95 && interval.ordered === true
      ? pass(`${prefix}_ordered`, `${prefix} ordered`)
      : fail(`${prefix}_ordered`, `${prefix} ordered`, "Expected p05 <= p50 <= p95."),
    interval.synthetic_demo_only === true && interval.disclosure_level === "reviewer_safe"
      ? pass(`${prefix}_reviewer_safe`, `${prefix} reviewer-safe synthetic labeling`)
      : fail(`${prefix}_reviewer_safe`, `${prefix} reviewer-safe synthetic labeling`, "Economic interval must remain reviewer-safe and synthetic-only.")
  ];
}

export function validateProbabilisticEconomicSummary(summary: ProbabilisticEconomicSummaryOutput): ProbabilisticEconomicValidationStatus {
  const checks: ValidationCheck[] = [];

  checks.push(
    summary.economic_summary_status === "phase5e_downstream_of_rho_t"
      ? pass("phase5e_summary_status", "Economic summary marked Phase 5E downstream of rho_t")
      : fail("phase5e_summary_status", "Economic summary marked Phase 5E downstream of rho_t", "Unexpected economic summary status.")
  );
  checks.push(
    summary.annual_summaries.length > 0
      ? pass("phase5e_retained_annual_presence", "Annual retained economics summaries exist")
      : fail("phase5e_retained_annual_presence", "Annual retained economics summaries exist", "No annual economic summaries were returned.")
  );

  summary.annual_summaries.forEach((annual) => {
    checks.push(
      annual.rho_t_source_stage_present === true
        ? pass(`phase5e_rho_source_year_${annual.year}`, `Year ${annual.year} rho_t source stage present`)
        : fail(`phase5e_rho_source_year_${annual.year}`, `Year ${annual.year} rho_t source stage present`, "Retained economics must derive downstream of rho_t.")
    );
    checks.push(...validateInterval(`phase5e_retained_annual_year_${annual.year}`, annual.annual_retained_economics));
    checks.push(...validateInterval(`phase5e_retained_cumulative_year_${annual.year}`, annual.cumulative_retained_economics));
    checks.push(...validateInterval(`phase5e_roi_annual_year_${annual.year}`, annual.annual_roi));
    checks.push(...validateInterval(`phase5e_roi_cumulative_year_${annual.year}`, annual.cumulative_roi));
  });

  checks.push(
    summary.threshold_probabilities.probability_of_positive_retained_economics >= 0 &&
      summary.threshold_probabilities.probability_of_positive_retained_economics <= 1 &&
      summary.threshold_probabilities.probability_of_clearing_program_cost_threshold >= 0 &&
      summary.threshold_probabilities.probability_of_clearing_program_cost_threshold <= 1
      ? pass("phase5e_threshold_probabilities_bounded", "Threshold probabilities are bounded 0 to 1")
      : fail("phase5e_threshold_probabilities_bounded", "Threshold probabilities are bounded 0 to 1", "Threshold probabilities must remain bounded.")
  );
  checks.push(
    summary.threshold_probabilities.synthetic_probability_only === true &&
      summary.threshold_probabilities.calculation_basis === "interval_heuristic_from_phase5d_stage_summaries"
      ? pass("phase5e_threshold_synthetic_label", "Threshold probabilities are synthetic-only interval heuristics")
      : fail("phase5e_threshold_synthetic_label", "Threshold probabilities are synthetic-only interval heuristics", "Threshold probabilities need reviewer-safe synthetic labeling.")
  );
  checks.push(
    summary.deterministic_values_not_overwritten === true
      ? pass("phase5e_deterministic_values_not_overwritten", "Deterministic values remain separate")
      : fail("phase5e_deterministic_values_not_overwritten", "Deterministic values remain separate", "Economic summaries must not overwrite deterministic controls.")
  );
  checks.push(
    summary.rho_t_upstream_of_economics === true && summary.economics_do_not_back_propagate === true
      ? pass("phase5e_rho_downstream_boundary", "Retained economics and ROI remain downstream of rho_t")
      : fail("phase5e_rho_downstream_boundary", "Retained economics and ROI remain downstream of rho_t", "Economic summaries must not feed backward into q_t, A_t, or rho_t.")
  );

  const forbiddenIssues = scanForbiddenFields(summary).filter((issue) => issue.severity === "error");
  checks.push(
    forbiddenIssues.length === 0
      ? pass("phase5e_forbidden_field_scan", "Economic summary forbidden-field scan passed")
      : fail("phase5e_forbidden_field_scan", "Economic summary forbidden-field scan passed", `${forbiddenIssues.length} forbidden-field issue(s) detected.`)
  );

  return validationFromChecks(checks);
}
