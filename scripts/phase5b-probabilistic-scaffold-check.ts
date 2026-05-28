import scenarioDefaultsFile from "../data/sandbox/scenarioDefaults.json";
import { computeForScenario } from "../lib/sandbox/deterministicEngine";
import { buildProbabilisticComparisonOutput } from "../lib/sandbox/probabilisticComparison";
import { runProbabilisticEngineScaffold } from "../lib/sandbox/probabilisticEngine";
import { buildProbabilisticEngineInput } from "../lib/sandbox/probabilisticInputAdapter";
import { validateProbabilisticEngineInput } from "../lib/sandbox/probabilisticValidation";
import type { DeterministicEngineInput, ScenarioDefaultsFile } from "../lib/sandbox/schemaTypes";
import { scanForbiddenFields } from "../lib/validation/scanForbiddenFields";

const scenarioDefaults = scenarioDefaultsFile as ScenarioDefaultsFile;

function buildDeterministicInput(scenarioIndex: number): DeterministicEngineInput {
  const scenario = scenarioDefaults.scenarios[scenarioIndex];
  return {
    ...scenario.inputs,
    years: scenarioDefaults.base_inputs.years,
    tiers: scenarioDefaults.base_inputs.tiers,
    uplift_multipliers: scenarioDefaults.base_inputs.uplift_multipliers,
    calculation_mode: "deterministic_local_synthetic"
  };
}

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

const deterministicInputs = scenarioDefaults.scenarios.map((_scenario, index) => buildDeterministicInput(index));
const deterministicOutputs = deterministicInputs.map((input) => computeForScenario(input, false));
const probabilisticInputs = deterministicInputs.map((input) => buildProbabilisticEngineInput(input));
const probabilisticOutputs = probabilisticInputs.map((input, index) =>
  runProbabilisticEngineScaffold(input, deterministicOutputs[index])
);
const comparisonOutput = buildProbabilisticComparisonOutput(probabilisticOutputs);

probabilisticInputs.forEach((input) => {
  const validation = validateProbabilisticEngineInput(input);
  assert(validation.overall_status === "pass", `${input.scenario_id} probabilistic input validation failed.`);
});

probabilisticOutputs.forEach((output, index) => {
  const deterministicOutput = deterministicOutputs[index];
  assert(output.validation_status.overall_status === "pass", `${output.scenario_id} probabilistic output validation failed.`);
  assert(output.runtime_metadata.scaffold_only === true, `${output.scenario_id} must remain scaffold-only.`);
  assert(output.runtime_metadata.full_monte_carlo_runtime === false, `${output.scenario_id} must not present as full Monte Carlo runtime.`);
  assert(output.distribution_summary.q_a_rho_separation_preserved === true, `${output.scenario_id} did not preserve q/A/rho separation.`);
  assert(output.distribution_summary.deterministic_values_not_overwritten === true, `${output.scenario_id} deterministic boundary not preserved.`);
  assert(
    output.deterministic_control_summary.discounted_cumulative_roi_final === deterministicOutput.summary.discounted_cumulative_roi_final,
    `${output.scenario_id} deterministic control summary drifted.`
  );

  const finalRoi = output.distribution_summary.roi_summary;
  assert(finalRoi.final_year_p05 <= finalRoi.final_year_p50 && finalRoi.final_year_p50 <= finalRoi.final_year_p95, `${output.scenario_id} ROI interval ordering failed.`);
});

const forbiddenIssues = [
  ...scanForbiddenFields(probabilisticInputs),
  ...scanForbiddenFields(probabilisticOutputs),
  ...scanForbiddenFields(comparisonOutput)
].filter((issue) => issue.severity === "error");
assert(forbiddenIssues.length === 0, `${forbiddenIssues.length} forbidden-field issue(s) detected in Phase 5B scaffold.`);

console.log("Symbia Yield Phase 5B probabilistic schema/scaffold check");
console.log("Mode: local synthetic probabilistic schema scaffold only");
console.table(
  probabilisticOutputs.map((output) => ({
    scenario_id: output.scenario_id,
    scenario_label: output.scenario_label,
    validation_status: output.validation_status.overall_status,
    protected_field_scan_status: output.validation_status.protected_field_scan_status,
    stage_separation_status: output.validation_status.stage_separation_status,
    disclosure_status: output.validation_status.disclosure_status,
    scaffold_only: output.runtime_metadata.scaffold_only,
    full_monte_carlo_runtime: output.runtime_metadata.full_monte_carlo_runtime
  }))
);
console.log(`Comparison rows: ${comparisonOutput.comparison_rows.length}`);
console.log("Forbidden-field scan: pass");
