"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ALLOWED_PROBABILISTIC_DRIVER_CATEGORIES = void 0;
exports.validateProbabilisticSummary = validateProbabilisticSummary;
exports.validateProbabilisticSummaryFile = validateProbabilisticSummaryFile;
exports.getReviewerSafeProbabilisticSummary = getReviewerSafeProbabilisticSummary;
exports.buildProbabilisticAdapterOutput = buildProbabilisticAdapterOutput;
const scanForbiddenFields_1 = require("../validation/scanForbiddenFields");
const outputFormatters_1 = require("./outputFormatters");
exports.ALLOWED_PROBABILISTIC_DRIVER_CATEGORIES = [
    "preventable_opportunity",
    "action_emergence",
    "attribution_visibility",
    "contract_realization",
    "program_cost",
    "deployment_coverage",
    "time_horizon"
];
const PROTECTED_KEY_SUBSTRINGS = [
    "prior",
    "posterior",
    "lineage",
    "compression",
    "traceability",
    "source_",
    "runtime_id",
    "weight",
    "payload"
];
const PROHIBITED_LANGUAGE = [
    /recommended investment/i,
    /best investment/i,
    /guaranteed/i,
    /pilot calibrated/i,
    /production recommendation/i,
    /live probabilistic runtime/i,
    /production controller/i
];
function statusFromChecks(checks) {
    if (checks.some((check) => check.status === "fail"))
        return "fail";
    if (checks.some((check) => check.status === "warning"))
        return "warning";
    return "pass";
}
function validationFromChecks(checks, protectedFieldScanStatus, scenarioAlignmentStatus) {
    return {
        overall_status: statusFromChecks(checks),
        checks,
        errors: checks.filter((check) => check.status === "fail").map((check) => `${check.check_id}: ${check.message ?? check.label}`),
        warnings: checks.filter((check) => check.status === "warning").map((check) => `${check.check_id}: ${check.message ?? check.label}`),
        protected_field_scan_status: protectedFieldScanStatus,
        scenario_alignment_status: scenarioAlignmentStatus
    };
}
function pass(check_id, label, message) {
    return { check_id, label, status: "pass", message };
}
function fail(check_id, label, message) {
    return { check_id, label, status: "fail", message };
}
function isPlainRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
function scanProtectedKeys(value, path = "root") {
    const checks = [];
    if (Array.isArray(value)) {
        value.forEach((item, index) => checks.push(...scanProtectedKeys(item, `${path}[${index}]`)));
        return checks;
    }
    if (isPlainRecord(value)) {
        Object.entries(value).forEach(([key, nested]) => {
            const lower = key.toLowerCase();
            const allowedDisclosureKey = lower === "production_recommendation" || lower === "protected_mechanics_excluded";
            if (!allowedDisclosureKey && PROTECTED_KEY_SUBSTRINGS.some((fragment) => lower.includes(fragment))) {
                checks.push(fail("protected_key_absent", "Protected key scan", `Protected key-like field detected at ${path}.${key}.`));
            }
            checks.push(...scanProtectedKeys(nested, `${path}.${key}`));
        });
    }
    return checks;
}
function scanProhibitedLanguage(value, path = "root") {
    const checks = [];
    if (Array.isArray(value)) {
        value.forEach((item, index) => checks.push(...scanProhibitedLanguage(item, `${path}[${index}]`)));
        return checks;
    }
    if (isPlainRecord(value)) {
        Object.entries(value).forEach(([key, nested]) => checks.push(...scanProhibitedLanguage(nested, `${path}.${key}`)));
        return checks;
    }
    if (typeof value === "string") {
        PROHIBITED_LANGUAGE.forEach((pattern) => {
            if (pattern.test(value)) {
                checks.push(fail("prohibited_language_absent", "No production or recommendation language", `Prohibited language detected at ${path}.`));
            }
        });
    }
    return checks;
}
function validateDisclosureFlags(summary) {
    const flags = summary.disclosure_flags;
    const checks = [];
    checks.push(flags.synthetic_sandbox === true ? pass("flag_synthetic_sandbox", "Synthetic sandbox flag true") : fail("flag_synthetic_sandbox", "Synthetic sandbox flag true", "Disclosure flag missing or unsafe."));
    checks.push(flags.reviewer_safe === true ? pass("flag_reviewer_safe", "Reviewer-safe flag true") : fail("flag_reviewer_safe", "Reviewer-safe flag true", "Disclosure flag missing or unsafe."));
    checks.push(flags.local_calculation_only === true ? pass("flag_local_only", "Local calculation flag true") : fail("flag_local_only", "Local calculation flag true", "Disclosure flag missing or unsafe."));
    checks.push(flags.live_customer_data_allowed === false ? pass("flag_no_customer_data", "Live customer data disallowed") : fail("flag_no_customer_data", "Live customer data disallowed", "Disclosure flag missing or unsafe."));
    checks.push(flags.production_api_allowed === false ? pass("flag_no_production_api", "Production API disallowed") : fail("flag_no_production_api", "Production API disallowed", "Disclosure flag missing or unsafe."));
    checks.push(flags.pilot_calibrated === false ? pass("flag_not_pilot_calibrated", "Pilot calibration false") : fail("flag_not_pilot_calibrated", "Pilot calibration false", "Disclosure flag missing or unsafe."));
    checks.push(flags.production_recommendation === false ? pass("flag_not_recommendation", "Production recommendation false") : fail("flag_not_recommendation", "Production recommendation false", "Disclosure flag missing or unsafe."));
    checks.push(flags.protected_mechanics_excluded === true ? pass("flag_protected_excluded", "Protected mechanics excluded") : fail("flag_protected_excluded", "Protected mechanics excluded", "Disclosure flag missing or unsafe."));
    checks.push(flags.synthetic_probabilistic_overlay_only === true ? pass("flag_overlay_only", "Synthetic probabilistic overlay only") : fail("flag_overlay_only", "Synthetic probabilistic overlay only", "Disclosure flag missing or unsafe."));
    checks.push(flags.live_probabilistic_runtime === false ? pass("flag_no_live_probabilistic_runtime", "Live probabilistic runtime false") : fail("flag_no_live_probabilistic_runtime", "Live probabilistic runtime false", "Disclosure flag missing or unsafe."));
    return checks;
}
function validateProbabilisticSummary(summary, allowedScenarioIds) {
    const checks = [];
    checks.push(allowedScenarioIds.includes(summary.scenario_id) ? pass("scenario_id_alignment", "Scenario ID aligns with the current sandbox state") : fail("scenario_id_alignment", "Scenario ID aligns with the current sandbox state", `Unknown scenario_id: ${summary.scenario_id}.`));
    checks.push(summary.disclosure_level === "reviewer_safe" ? pass("disclosure_level", "Disclosure level is reviewer_safe") : fail("disclosure_level", "Disclosure level is reviewer_safe", "Only reviewer-safe summaries may be adapted."));
    checks.push(summary.synthetic_demo_only === true ? pass("synthetic_demo_only", "Synthetic demo only") : fail("synthetic_demo_only", "Synthetic demo only", "Summary must be synthetic-demo only."));
    checks.push(summary.driver_categories.every((category) => exports.ALLOWED_PROBABILISTIC_DRIVER_CATEGORIES.includes(category)) ? pass("driver_categories_allowed", "Driver categories allowed") : fail("driver_categories_allowed", "Driver categories allowed", "One or more driver categories are not reviewer-safe."));
    checks.push(summary.influence_map_highlight_state.highlighted_node_ids.every((id) => id.startsWith("node_")) ? pass("safe_node_ids", "Influence node IDs are safe display IDs") : fail("safe_node_ids", "Influence node IDs are safe display IDs", "Unsafe influence node ID format."));
    checks.push(summary.influence_map_highlight_state.highlighted_edge_ids.every((id) => id.startsWith("edge_")) ? pass("safe_edge_ids", "Influence edge IDs are safe display IDs") : fail("safe_edge_ids", "Influence edge IDs are safe display IDs", "Unsafe influence edge ID format."));
    const forbiddenIssues = (0, scanForbiddenFields_1.scanForbiddenFields)(summary).filter((issue) => issue.severity === "error");
    checks.push(forbiddenIssues.length === 0 ? pass("forbidden_field_scan", "Forbidden-field scan passed") : fail("forbidden_field_scan", "Forbidden-field scan passed", `${forbiddenIssues.length} forbidden-field issue(s) detected.`));
    const protectedChecks = scanProtectedKeys(summary);
    const languageChecks = scanProhibitedLanguage(summary);
    checks.push(...protectedChecks, ...languageChecks, ...validateDisclosureFlags(summary));
    const protectedFieldScanStatus = forbiddenIssues.length === 0 && protectedChecks.length === 0 ? "pass" : "fail";
    const scenarioAlignmentStatus = allowedScenarioIds.includes(summary.scenario_id) ? "pass" : "fail";
    return validationFromChecks(checks, protectedFieldScanStatus, scenarioAlignmentStatus);
}
function validateProbabilisticSummaryFile(file, allowedScenarioIds) {
    const checks = [];
    checks.push(file.artifact_type === "phase4f_reviewer_safe_probabilistic_summaries" ? pass("artifact_type", "Reviewer-safe probabilistic summary artifact") : fail("artifact_type", "Reviewer-safe probabilistic summary artifact", "Unexpected artifact type."));
    checks.push(file.disclosure_level === "reviewer_safe" ? pass("file_disclosure_level", "File disclosure level reviewer_safe") : fail("file_disclosure_level", "File disclosure level reviewer_safe", "File is not reviewer-safe."));
    checks.push(file.synthetic_demo_only === true ? pass("file_synthetic_only", "File synthetic-demo only") : fail("file_synthetic_only", "File synthetic-demo only", "File must be synthetic-demo only."));
    checks.push(file.summaries.length === allowedScenarioIds.length ? pass("summary_count", "One summary per scenario") : fail("summary_count", "One summary per scenario", `Expected ${allowedScenarioIds.length}, found ${file.summaries.length}.`));
    const summaryValidations = file.summaries.map((summary) => validateProbabilisticSummary(summary, allowedScenarioIds));
    summaryValidations.forEach((validation) => checks.push(...validation.checks));
    const protectedFieldScanStatus = summaryValidations.every((validation) => validation.protected_field_scan_status === "pass") ? "pass" : "fail";
    const scenarioAlignmentStatus = summaryValidations.every((validation) => validation.scenario_alignment_status === "pass") ? "pass" : "fail";
    return validationFromChecks(checks, protectedFieldScanStatus, scenarioAlignmentStatus);
}
function getReviewerSafeProbabilisticSummary(file, scenarioId) {
    return file.summaries.find((summary) => summary.scenario_id === scenarioId);
}
function buildProbabilisticAdapterOutput(deterministicOutput, file, allowedScenarioIds) {
    const summary = getReviewerSafeProbabilisticSummary(file, deterministicOutput.scenario_id);
    if (!summary) {
        const validation = validationFromChecks([fail("summary_present", "Probabilistic summary present", `No reviewer-safe summary found for ${deterministicOutput.scenario_id}.`)], "fail", "fail");
        return {
            scenario_id: deterministicOutput.scenario_id,
            scenario_label: deterministicOutput.scenario_label,
            disclosure_level: "reviewer_safe",
            synthetic_demo_only: true,
            overlay_mode: "reviewer_safe_probabilistic_scaffold_overlay",
            retained_interval: {
                deterministic_display_label: (0, outputFormatters_1.formatCompactCurrency)(deterministicOutput.summary.discounted_cumulative_rho_t_final),
                synthetic_interval_label: "No reviewer-safe probabilistic overlay available."
            },
            uncertainty: {
                qualitative_label: "high",
                driver_categories: [],
                sensitivity_explanation: "Probabilistic overlay unavailable for this scenario."
            },
            fragility: {
                fragility_label: "fragile",
                signal_strength_label: "weak"
            },
            scenario_comparison_posture: {
                posture_label: "demonstrative_comparison_only",
                not_recommendation: true
            },
            influence_map_highlights: {
                highlighted_node_ids: [],
                highlighted_edge_ids: [],
                changed_stage_ids: [],
                hotspot_stage_ids: []
            },
            validation_status: validation,
            disclosure_flags: {
                synthetic_sandbox: true,
                reviewer_safe: true,
                local_calculation_only: true,
                live_customer_data_allowed: false,
                production_api_allowed: false,
                pilot_calibrated: false,
                production_recommendation: false,
                protected_mechanics_excluded: true,
                phase5_production_architecture_deferred: true,
                synthetic_probabilistic_overlay_only: true,
                live_probabilistic_runtime: false
            }
        };
    }
    const validation = validateProbabilisticSummary(summary, allowedScenarioIds);
    return {
        scenario_id: deterministicOutput.scenario_id,
        scenario_label: deterministicOutput.scenario_label,
        disclosure_level: "reviewer_safe",
        synthetic_demo_only: true,
        overlay_mode: "reviewer_safe_probabilistic_scaffold_overlay",
        retained_interval: {
            deterministic_display_label: (0, outputFormatters_1.formatCompactCurrency)(deterministicOutput.summary.discounted_cumulative_rho_t_final),
            synthetic_interval_label: summary.synthetic_retained_interval_label
        },
        uncertainty: {
            qualitative_label: summary.qualitative_uncertainty_label,
            driver_categories: summary.driver_categories,
            sensitivity_explanation: summary.sensitivity_explanation
        },
        fragility: {
            fragility_label: summary.fragility_label,
            signal_strength_label: summary.signal_strength_label
        },
        scenario_comparison_posture: {
            posture_label: summary.scenario_comparison_posture,
            not_recommendation: true
        },
        influence_map_highlights: summary.influence_map_highlight_state,
        validation_status: validation,
        disclosure_flags: summary.disclosure_flags
    };
}
