import {
  ALLOWED_VIEW_MODES,
  FUTURE_ONLY_MATURITY_LABELS,
  REQUIRED_CURRENT_MATURITY,
  REQUIRED_DISCLOSURE_LEVEL,
  REQUIRED_SYNTHETIC_STATUS,
  REQUIRED_TOP_LEVEL_SECTIONS
} from "@/lib/constants/allowed-values";
import { scanForbiddenFields, type ScanIssue } from "@/lib/validation/scanForbiddenFields";

type ValidationResult = {
  valid: boolean;
  errors: string[];
  warnings: string[];
};

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

const asIssueStrings = (issues: ScanIssue[], severity: "error" | "warning") =>
  issues.filter((issue) => issue.severity === severity).map((issue) => `${issue.path}: ${issue.message}`);

function validateRequiredSections(data: unknown): string[] {
  if (!isRecord(data)) return ["Demo data must be a JSON object."];

  return REQUIRED_TOP_LEVEL_SECTIONS
    .filter((section) => !(section in data))
    .map((section) => `Missing required top-level section: ${section}`);
}

function validateSyntheticStatus(data: unknown): string[] {
  if (!isRecord(data)) return [];
  const errors: string[] = [];
  const scenarios = data.scenarios;

  if (Array.isArray(scenarios)) {
    scenarios.forEach((scenario, index) => {
      if (!isRecord(scenario)) return;
      if (scenario.synthetic_demo_status !== REQUIRED_SYNTHETIC_STATUS) {
        errors.push(`scenarios[${index}] must include synthetic_demo_status=${REQUIRED_SYNTHETIC_STATUS}`);
      }
    });
  }

  return errors;
}

function validateMaturity(data: unknown): string[] {
  if (!isRecord(data) || !isRecord(data.validation_maturity)) return [];
  const errors: string[] = [];
  const maturity = data.validation_maturity;

  if (maturity.current_status !== REQUIRED_CURRENT_MATURITY) {
    errors.push(`validation_maturity.current_status must be ${REQUIRED_CURRENT_MATURITY}`);
  }

  const labels = maturity.labels;
  if (Array.isArray(labels)) {
    labels.forEach((label, index) => {
      if (!isRecord(label)) return;
      if (
        typeof label.label_id === "string" &&
        FUTURE_ONLY_MATURITY_LABELS.includes(label.label_id as never) &&
        label.status !== "future_only"
      ) {
        errors.push(`validation_maturity.labels[${index}] ${label.label_id} must be future_only`);
      }
    });
  }

  return errors;
}

function validateInfluenceMap(data: unknown): string[] {
  if (!isRecord(data) || !isRecord(data.influence_map_safe)) return [];
  const errors: string[] = [];
  const map = data.influence_map_safe;

  const validateViewModes = (modes: unknown, path: string) => {
    if (!Array.isArray(modes)) {
      errors.push(`${path} must be an array of allowed view modes.`);
      return;
    }

    modes.forEach((mode) => {
      if (!ALLOWED_VIEW_MODES.includes(mode as never)) {
        errors.push(`${path} contains disallowed view mode: ${String(mode)}`);
      }
    });
  };

  if (Array.isArray(map.nodes)) {
    map.nodes.forEach((node, index) => {
      if (!isRecord(node)) return;
      if (node.disclosure_level !== REQUIRED_DISCLOSURE_LEVEL) {
        errors.push(`influence_map_safe.nodes[${index}] must be reviewer_safe.`);
      }
      validateViewModes(node.allowed_view_mode, `influence_map_safe.nodes[${index}].allowed_view_mode`);
    });
  }

  if (Array.isArray(map.edges)) {
    map.edges.forEach((edge, index) => {
      if (!isRecord(edge)) return;
      if (edge.disclosure_level !== REQUIRED_DISCLOSURE_LEVEL) {
        errors.push(`influence_map_safe.edges[${index}] must be reviewer_safe.`);
      }
      validateViewModes(edge.allowed_view_mode, `influence_map_safe.edges[${index}].allowed_view_mode`);
    });
  }

  return errors;
}

export function validateDemoData(data: unknown): ValidationResult {
  const scanIssues = scanForbiddenFields(data);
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
