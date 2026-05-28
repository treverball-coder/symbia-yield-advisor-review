import { scanForbiddenFields } from "../validation/scanForbiddenFields";
import type { ValidationCheck, ValidationSeverity } from "./schemaTypes";
import {
  type CorePropagationStageId,
  type StageDistributionSummary,
  type StagePropagationOutput,
  type StagePropagationValidationStatus
} from "./probabilisticTypes";

const CORE_STAGE_ORDER: CorePropagationStageId[] = ["DeltaC_t", "q_t", "A_t", "rho_t"];

function isFiniteNumber(value: number): boolean {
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

function validationFromChecks(checks: ValidationCheck[]): StagePropagationValidationStatus {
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
    core_stage_presence_status: checks.some((check) => check.check_id.startsWith("phase5d_core_stage_presence") && check.status === "fail") ? "fail" : "pass",
    core_stage_order_status: checks.some((check) => check.check_id.startsWith("phase5d_core_stage_order") && check.status === "fail") ? "fail" : "pass",
    core_stage_separation_status: checks.some((check) => check.check_id.startsWith("phase5d_core_stage_separation") && check.status === "fail") ? "fail" : "pass",
    layer_contamination_status: checks.some((check) => check.check_id.startsWith("phase5d_layer_contamination") && check.status === "fail") ? "fail" : "pass",
    finite_interval_status: checks.some((check) => check.check_id.startsWith("phase5d_stage_interval") && check.status === "fail") ? "fail" : "pass",
    protected_field_scan_status: checks.some((check) => check.check_id === "phase5d_forbidden_field_scan" && check.status === "fail") ? "fail" : "pass"
  };
}

function stageText(stage: StageDistributionSummary): string {
  return JSON.stringify(stage).toLowerCase();
}

function validateLayerContamination(stage: StageDistributionSummary): ValidationCheck[] {
  const text = stageText(stage);
  const checks: ValidationCheck[] = [];

  if (stage.stage_id === "q_t") {
    checks.push(
      !text.includes("attribution") && !text.includes("contract") && !text.includes("realization") && !text.includes("rho_t")
        ? pass("phase5d_layer_contamination_q_t", "q_t stage excludes attribution and realization language")
        : fail("phase5d_layer_contamination_q_t", "q_t stage excludes attribution and realization language", "q_t must remain action/emergence only.")
    );
  }

  if (stage.stage_id === "A_t") {
    checks.push(
      !text.includes("contract") && !text.includes("realization") && !text.includes("rho_t")
        ? pass("phase5d_layer_contamination_A_t", "A_t stage excludes realization language")
        : fail("phase5d_layer_contamination_A_t", "A_t stage excludes realization language", "A_t must remain attribution-visible only, before rho_t.")
    );
  }

  if (stage.stage_id === "rho_t") {
    checks.push(
      !text.includes("action emergence") && !text.includes("q_t")
        ? pass("phase5d_layer_contamination_rho_t", "rho_t stage excludes upstream action-emergence internals")
        : fail("phase5d_layer_contamination_rho_t", "rho_t stage excludes upstream action-emergence internals", "rho_t must remain realization/contract layer only.")
    );
  }

  return checks;
}

function validateCoreStage(stage: StageDistributionSummary): ValidationCheck[] {
  const checks: ValidationCheck[] = [];

  checks.push(
    [stage.p05, stage.p50, stage.p95, stage.interval_width, stage.deterministic_control_value ?? 0].every(isFiniteNumber)
      ? pass(`phase5d_stage_interval_${stage.stage_id}_${stage.year}_finite`, `${stage.stage_id} year ${stage.year} finite interval`)
      : fail(`phase5d_stage_interval_${stage.stage_id}_${stage.year}_finite`, `${stage.stage_id} year ${stage.year} finite interval`, "Core stage interval contains non-finite values.")
  );
  checks.push(
    stage.p05 <= stage.p50 && stage.p50 <= stage.p95 && stage.ordered === true
      ? pass(`phase5d_stage_interval_${stage.stage_id}_${stage.year}_ordered`, `${stage.stage_id} year ${stage.year} ordered interval`)
      : fail(`phase5d_stage_interval_${stage.stage_id}_${stage.year}_ordered`, `${stage.stage_id} year ${stage.year} ordered interval`, "Expected p05 <= p50 <= p95.")
  );
  checks.push(
    stage.p05 >= -1e-9 && stage.min_observed !== undefined && stage.min_observed >= -1e-9
      ? pass(`phase5d_stage_interval_${stage.stage_id}_${stage.year}_nonnegative`, `${stage.stage_id} year ${stage.year} nonnegative economics`)
      : fail(`phase5d_stage_interval_${stage.stage_id}_${stage.year}_nonnegative`, `${stage.stage_id} year ${stage.year} nonnegative economics`, "Core stage economics must remain nonnegative in the synthetic runtime.")
  );
  checks.push(
    stage.propagation_status === "phase5d_seeded_synthetic_stage_propagated" && stage.propagation_scope === "DeltaC_q_A_rho"
      ? pass(`phase5d_stage_interval_${stage.stage_id}_${stage.year}_propagated`, `${stage.stage_id} year ${stage.year} marked propagated`)
      : fail(`phase5d_stage_interval_${stage.stage_id}_${stage.year}_propagated`, `${stage.stage_id} year ${stage.year} marked propagated`, "Core stage must be marked as Phase 5D propagated.")
  );

  checks.push(...validateLayerContamination(stage));

  return checks;
}

export function validateStagePropagationOutput(output: StagePropagationOutput): StagePropagationValidationStatus {
  const checks: ValidationCheck[] = [];

  checks.push(
    output.propagation_status === "phase5d_seeded_synthetic_stage_propagated" && output.propagation_scope === "DeltaC_q_A_rho"
      ? pass("phase5d_propagation_status", "Stage propagation status is Phase 5D bounded synthetic propagation")
      : fail("phase5d_propagation_status", "Stage propagation status is Phase 5D bounded synthetic propagation", "Unexpected propagation status or scope.")
  );
  checks.push(
    output.retained_roi_interpretation_status === "preliminary_schema_compatibility_only"
      ? pass("phase5d_retained_roi_deferred", "Retained economics and ROI remain preliminary schema-compatibility outputs")
      : fail("phase5d_retained_roi_deferred", "Retained economics and ROI remain preliminary schema-compatibility outputs", "Final retained/ROI interpretation must remain deferred to Phase 5E.")
  );

  const years = Array.from(new Set(output.stage_summaries.map((stage) => stage.year))).sort((a, b) => a - b);

  years.forEach((year) => {
    const yearCoreStages = output.stage_summaries
      .filter((stage) => stage.year === year && CORE_STAGE_ORDER.includes(stage.stage_id as CorePropagationStageId))
      .sort((a, b) => a.pathway_position - b.pathway_position);
    const ids = yearCoreStages.map((stage) => stage.stage_id);
    const uniqueIds = new Set(ids);
    const expectedOrder = CORE_STAGE_ORDER.join("|");
    const actualOrder = ids.join("|");

    checks.push(
      CORE_STAGE_ORDER.every((stageId) => uniqueIds.has(stageId))
        ? pass(`phase5d_core_stage_presence_year_${year}`, `Year ${year} includes DeltaC_t, q_t, A_t, and rho_t`)
        : fail(`phase5d_core_stage_presence_year_${year}`, `Year ${year} includes DeltaC_t, q_t, A_t, and rho_t`, "Missing one or more core propagated stages.")
    );
    checks.push(
      uniqueIds.size === CORE_STAGE_ORDER.length && ids.length === CORE_STAGE_ORDER.length
        ? pass(`phase5d_core_stage_separation_year_${year}`, `Year ${year} keeps core stages separate`)
        : fail(`phase5d_core_stage_separation_year_${year}`, `Year ${year} keeps core stages separate`, "Core stages must not be collapsed or duplicated.")
    );
    checks.push(
      actualOrder === expectedOrder
        ? pass(`phase5d_core_stage_order_year_${year}`, `Year ${year} preserves DeltaC_t → q_t → A_t → rho_t ordering`)
        : fail(`phase5d_core_stage_order_year_${year}`, `Year ${year} preserves DeltaC_t → q_t → A_t → rho_t ordering`, `Expected ${expectedOrder}; found ${actualOrder}.`)
    );

    yearCoreStages.forEach((stage) => checks.push(...validateCoreStage(stage)));
  });

  const forbiddenIssues = scanForbiddenFields(output).filter((issue) => issue.severity === "error");
  checks.push(
    forbiddenIssues.length === 0
      ? pass("phase5d_forbidden_field_scan", "Stage propagation forbidden-field scan passed")
      : fail("phase5d_forbidden_field_scan", "Stage propagation forbidden-field scan passed", `${forbiddenIssues.length} forbidden-field issue(s) detected.`)
  );

  if (output.stage_summaries.some((stage) => stage.stage_id === "retained_economics" || stage.stage_id === "ROI")) {
    checks.push(pass("phase5d_retained_roi_schema_compatibility", "Retained economics and ROI summaries are preliminary schema-compatibility outputs"));
  }

  return validationFromChecks(checks);
}
