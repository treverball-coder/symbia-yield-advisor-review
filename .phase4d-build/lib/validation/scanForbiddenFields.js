"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scanForbiddenFields = scanForbiddenFields;
const forbidden_fields_1 = require("../constants/forbidden-fields");
const DISCLOSURE_GUARDRAIL_SEGMENTS = ["disclosure_guardrails", "disclosure_status", "disclosure_flags"];
const isRecord = (value) => {
    return typeof value === "object" && value !== null && !Array.isArray(value);
};
const isApprovedSafeGuardrailKey = (parentPath, key) => {
    const isDisclosureContainer = DISCLOSURE_GUARDRAIL_SEGMENTS.some((segment) => parentPath === `root.${segment}` || parentPath.endsWith(`.${segment}`));
    return isDisclosureContainer && Object.prototype.hasOwnProperty.call(forbidden_fields_1.SAFE_DISCLOSURE_GUARDRAIL_VALUES, key);
};
const validateSafeGuardrailValue = (key, value, keyPath) => {
    const expectedValue = forbidden_fields_1.SAFE_DISCLOSURE_GUARDRAIL_VALUES[key];
    if (value !== expectedValue) {
        return [
            {
                severity: "error",
                path: keyPath,
                message: `Approved disclosure guardrail has unsafe value. Expected ${String(expectedValue)}.`
            }
        ];
    }
    return [];
};
function scanForbiddenFields(value, path = "root") {
    const issues = [];
    if (Array.isArray(value)) {
        value.forEach((item, index) => {
            issues.push(...scanForbiddenFields(item, `${path}[${index}]`));
        });
        return issues;
    }
    if (isRecord(value)) {
        Object.entries(value).forEach(([key, nestedValue]) => {
            const keyPath = `${path}.${key}`;
            const normalizedKey = key.toLowerCase();
            const safeGuardrailKey = isApprovedSafeGuardrailKey(path, key);
            if (safeGuardrailKey) {
                issues.push(...validateSafeGuardrailValue(key, nestedValue, keyPath));
            }
            else {
                if (forbidden_fields_1.FORBIDDEN_KEYS_EXACT.includes(normalizedKey)) {
                    issues.push({
                        severity: "error",
                        path: keyPath,
                        message: `Forbidden key detected: ${key}`
                    });
                }
                forbidden_fields_1.FORBIDDEN_KEY_PATTERNS.forEach((pattern) => {
                    if (pattern.test(key)) {
                        issues.push({
                            severity: "error",
                            path: keyPath,
                            message: `Forbidden key pattern detected: ${pattern}`
                        });
                    }
                });
            }
            issues.push(...scanForbiddenFields(nestedValue, keyPath));
        });
        return issues;
    }
    if (typeof value === "string") {
        forbidden_fields_1.FORBIDDEN_VALUE_PATTERNS.forEach((pattern) => {
            if (pattern.test(value)) {
                issues.push({
                    severity: "error",
                    path,
                    message: `Forbidden value pattern detected: ${pattern}`
                });
            }
        });
        forbidden_fields_1.WARNING_VALUE_PATTERNS.forEach((pattern) => {
            if (pattern.test(value)) {
                issues.push({
                    severity: "warning",
                    path,
                    message: `Potential false-precision pattern detected: ${pattern}`
                });
            }
        });
    }
    return issues;
}
