import {
  EPSILON,
  MAX_SCENARIOS,
  PARITY_TOLERANCE,
  type AnnualOutput,
  type DeterministicEngineInput,
  type ValidationCheck,
  type ValidationSeverity,
  type ValidationStatus
} from "./schemaTypes";

function isFiniteNumber(value: number): boolean {
  return Number.isFinite(value) && !Number.isNaN(value);
}

function statusFromChecks(checks: ValidationCheck[]): ValidationSeverity {
  if (checks.some((check) => check.status === "fail")) return "fail";
  if (checks.some((check) => check.status === "warning")) return "warning";
  return "pass";
}

function result(checks: ValidationCheck[]): ValidationStatus {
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
    warnings
  };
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

function inRange(value: number, min: number, max: number): boolean {
  return isFiniteNumber(value) && value >= min && value <= max;
}

export function validateScenarioCount(selectedScenarioIds: string[]): ValidationStatus {
  const checks: ValidationCheck[] = [];
  checks.push(
    selectedScenarioIds.length <= MAX_SCENARIOS
      ? pass("scenario_count", "Selected scenario count ≤ 6")
      : fail("scenario_count", "Selected scenario count ≤ 6", `Selected ${selectedScenarioIds.length}; max is ${MAX_SCENARIOS}.`)
  );
  return result(checks);
}

export function validateEngineInput(input: DeterministicEngineInput): ValidationStatus {
  const checks: ValidationCheck[] = [];
  const tierShareTotal = input.tiers.reduce((total, tier) => total + tier.share, 0);

  checks.push(
    input.population_n > 0 && isFiniteNumber(input.population_n)
      ? pass("population_positive", "Population N is positive")
      : fail("population_positive", "Population N is positive", "population_n must be a positive finite number.")
  );

  checks.push(
    Math.abs(tierShareTotal - 1) < PARITY_TOLERANCE
      ? pass("tier_shares_sum_to_one", "Tier shares sum to 1.0")
      : fail("tier_shares_sum_to_one", "Tier shares sum to 1.0", `Tier shares sum to ${tierShareTotal}.`)
  );

  input.tiers.forEach((tier) => {
    checks.push(
      inRange(tier.share, 0, 1)
        ? pass(`tier_${tier.tier}_share`, `${tier.tier} tier share in [0,1]`)
        : fail(`tier_${tier.tier}_share`, `${tier.tier} tier share in [0,1]`, "Tier share must be bounded.")
    );
    checks.push(
      tier.pmpm_base >= 0 && isFiniteNumber(tier.pmpm_base)
        ? pass(`tier_${tier.tier}_pmpm_base`, `${tier.tier} PMPM base nonnegative`)
        : fail(`tier_${tier.tier}_pmpm_base`, `${tier.tier} PMPM base nonnegative`, "PMPM base must be nonnegative.")
    );
    checks.push(
      inRange(tier.pcf, 0, 1)
        ? pass(`tier_${tier.tier}_pcf`, `${tier.tier} PCF in [0,1]`)
        : fail(`tier_${tier.tier}_pcf`, `${tier.tier} PCF in [0,1]`, "PCF must be bounded.")
    );
    checks.push(
      tier.elasticity >= 0 && isFiniteNumber(tier.elasticity)
        ? pass(`tier_${tier.tier}_elasticity`, `${tier.tier} elasticity nonnegative`)
        : fail(`tier_${tier.tier}_elasticity`, `${tier.tier} elasticity nonnegative`, "Elasticity must be nonnegative.")
    );
  });

  checks.push(
    inRange(input.uplift, 0, 1)
      ? pass("uplift_valid", "Uplift in [0,1]")
      : fail("uplift_valid", "Uplift in [0,1]", "uplift must remain a bounded synthetic assumption.")
  );

  (["Low", "Rising", "High"] as const).forEach((tier) => {
    checks.push(
      inRange(input.coverage[tier], 0, 1)
        ? pass(`coverage_${tier}`, `${tier} coverage in [0,1]`)
        : fail(`coverage_${tier}`, `${tier} coverage in [0,1]`, "Coverage must be bounded.")
    );
  });

  checks.push(
    inRange(input.q_t_scalar, 0, 1)
      ? pass("q_t_scalar_valid", "q_t scalar in [0,1]")
      : fail("q_t_scalar_valid", "q_t scalar in [0,1]", "q_t scalar must be bounded.")
  );
  checks.push(
    inRange(input.A_t_scalar, 0, 1)
      ? pass("A_t_scalar_valid", "A_t scalar in [0,1]")
      : fail("A_t_scalar_valid", "A_t scalar in [0,1]", "A_t scalar must be bounded.")
  );
  checks.push(
    inRange(input.rho_t_scalar, 0, 1)
      ? pass("rho_t_scalar_valid", "rho_t scalar in [0,1]")
      : fail("rho_t_scalar_valid", "rho_t scalar in [0,1]", "rho_t scalar must be bounded.")
  );

  checks.push(
    input.program_cost_pmpy >= 0 && isFiniteNumber(input.program_cost_pmpy)
      ? pass("program_cost_valid", "Program cost PMPY nonnegative")
      : fail("program_cost_valid", "Program cost PMPY nonnegative", "program_cost_pmpy must be nonnegative.")
  );

  checks.push(
    inRange(input.discount_rate, 0, 1)
      ? pass("discount_rate_valid", "Discount rate in [0,1]")
      : warning("discount_rate_valid", "Discount rate in [0,1]", "Discount rate is outside recommended reviewer-safe bounds.")
  );

  checks.push(
    input.years.length > 0 && input.years.length === input.uplift_multipliers.length && input.years.length === input.time_horizon_years
      ? pass("time_vectors_aligned", "Years, uplift multipliers, and horizon aligned")
      : fail("time_vectors_aligned", "Years, uplift multipliers, and horizon aligned", "Time vectors must have matching lengths.")
  );

  return result(checks);
}

function maxAbsDiff(actual: number, expected: number): number {
  if (!isFiniteNumber(actual) || !isFiniteNumber(expected)) return Number.POSITIVE_INFINITY;
  return Math.abs(actual - expected);
}

export function validateEngineOutput(
  input: DeterministicEngineInput,
  annualOutputs: AnnualOutput[]
): ValidationStatus {
  const checks: ValidationCheck[] = [];

  checks.push(
    annualOutputs.length === input.years.length
      ? pass("output_length", "Output length matches years")
      : fail("output_length", "Output length matches years", "Annual output rows must match the input time horizon.")
  );

  const allValues = annualOutputs.flatMap((row) => [
    row.DeltaC_t,
    row.q_t,
    row.A_t,
    row.rho_t,
    row.annual_program_cost,
    row.annual_roi,
    row.cumulative_rho_t,
    row.cumulative_program_cost,
    row.cumulative_roi,
    row.discounted_rho_t,
    row.discounted_program_cost,
    row.discounted_cumulative_rho_t,
    row.discounted_cumulative_program_cost,
    row.discounted_cumulative_roi
  ]);

  checks.push(
    allValues.every(isFiniteNumber)
      ? pass("finite_outputs", "All numeric outputs are finite")
      : fail("finite_outputs", "All numeric outputs are finite", "Output contains NaN or Infinity.")
  );

  checks.push(
    annualOutputs.every((row) => row.DeltaC_t >= -EPSILON && row.q_t >= -EPSILON && row.A_t >= -EPSILON && row.rho_t >= -EPSILON && row.annual_program_cost >= -EPSILON)
      ? pass("nonnegative_values", "DeltaC_t, q_t, A_t, rho_t, and program cost are nonnegative")
      : fail("nonnegative_values", "DeltaC_t, q_t, A_t, rho_t, and program cost are nonnegative", "A required economic pathway value is negative.")
  );

  const qDiffs = annualOutputs.map((row) => maxAbsDiff(row.q_t, row.DeltaC_t * input.q_t_scalar));
  const aDiffs = annualOutputs.map((row) => maxAbsDiff(row.A_t, row.q_t * input.A_t_scalar));
  const rhoDiffs = annualOutputs.map((row) => maxAbsDiff(row.rho_t, row.A_t * input.rho_t_scalar));
  const roiDiffs = annualOutputs.map((row) => {
    const expected = row.annual_program_cost === 0 ? 0 : row.rho_t / row.annual_program_cost;
    return maxAbsDiff(row.annual_roi, expected);
  });

  const qMax = Math.max(...qDiffs, 0);
  const aMax = Math.max(...aDiffs, 0);
  const rhoMax = Math.max(...rhoDiffs, 0);
  const roiMax = Math.max(...roiDiffs, 0);

  checks.push(
    qMax < PARITY_TOLERANCE
      ? { ...pass("q_t_chain", "q_t = DeltaC_t × q_t_scalar"), max_abs_diff: qMax }
      : { ...fail("q_t_chain", "q_t = DeltaC_t × q_t_scalar", "q_t chain invariant failed."), max_abs_diff: qMax }
  );
  checks.push(
    aMax < PARITY_TOLERANCE
      ? { ...pass("A_t_chain", "A_t = q_t × A_t_scalar"), max_abs_diff: aMax }
      : { ...fail("A_t_chain", "A_t = q_t × A_t_scalar", "A_t chain invariant failed."), max_abs_diff: aMax }
  );
  checks.push(
    rhoMax < PARITY_TOLERANCE
      ? { ...pass("rho_t_chain", "rho_t = A_t × rho_t_scalar"), max_abs_diff: rhoMax }
      : { ...fail("rho_t_chain", "rho_t = A_t × rho_t_scalar", "rho_t chain invariant failed."), max_abs_diff: rhoMax }
  );
  checks.push(
    roiMax < PARITY_TOLERANCE
      ? { ...pass("annual_roi_chain", "Annual ROI chain preserved"), max_abs_diff: roiMax }
      : { ...fail("annual_roi_chain", "Annual ROI chain preserved", "Annual ROI chain invariant failed."), max_abs_diff: roiMax }
  );

  const denominatorValid = annualOutputs.every((row) => {
    if (row.annual_program_cost > EPSILON) return true;
    return Math.abs(row.annual_program_cost) <= EPSILON && Math.abs(row.rho_t) <= EPSILON && row.annual_roi === 0;
  });

  checks.push(
    denominatorValid
      ? pass("roi_denominator_valid", "ROI denominator validity preserved")
      : fail("roi_denominator_valid", "ROI denominator validity preserved", "Zero or invalid cost denominator with nonzero retained economics.")
  );

  return result(checks);
}
