"use client";

import { useMemo, useState } from "react";
import {
  createInitialScenarioSandboxState,
  resetScenarioToDefault,
  setActiveScenario,
  toggleScenarioSelection,
  updateScenarioInputs
} from "@/lib/sandbox/scenarioState";
import type { ScenarioDefaultsFile, ScenarioInputPatch } from "@/lib/sandbox/schemaTypes";

export function useLocalScenarioRecalculation(defaultsFile: ScenarioDefaultsFile) {
  const initialState = useMemo(() => createInitialScenarioSandboxState(defaultsFile), [defaultsFile]);
  const [state, setState] = useState(initialState);

  const activeScenario = state.scenarios_by_id[state.active_scenario_id];

  return {
    state,
    activeScenario,
    setActiveScenario: (scenarioId: string) => setState((current) => setActiveScenario(current, scenarioId)),
    toggleScenarioSelection: (scenarioId: string) => setState((current) => toggleScenarioSelection(current, scenarioId)),
    updateActiveScenarioInputs: (patch: ScenarioInputPatch) => {
      setState((current) => updateScenarioInputs(current, defaultsFile, current.active_scenario_id, patch));
    },
    resetActiveScenario: () => {
      setState((current) => resetScenarioToDefault(current, defaultsFile, current.active_scenario_id));
    }
  };
}
