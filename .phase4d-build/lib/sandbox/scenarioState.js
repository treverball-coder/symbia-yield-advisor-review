"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildEngineInputFromScenarioDefaults = buildEngineInputFromScenarioDefaults;
exports.buildEngineInputFromEditableInputs = buildEngineInputFromEditableInputs;
exports.enforceScenarioLimit = enforceScenarioLimit;
exports.validateSelectedScenarioIds = validateSelectedScenarioIds;
exports.createInitialScenarioSandboxState = createInitialScenarioSandboxState;
exports.setActiveScenario = setActiveScenario;
exports.toggleScenarioSelection = toggleScenarioSelection;
exports.updateScenarioInputs = updateScenarioInputs;
exports.resetScenarioToDefault = resetScenarioToDefault;
exports.getSelectedScenarioRuntimeRows = getSelectedScenarioRuntimeRows;
const deterministicEngine_1 = require("./deterministicEngine");
const schemaTypes_1 = require("./schemaTypes");
const validation_1 = require("./validation");
function cloneInputs(input) {
    return {
        ...input,
        coverage: { ...input.coverage }
    };
}
function inputsEqual(a, b) {
    return (a.population_n === b.population_n &&
        a.uplift === b.uplift &&
        a.program_cost_pmpy === b.program_cost_pmpy &&
        a.coverage.Low === b.coverage.Low &&
        a.coverage.Rising === b.coverage.Rising &&
        a.coverage.High === b.coverage.High &&
        a.q_t_scalar === b.q_t_scalar &&
        a.A_t_scalar === b.A_t_scalar &&
        a.rho_t_scalar === b.rho_t_scalar &&
        a.discount_rate === b.discount_rate &&
        a.time_horizon_years === b.time_horizon_years);
}
function statusFromValidation(validation) {
    if (validation.overall_status === "fail")
        return "invalid";
    if (validation.overall_status === "warning")
        return "warning";
    return "valid";
}
function buildEngineInputFromScenarioDefaults(defaultsFile, scenarioId) {
    const scenario = defaultsFile.scenarios.find((item) => item.scenario_id === scenarioId);
    if (!scenario)
        throw new Error(`Scenario not found: ${scenarioId}`);
    return buildEngineInputFromEditableInputs(defaultsFile, scenario.inputs);
}
function buildEngineInputFromEditableInputs(defaultsFile, inputs) {
    return {
        ...cloneInputs(inputs),
        years: defaultsFile.base_inputs.years,
        tiers: defaultsFile.base_inputs.tiers,
        uplift_multipliers: defaultsFile.base_inputs.uplift_multipliers,
        calculation_mode: "deterministic_local_synthetic"
    };
}
function enforceScenarioLimit(selectedScenarioIds) {
    return selectedScenarioIds.slice(0, schemaTypes_1.MAX_SCENARIOS);
}
function validateSelectedScenarioIds(selectedScenarioIds) {
    return (0, validation_1.validateScenarioCount)(selectedScenarioIds);
}
function createInitialScenarioSandboxState(defaultsFile) {
    const scenarios_by_id = defaultsFile.scenarios.reduce((acc, scenario) => {
        const defaults = cloneInputs(scenario.inputs);
        const engineInput = buildEngineInputFromEditableInputs(defaultsFile, defaults);
        const output = (0, deterministicEngine_1.computeForScenario)(engineInput, false);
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
        max_scenarios: schemaTypes_1.MAX_SCENARIOS,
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
function setActiveScenario(state, scenarioId) {
    if (!state.scenarios_by_id[scenarioId])
        return state;
    return { ...state, active_scenario_id: scenarioId };
}
function toggleScenarioSelection(state, scenarioId) {
    if (!state.scenarios_by_id[scenarioId])
        return state;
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
function updateScenarioInputs(state, defaultsFile, scenarioId, patch) {
    const runtime = state.scenarios_by_id[scenarioId];
    if (!runtime)
        return state;
    const current_inputs = {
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
    const output = (0, deterministicEngine_1.computeForScenario)(engineInput, edited_from_default);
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
function resetScenarioToDefault(state, defaultsFile, scenarioId) {
    const runtime = state.scenarios_by_id[scenarioId];
    if (!runtime)
        return state;
    const current_inputs = cloneInputs(runtime.defaults);
    const engineInput = buildEngineInputFromEditableInputs(defaultsFile, current_inputs);
    const output = (0, deterministicEngine_1.computeForScenario)(engineInput, false);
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
function getSelectedScenarioRuntimeRows(state) {
    return state.selected_scenario_ids
        .map((scenarioId) => state.scenarios_by_id[scenarioId])
        .filter((runtime) => Boolean(runtime));
}
