export const REQUIRED_TOP_LEVEL_SECTIONS = [
  "demo_metadata",
  "disclosure_guardrails",
  "validation_maturity",
  "scenarios",
  "pathway_stages",
  "retained_economics",
  "uncertainty_summaries",
  "sensitivity_summaries",
  "assumption_traces",
  "influence_map_safe",
  "deferred_items",
  "reviewer_packet"
] as const;

export const ALLOWED_VIEW_MODES = ["operator", "technical_reviewer"] as const;

export const REQUIRED_DISCLOSURE_LEVEL = "reviewer_safe" as const;

export const REQUIRED_SYNTHETIC_STATUS = "synthetic_demo_only" as const;

export const REQUIRED_CURRENT_MATURITY = "synthetic_probabilistic_scaffold_reviewer_safe_demo_only" as const;

export const FUTURE_ONLY_MATURITY_LABELS = ["pilot_calibrated", "production_ready"] as const;
