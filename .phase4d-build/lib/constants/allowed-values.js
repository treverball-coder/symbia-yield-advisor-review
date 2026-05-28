"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FUTURE_ONLY_MATURITY_LABELS = exports.REQUIRED_CURRENT_MATURITY = exports.REQUIRED_SYNTHETIC_STATUS = exports.REQUIRED_DISCLOSURE_LEVEL = exports.ALLOWED_VIEW_MODES = exports.REQUIRED_TOP_LEVEL_SECTIONS = void 0;
exports.REQUIRED_TOP_LEVEL_SECTIONS = [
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
];
exports.ALLOWED_VIEW_MODES = ["operator", "technical_reviewer"];
exports.REQUIRED_DISCLOSURE_LEVEL = "reviewer_safe";
exports.REQUIRED_SYNTHETIC_STATUS = "synthetic_demo_only";
exports.REQUIRED_CURRENT_MATURITY = "synthetic_probabilistic_scaffold_reviewer_safe_demo_only";
exports.FUTURE_ONLY_MATURITY_LABELS = ["pilot_calibrated", "production_ready"];
