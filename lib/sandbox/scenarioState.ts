import { computeForScenario } from "./deterministicEngine";
import {
  MAX_SCENARIOS,
  type DeterministicEngineInput,
  type ScenarioDefaultsFile,
  type ScenarioEditableInputs,
  type ScenarioInputPatch,
  type ScenarioRuntimeState,
  type ScenarioSandboxState,
  type ValidationStatus
} from "./schemaTypes";
import { validateScenarioCount } from "./validation";

function cloneInputs(input: ScenarioEditableInputs): ScenarioEditableInputs {
  return {
    ...input,
    coverage: { ...input.coverage }
  };
}

function inputsEqual(a: ScenarioEditableInputs, b: ScenarioEditableInputs): boolean {
  return (
    a.population_n === b.population_n &&
    a.uplift === b.uplift &&
    a.program_cost_pmpy === b.program_cost_pmpy &&
    a.coverage.Low === b.coverage.Low &&
    a.coverage.Rising === b.coverage.Rising &&
    a.coverage.High === b.coverage.High &&
    a.q_t_scalar === b.q_t_scalar &&
    a.A_t_scalar === b.A_t_scalar &&
    a.rho_t_scalar === b.rho_t_scalar &&
    a.discount_rate === b.discount_rate &&
    a.time_horizon_years === b.time_horizon_years
  );
}

function statusFromValidation(validation: ValidationStatus): ScenarioRuntimeState["calculation_status"] {
  if (validation.overall_status === "fail") return "invalid";
  if (validation.overall_status === "warning") return "warning";
  return "valid";
}

export function buildEngineInputFromScenarioDefaults(
  defaultsFile: ScenarioDefaultsFile,
  scenarioId: string
): DeterministicEngineInput {
  const scenario = defaultsFile.scenarios.find((item) => item.scenario_id === scenarioId);
  if (!scenario) throw new Error(`Scenario not found: ${scenarioId}`);

  return buildEngineInputFromEditableInputs(defaultsFile, scenario.inputs);
}

export function buildEngineInputFromEditableInputs(
  defaultsFile: ScenarioDefaultsFile,
  inputs: ScenarioEditableInputs
): DeterministicEngineInput {
  return {
    ...cloneInputs(inputs),
    years: defaultsFile.base_inputs.years,
    tiers: defaultsFile.base_inputs.tiers,
    uplift_multipliers: defaultsFile.base_inputs.uplift_multipliers,
    calculation_mode: "deterministic_local_synthetic"
  };
}

export function enforceScenarioLimit(selectedScenarioIds: string[]): string[] {
  return selectedScenarioIds.slice(0, MAX_SCENARIOS);
}

export function validateSelectedScenarioIds(selectedScenarioIds: string[]) {
  return validateScenarioCount(selectedScenarioIds);
}

export function createInitialScenarioSandboxState(defaultsFile: ScenarioDefaultsFile): ScenarioSandboxState {
  const scenarios_by_id = defaultsFile.scenarios.reduce<Record<string, ScenarioRuntimeState>>((acc, scenario) => {
    const defaults = cloneInputs(scenario.inputs);
    const engineInput = buildEngineInputFromEditableInputs(defaultsFile, defaults);
    const output = computeForScenario(engineInput, false);

    acc[scenario.scenario_id] = {
      definition: scenario,
      defaults,
      current_inputs: cloneInputs(defaults),
      edited_from_default: false,
      edit_status: "default",
      calculation_status: statusFromValidation(output.validation_status),
      validation_status: output.validation_status,
      output
    };
    return acc;
  }, {});

  const scenarioIds = defaultsFile.scenarios.map((scenario) => scenario.scenario_id);
  const baseline = defaultsFile.scenarios.find((scenario) => scenario.scenario_type === "baseline")?.scenario_id ?? scenarioIds[0] ?? "baseline";
  const selected = enforceScenarioLimit(scenarioIds);

  return {
    max_scenarios: MAX_SCENARIOS,
    selected_scenario_ids: selected,
    active_scenario_id: selected.includes(baseline) ? baseline : selected[0] ?? baseline,
    baseline_scenario_id: baseline,
    scenarios_by_id,
    comparison_state: {
      comparison_basis: "discounted_cumulative_roi",
      conservative_ranking_enabled: true,
      recommendation_language_allowed: false
    },
    disclosure_status: defaultsFile.disclosure_status
  };
}

export function setActiveScenario(state: ScenarioSandboxState, scenarioId: string): ScenarioSandboxState {
  if (!state.scenarios_by_id[scenarioId]) return state;
  return { ...state, active_scenario_id: scenarioId };
}

export function toggleScenarioSelection(state: ScenarioSandboxState, scenarioId: string): ScenarioSandboxState {
  if (!state.scenarios_by_id[scenarioId]) return state;

  const selected = state.selected_scenario_ids.includes(scenarioId)
    ? state.selected_scenario_ids.filter((id) => id !== scenarioId)
    : enforceScenarioLimit([...state.selected_scenario_ids, scenarioId]);

  const safeSelected = selected.includes(state.baseline_scenario_id)
    ? selected
    : enforceScenarioLimit([state.baseline_scenario_id, ...selected]);

  const active = safeSelected.includes(state.active_scenario_id)
    ? state.active_scenario_id
    : safeSelected[0] ?? state.baseline_scenario_id;

  return {
    ...state,
    selected_scenario_ids: safeSelected,
    active_scenario_id: active
  };
}

export function updateScenarioInputs(
  state: ScenarioSandboxState,
  defaultsFile: ScenarioDefaultsFile,
  scenarioId: string,
  patch: ScenarioInputPatch
): ScenarioSandboxState {
  const runtime = state.scenarios_by_id[scenarioId];
  if (!runtime) return state;

  const current_inputs: ScenarioEditableInputs = {
    ...runtime.current_inputs,
    ...patch,
    coverage: {
      ...runtime.current_inputs.coverage,
      ...(patch.coverage ?? {})
    },
    scenario_id: runtime.current_inputs.scenario_id,
    scenario_label: runtime.current_inputs.scenario_label
  };

  const edited_from_default = !inputsEqual(current_inputs, runtime.defaults);
  const engineInput = buildEngineInputFromEditableInputs(defaultsFile, current_inputs);
  const output = computeForScenario(engineInput, edited_from_default);

  return {
    ...state,
    scenarios_by_id: {
      ...state.scenarios_by_id,
      [scenarioId]: {
        ...runtime,
        current_inputs,
        edited_from_default,
        edit_status: output.validation_status.overall_status === "fail" ? "invalid" : edited_from_default ? "edited" : "default",
        calculation_status: statusFromValidation(output.validation_status),
        validation_status: output.validation_status,
        output
      }
    }
  };
}

export function resetScenarioToDefault(
  state: ScenarioSandboxState,
  defaultsFile: ScenarioDefaultsFile,
  scenarioId: string
): ScenarioSandboxState {
  const runtime = state.scenarios_by_id[scenarioId];
  if (!runtime) return state;

  const current_inputs = cloneInputs(runtime.defaults);
  const engineInput = buildEngineInputFromEditableInputs(defaultsFile, current_inputs);
  const output = computeForScenario(engineInput, false);

  return {
    ...state,
    scenarios_by_id: {
      ...state.scenarios_by_id,
      [scenarioId]: {
        ...runtime,
        current_inputs,
        edited_from_default: false,
        edit_status: "default",
        calculation_status: statusFromValidation(output.validation_status),
        validation_status: output.validation_status,
        output
      }
    }
  };
}

export function getSelectedScenarioRuntimeRows(state: ScenarioSandboxState): ScenarioRuntimeState[] {
  return state.selected_scenario_ids
    .map((scenarioId) => state.scenarios_by_id[scenarioId])
    .filter((runtime): runtime is ScenarioRuntimeState => Boolean(runtime));
}
