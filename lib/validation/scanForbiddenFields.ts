import {
  FORBIDDEN_KEYS_EXACT,
  FORBIDDEN_KEY_PATTERNS,
  FORBIDDEN_VALUE_PATTERNS,
  SAFE_DISCLOSURE_GUARDRAIL_VALUES,
  WARNING_VALUE_PATTERNS
} from "../constants/forbidden-fields";

export type ScanIssue = {
  severity: "error" | "warning";
  path: string;
  message: string;
};

const DISCLOSURE_GUARDRAIL_SEGMENTS = ["disclosure_guardrails", "disclosure_status", "disclosure_flags"] as const;

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

const isApprovedSafeGuardrailKey = (parentPath: string, key: string) => {
  const isDisclosureContainer = (DISCLOSURE_GUARDRAIL_SEGMENTS as readonly string[]).some((segment) =>
    parentPath === `root.${segment}` || parentPath.endsWith(`.${segment}`)
  );
  return isDisclosureContainer && Object.prototype.hasOwnProperty.call(SAFE_DISCLOSURE_GUARDRAIL_VALUES, key);
};

const validateSafeGuardrailValue = (
  key: string,
  value: unknown,
  keyPath: string
): ScanIssue[] => {
  const expectedValue = SAFE_DISCLOSURE_GUARDRAIL_VALUES[key];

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

export function scanForbiddenFields(value: unknown, path = "root"): ScanIssue[] {
  const issues: ScanIssue[] = [];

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
      } else {
        if ((FORBIDDEN_KEYS_EXACT as readonly string[]).includes(normalizedKey)) {
          issues.push({
            severity: "error",
            path: keyPath,
            message: `Forbidden key detected: ${key}`
          });
        }

        FORBIDDEN_KEY_PATTERNS.forEach((pattern) => {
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
    FORBIDDEN_VALUE_PATTERNS.forEach((pattern) => {
      if (pattern.test(value)) {
        issues.push({
          severity: "error",
          path,
          message: `Forbidden value pattern detected: ${pattern}`
        });
      }
    });

    WARNING_VALUE_PATTERNS.forEach((pattern) => {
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
