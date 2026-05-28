import { scanForbiddenFields } from "../validation/scanForbiddenFields";
import { buildProbabilisticAdapterOutput } from "./probabilisticAdapter";
import type {
  DynamicScenarioComparisonResult,
  DynamicScenarioComparisonRow,
  ScenarioComparisonBasis,
  ScenarioRuntimeState,
  ScenarioSandboxState,
  SyntheticProbabilisticSummariesFile,
  ValidationSeverity
} from "./schemaTypes";

const LOCKED_COMPARISON_BASIS: ScenarioComparisonBasis = "discounted_cumulative_rho_t";
const LOCKED_COMPARISON_BASIS_LABEL = "discounted cumulative retained economics";
const CONSERVATIVE_NOTE =
  "Demo comparison order only. Highest local retained signal is not a recommendation, investment advice, pilot validation, or production decision output.";

function statusRank(status: ValidationSeverity): number {
  if (status === "pass") return 0;
  if (status === "warning") return 1;
  return 2;
}

function comparisonBasisValue(row: DynamicScenarioComparisonRow, basis: ScenarioComparisonBasis): number {
  if (basis === "discounted_cumulative_roi") return row.discounted_cumulative_roi;
  if (basis === "year_10_rho_t") return row.year_10_rho_t;
  return row.discounted_cumulative_rho_t;
}

function isComparable(runtime: ScenarioRuntimeState | undefined, forbiddenIssueCount: number): boolean {
  return Boolean(
    runtime?.output &&
      runtime.output.validation_status.overall_status !== "fail" &&
      Number.isFinite(runtime.output.summary.discounted_cumulative_rho_t_final) &&
      Number.isFinite(runtime.output.summary.discounted_cumulative_roi_final) &&
      Number.isFinite(runtime.output.summary.year_10_rho_t) &&
      forbiddenIssueCount === 0
  );
}

function eligibilityNote(runtime: ScenarioRuntimeState | undefined, forbiddenIssueCount: number): string {
  if (!runtime?.output) return "not comparable: deterministic output missing";
  if (forbiddenIssueCount > 0) return "not comparable: disclosure or forbidden-field guardrail failed";
  if (runtime.output.validation_status.overall_status === "fail") return "not comparable: local validation failed";
  if (!Number.isFinite(runtime.output.summary.discounted_cumulative_rho_t_final)) return "not comparable: retained signal is nonfinite";
  if (!Number.isFinite(runtime.output.summary.discounted_cumulative_roi_final)) return "not comparable: ROI signal is nonfinite";
  if (!Number.isFinite(runtime.output.summary.year_10_rho_t)) return "not comparable: year 10 rho_t is nonfinite";
  return "comparable: validation-gated local synthetic output";
}

export function buildDynamicScenarioComparisonResult(
  state: ScenarioSandboxState,
  summariesFile: SyntheticProbabilisticSummariesFile,
  allowedScenarioIds: string[],
  basis: ScenarioComparisonBasis = LOCKED_COMPARISON_BASIS
): DynamicScenarioComparisonResult {
  const baseline = state.scenarios_by_id[state.baseline_scenario_id];
  const baselineSummary = baseline?.output?.summary;
  const selectedCountInvalid = state.selected_scenario_ids.length > state.max_scenarios;
  const disclosureIssues = scanForbiddenFields(state.disclosure_status, "root.disclosure_status").filter((issue) => issue.severity === "error");
  const globalUnsafe = selectedCountInvalid || disclosureIssues.length > 0;

  const rows: DynamicScenarioComparisonRow[] = state.selected_scenario_ids
    .map((scenarioId) => state.scenarios_by_id[scenarioId])
    .filter((runtime): runtime is ScenarioRuntimeState => Boolean(runtime?.output))
    .map((runtime) => {
      const output = runtime.output;
      if (!output) throw new Error(`Scenario output missing for ${runtime.definition.scenario_id}`);
      const overlay = buildProbabilisticAdapterOutput(output, summariesFile, allowedScenarioIds);
      const rowIssues = scanForbiddenFields({ output, overlay }).filter((issue) => issue.severity === "error");
      const forbiddenIssueCount = rowIssues.length + (globalUnsafe ? 1 : 0);
      const comparable = isComparable(runtime, forbiddenIssueCount);

      return {
        scenario_id: runtime.definition.scenario_id,
        scenario_label: runtime.definition.scenario_label,
        edited_status: runtime.edited_from_default ? "edited" : "default",
        comparison_eligibility: comparable ? "comparable" : "not_comparable",
        eligibility_note: globalUnsafe ? "not comparable: global disclosure or scenario-count guardrail failed" : eligibilityNote(runtime, rowIssues.length),
        discounted_cumulative_rho_t: output.summary.discounted_cumulative_rho_t_final,
        discounted_cumulative_roi: output.summary.discounted_cumulative_roi_final,
        year_10_rho_t: output.summary.year_10_rho_t,
        breakeven_year_label: output.summary.breakeven_year_label,
        primary_driver_label: overlay.uncertainty.driver_categories[0]?.split("_").join(" ") ?? "not applicable",
        delta_discounted_cumulative_rho_t_vs_baseline: baselineSummary
          ? output.summary.discounted_cumulative_rho_t_final - baselineSummary.discounted_cumulative_rho_t_final
          : null,
        delta_discounted_cumulative_roi_vs_baseline: baselineSummary
          ? output.summary.discounted_cumulative_roi_final - baselineSummary.discounted_cumulative_roi_final
          : null,
        delta_year_10_rho_t_vs_baseline: baselineSummary ? output.summary.year_10_rho_t - baselineSummary.year_10_rho_t : null,
        validation_status: output.validation_status.overall_status,
        uncertainty_label: overlay.uncertainty.qualitative_label,
        fragility_label: overlay.fragility.fragility_label,
        synthetic_comparison_order: null,
        synthetic_comparison_order_label: "not comparable",
        comparison_basis: basis,
        comparison_basis_label: LOCKED_COMPARISON_BASIS_LABEL,
        conservative_comparison_note: CONSERVATIVE_NOTE,
        not_recommendation: true
      } satisfies DynamicScenarioComparisonRow;
    });

  const comparableRows = rows
    .filter((row) => row.comparison_eligibility === "comparable")
    .sort((a, b) => {
      const statusDiff = statusRank(a.validation_status) - statusRank(b.validation_status);
      if (statusDiff !== 0) return statusDiff;
      return comparisonBasisValue(b, basis) - comparisonBasisValue(a, basis);
    })
    .map((row, index) => ({
      ...row,
      synthetic_comparison_order: index + 1,
      synthetic_comparison_order_label: String(index + 1)
    }));

  const nonComparableRows = rows
    .filter((row) => row.comparison_eligibility !== "comparable")
    .map((row) => ({
      ...row,
      synthetic_comparison_order: null,
      synthetic_comparison_order_label: "not comparable"
    }));

  return {
    rows: [...comparableRows, ...nonComparableRows],
    comparison_basis: basis,
    comparison_basis_label: LOCKED_COMPARISON_BASIS_LABEL,
    conservative_boundary_label: "synthetic comparison order",
    ranking_disabled: comparableRows.length === 0 || globalUnsafe,
    not_recommendation: true,
    interpretation_note:
      "This workbench uses one locked comparison basis for governance: discounted cumulative retained economics. This avoids protected ranking weights and keeps ordering validation-gated."
  };
}

export function buildDynamicScenarioComparisonRows(
  state: ScenarioSandboxState,
  summariesFile: SyntheticProbabilisticSummariesFile,
  allowedScenarioIds: string[]
): DynamicScenarioComparisonRow[] {
  return buildDynamicScenarioComparisonResult(state, summariesFile, allowedScenarioIds).rows;
}
