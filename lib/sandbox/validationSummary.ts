import { scanForbiddenFields } from "../validation/scanForbiddenFields";
import { REQUIRED_DISCLOSURE_LABELS, validateDisclosureStatus } from "./disclosureGuards";
import { buildDynamicScenarioComparisonResult } from "./dynamicComparison";
import { buildInfluenceMapState } from "./influenceMapState";
import { buildProbabilisticAdapterOutput, validateProbabilisticSummaryFile } from "./probabilisticAdapter";
import type {
  CentralSandboxValidationSummary,
  DynamicScenarioComparisonResult,
  InfluenceMapState,
  ScenarioRuntimeState,
  ScenarioSandboxState,
  SyntheticProbabilisticSummariesFile,
  ValidationComponentStatus,
  ValidationSeverity
} from "./schemaTypes";

function statusFromComponents(components: ValidationComponentStatus[]): ValidationSeverity {
  if (components.some((component) => component.status === "fail")) return "fail";
  if (components.some((component) => component.status === "warning")) return "warning";
  return "pass";
}

function component(
  component_id: string,
  label: string,
  status: ValidationSeverity,
  message: string,
  blocking = true
): ValidationComponentStatus {
  return { component_id, label, status, message, blocking };
}

function selectedRuntimes(state: ScenarioSandboxState): ScenarioRuntimeState[] {
  return state.selected_scenario_ids
    .map((scenarioId) => state.scenarios_by_id[scenarioId])
    .filter((runtime): runtime is ScenarioRuntimeState => Boolean(runtime));
}

function buildScenarioStateComponent(state: ScenarioSandboxState): ValidationComponentStatus {
  const activeExists = Boolean(state.scenarios_by_id[state.active_scenario_id]);
  const baselineExists = Boolean(state.scenarios_by_id[state.baseline_scenario_id]);
  const countValid = state.selected_scenario_ids.length <= state.max_scenarios;
  const allSelectedExist = state.selected_scenario_ids.every((scenarioId) => Boolean(state.scenarios_by_id[scenarioId]));

  if (!countValid) {
    return component("scenario_state", "Scenario state", "fail", "Selected scenario count exceeds the sandbox maximum of six.");
  }
  if (!activeExists || !baselineExists || !allSelectedExist) {
    return component("scenario_state", "Scenario state", "fail", "Active, baseline, or selected scenario state is missing.");
  }

  return component("scenario_state", "Scenario state", "pass", "Scenario count, active scenario, baseline scenario, and selected scenarios are valid.");
}

function buildDeterministicComponent(state: ScenarioSandboxState): ValidationComponentStatus {
  const runtimes = selectedRuntimes(state);
  const missingOutputs = runtimes.filter((runtime) => !runtime.output).length;
  const failedOutputs = runtimes.filter((runtime) => runtime.output?.validation_status.overall_status === "fail").length;
  const warningOutputs = runtimes.filter((runtime) => runtime.output?.validation_status.overall_status === "warning").length;

  if (missingOutputs > 0) {
    return component("deterministic_calculation", "Deterministic calculation", "fail", `${missingOutputs} selected scenario(s) are missing deterministic output.`);
  }
  if (failedOutputs > 0) {
    return component("deterministic_calculation", "Deterministic calculation", "fail", `${failedOutputs} selected scenario(s) failed deterministic validation and must fail closed.`);
  }
  if (warningOutputs > 0) {
    return component("deterministic_calculation", "Deterministic calculation", "warning", `${warningOutputs} selected scenario(s) have deterministic validation warnings.`);
  }

  return component("deterministic_calculation", "Deterministic calculation", "pass", "All selected deterministic outputs are finite, bounded, nonnegative where required, and chain-validated.");
}

function buildProbabilisticComponent(
  summariesFile: SyntheticProbabilisticSummariesFile,
  allowedScenarioIds: string[]
): ValidationComponentStatus {
  const validation = validateProbabilisticSummaryFile(summariesFile, allowedScenarioIds);
  if (validation.overall_status === "fail") {
    return component("probabilistic_overlay", "Probabilistic overlay", "fail", "Reviewer-safe probabilistic overlay validation failed; overlay display must be disabled or downgraded.");
  }
  if (validation.overall_status === "warning") {
    return component("probabilistic_overlay", "Probabilistic overlay", "warning", "Reviewer-safe probabilistic overlay passed with warnings; display only as overlay context.", false);
  }
  return component("probabilistic_overlay", "Probabilistic overlay", "pass", "Reviewer-safe probabilistic overlay validates and remains overlay-only.", false);
}

function buildComparisonComponent(result: DynamicScenarioComparisonResult): ValidationComponentStatus {
  const invalidRanked = result.rows.some((row) => row.comparison_eligibility !== "comparable" && row.synthetic_comparison_order !== null);
  const missingBoundary = !result.not_recommendation || result.rows.some((row) => row.not_recommendation !== true);
  const unsafeTerms = JSON.stringify(result).match(/recommended investment|best investment|guaranteed savings|validated recommendation|pilot calibrated/iu);

  if (invalidRanked) {
    return component("comparison_governance", "Comparison governance", "fail", "A non-comparable scenario received a valid comparison order.");
  }
  if (missingBoundary) {
    return component("comparison_governance", "Comparison governance", "fail", "Not-recommendation boundary is missing from comparison output.");
  }
  if (unsafeTerms) {
    return component("comparison_governance", "Comparison governance", "fail", "Unsafe recommendation or production-claim language detected in comparison output.");
  }

  return component("comparison_governance", "Comparison governance", "pass", "Scenario ordering is validation-gated, synthetic, and not framed as a recommendation.");
}

function buildInfluenceComponent(state: InfluenceMapState, activeRuntime?: ScenarioRuntimeState): ValidationComponentStatus {
  const scanIssues = scanForbiddenFields(state).filter((issue) => issue.severity === "error");
  const activeFailed = activeRuntime?.validation_status.overall_status === "fail";

  if (scanIssues.length > 0) {
    return component("influence_map_safety", "Influence-map safety", "fail", `${scanIssues.length} forbidden-field issue(s) detected in influence-map state.`);
  }
  if (activeFailed && !state.disabled) {
    return component("influence_map_safety", "Influence-map safety", "fail", "Influence highlighting remained enabled for a failed active scenario.");
  }
  if (!activeFailed && state.disabled) {
    return component("influence_map_safety", "Influence-map safety", "warning", state.disabled_reason ?? "Influence highlighting is disabled.", false);
  }

  return component("influence_map_safety", "Influence-map safety", "pass", "Influence-map state is reviewer-safe and validation-gated.", false);
}

function buildForbiddenFieldComponent(payload: unknown): ValidationComponentStatus {
  const scanIssues = scanForbiddenFields(payload).filter((issue) => issue.severity === "error");
  if (scanIssues.length > 0) {
    return component("forbidden_field_scan", "Forbidden-field scan", "fail", `${scanIssues.length} forbidden-field issue(s) detected; dynamic displays must fail closed.`);
  }
  return component("forbidden_field_scan", "Forbidden-field scan", "pass", "No forbidden fields detected in dynamic sandbox payload.");
}

function buildDisclosureComponent(state: ScenarioSandboxState): ValidationComponentStatus {
  const disclosureChecks = validateDisclosureStatus(state.disclosure_status);
  const failed = disclosureChecks.filter((check) => !check.pass);
  const requiredLabelsPresent = REQUIRED_DISCLOSURE_LABELS.length >= 9;

  if (failed.length > 0) {
    return component("disclosure_completeness", "Disclosure completeness", "fail", `${failed.length} required disclosure flag(s) have unsafe values.`);
  }
  if (!requiredLabelsPresent) {
    return component("disclosure_completeness", "Disclosure completeness", "fail", "Required disclosure labels are incomplete.");
  }

  return component("disclosure_completeness", "Disclosure completeness", "pass", "Required synthetic, local-only, reviewer-safe, and non-production disclosures are present.");
}

export function buildCentralSandboxValidationSummary(
  state: ScenarioSandboxState,
  summariesFile: SyntheticProbabilisticSummariesFile,
  allowedScenarioIds: string[],
  comparisonResult?: DynamicScenarioComparisonResult,
  influenceMapState?: InfluenceMapState
): CentralSandboxValidationSummary {
  const activeRuntime = state.scenarios_by_id[state.active_scenario_id];
  const activeOverlay = activeRuntime?.output
    ? buildProbabilisticAdapterOutput(activeRuntime.output, summariesFile, allowedScenarioIds)
    : undefined;
  const comparison = comparisonResult ?? buildDynamicScenarioComparisonResult(state, summariesFile, allowedScenarioIds);
  const influence = influenceMapState ?? buildInfluenceMapState(activeRuntime, activeOverlay);

  const components = [
    buildScenarioStateComponent(state),
    buildDeterministicComponent(state),
    buildProbabilisticComponent(summariesFile, allowedScenarioIds),
    buildComparisonComponent(comparison),
    buildInfluenceComponent(influence, activeRuntime),
    buildForbiddenFieldComponent({ state, summariesFile, comparison, influence }),
    buildDisclosureComponent(state)
  ];

  const overall_status = statusFromComponents(components);
  const failClosedReasons = components
    .filter((item) => item.status === "fail" && item.blocking)
    .map((item) => item.message);
  const errors = components.filter((item) => item.status === "fail").map((item) => `${item.label}: ${item.message}`);
  const warnings = components.filter((item) => item.status === "warning").map((item) => `${item.label}: ${item.message}`);

  return {
    overall_status,
    component_statuses: components,
    required_disclosure_labels: [...REQUIRED_DISCLOSURE_LABELS],
    visible_warning_required: overall_status !== "pass",
    dynamic_displays_allowed: failClosedReasons.length === 0,
    fail_closed_reasons: failClosedReasons,
    errors,
    warnings
  };
}

export function shouldDisableDynamicDisplays(summary: CentralSandboxValidationSummary): boolean {
  return !summary.dynamic_displays_allowed;
}
