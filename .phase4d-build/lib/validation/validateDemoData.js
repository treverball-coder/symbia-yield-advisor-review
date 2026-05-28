"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateDemoData = validateDemoData;
const allowed_values_1 = require("@/lib/constants/allowed-values");
const scanForbiddenFields_1 = require("@/lib/validation/scanForbiddenFields");
const isRecord = (value) => {
    return typeof value === "object" && value !== null && !Array.isArray(value);
};
const asIssueStrings = (issues, severity) => issues.filter((issue) => issue.severity === severity).map((issue) => `${issue.path}: ${issue.message}`);
function validateRequiredSections(data) {
    if (!isRecord(data))
        return ["Demo data must be a JSON object."];
    return allowed_values_1.REQUIRED_TOP_LEVEL_SECTIONS
        .filter((section) => !(section in data))
        .map((section) => `Missing required top-level section: ${section}`);
}
function validateSyntheticStatus(data) {
    if (!isRecord(data))
        return [];
    const errors = [];
    const scenarios = data.scenarios;
    if (Array.isArray(scenarios)) {
        scenarios.forEach((scenario, index) => {
            if (!isRecord(scenario))
                return;
            if (scenario.synthetic_demo_status !== allowed_values_1.REQUIRED_SYNTHETIC_STATUS) {
                errors.push(`scenarios[${index}] must include synthetic_demo_status=${allowed_values_1.REQUIRED_SYNTHETIC_STATUS}`);
            }
        });
    }
    return errors;
}
function validateMaturity(data) {
    if (!isRecord(data) || !isRecord(data.validation_maturity))
        return [];
    const errors = [];
    const maturity = data.validation_maturity;
    if (maturity.current_status !== allowed_values_1.REQUIRED_CURRENT_MATURITY) {
        errors.push(`validation_maturity.current_status must be ${allowed_values_1.REQUIRED_CURRENT_MATURITY}`);
    }
    const labels = maturity.labels;
    if (Array.isArray(labels)) {
        labels.forEach((label, index) => {
            if (!isRecord(label))
                return;
            if (typeof label.label_id === "string" &&
                allowed_values_1.FUTURE_ONLY_MATURITY_LABELS.includes(label.label_id) &&
                label.status !== "future_only") {
                errors.push(`validation_maturity.labels[${index}] ${label.label_id} must be future_only`);
            }
        });
    }
    return errors;
}
function validateInfluenceMap(data) {
    if (!isRecord(data) || !isRecord(data.influence_map_safe))
        return [];
    const errors = [];
    const map = data.influence_map_safe;
    const validateViewModes = (modes, path) => {
        if (!Array.isArray(modes)) {
            errors.push(`${path} must be an array of allowed view modes.`);
            return;
        }
        modes.forEach((mode) => {
            if (!allowed_values_1.ALLOWED_VIEW_MODES.includes(mode)) {
                errors.push(`${path} contains disallowed view mode: ${String(mode)}`);
            }
        });
    };
    if (Array.isArray(map.nodes)) {
        map.nodes.forEach((node, index) => {
            if (!isRecord(node))
                return;
            if (node.disclosure_level !== allowed_values_1.REQUIRED_DISCLOSURE_LEVEL) {
                errors.push(`influence_map_safe.nodes[${index}] must be reviewer_safe.`);
            }
            validateViewModes(node.allowed_view_mode, `influence_map_safe.nodes[${index}].allowed_view_mode`);
        });
    }
    if (Array.isArray(map.edges)) {
        map.edges.forEach((edge, index) => {
            if (!isRecord(edge))
                return;
            if (edge.disclosure_level !== allowed_values_1.REQUIRED_DISCLOSURE_LEVEL) {
                errors.push(`influence_map_safe.edges[${index}] must be reviewer_safe.`);
            }
            validateViewModes(edge.allowed_view_mode, `influence_map_safe.edges[${index}].allowed_view_mode`);
        });
    }
    return errors;
}
function validateDemoData(data) {
    const scanIssues = (0, scanForbiddenFields_1.scanForbiddenFields)(data);
    const errors = [
        ...asIssueStrings(scanIssues, "error"),
        ...validateRequiredSections(data),
        ...validateSyntheticStatus(data),
        ...validateMaturity(data),
        ...validateInfluenceMap(data)
    ];
    const warnings = asIssueStrings(scanIssues, "warning");
    return {
        valid: errors.length === 0,
        errors,
        warnings
    };
}
