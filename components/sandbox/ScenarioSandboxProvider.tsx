"use client";

import { createContext, useContext, type ReactNode } from "react";
import scenarioDefaults from "@/data/sandbox/scenarioDefaults.json";
import { useLocalScenarioRecalculation } from "@/hooks/useLocalScenarioRecalculation";
import type { ScenarioDefaultsFile } from "@/lib/sandbox/schemaTypes";

type ScenarioSandboxContextValue = ReturnType<typeof useLocalScenarioRecalculation> & {
  defaultsFile: ScenarioDefaultsFile;
  allowedScenarioIds: string[];
};

const ScenarioSandboxContext = createContext<ScenarioSandboxContextValue | null>(null);

export function ScenarioSandboxProvider({ children }: { children: ReactNode }) {
  const defaultsFile = scenarioDefaults as ScenarioDefaultsFile;
  const sandbox = useLocalScenarioRecalculation(defaultsFile);
  const value: ScenarioSandboxContextValue = {
    ...sandbox,
    defaultsFile,
    allowedScenarioIds: defaultsFile.scenarios.map((scenario) => scenario.scenario_id)
  };

  return <ScenarioSandboxContext.Provider value={value}>{children}</ScenarioSandboxContext.Provider>;
}

export function useScenarioSandbox() {
  const value = useContext(ScenarioSandboxContext);
  if (!value) {
    throw new Error("useScenarioSandbox must be used inside ScenarioSandboxProvider.");
  }
  return value;
}
