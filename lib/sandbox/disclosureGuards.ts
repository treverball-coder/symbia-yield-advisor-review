import type { DisclosureStatus } from "./schemaTypes";

export const REQUIRED_DISCLOSURE_STATUS: DisclosureStatus = {
  synthetic_sandbox: true,
  reviewer_safe: true,
  local_calculation_only: true,
  live_customer_data_allowed: false,
  production_api_allowed: false,
  pilot_calibrated: false,
  production_recommendation: false,
  protected_mechanics_excluded: true,
  phase5_production_architecture_deferred: true
};

export const REQUIRED_DISCLOSURE_LABELS = [
  "Synthetic sandbox",
  "Reviewer-safe",
  "Local calculation only",
  "No live customer data",
  "No production API",
  "Not pilot-calibrated",
  "Not a production recommendation",
  "Protected mechanics excluded",
  "Probabilistic overlay only",
  "Production architecture deferred",
  "Phase 5 production architecture deferred"
] as const;

export function validateDisclosureStatus(value: Partial<DisclosureStatus>) {
  return Object.entries(REQUIRED_DISCLOSURE_STATUS).map(([key, expected]) => {
    const actual = value[key as keyof DisclosureStatus];
    return {
      key,
      expected,
      actual,
      pass: actual === expected
    };
  });
}
