"use client";

import { LocalScenarioSandbox } from "@/components/sandbox/LocalScenarioSandbox";

type Scenario = { scenario_id: string; scenario_label: string };
type Props = { scenarios: Scenario[]; retainedEconomics?: Record<string, unknown>; sensitivitySummaries?: Record<string, unknown> };

export function ScenarioComparisonClient(_props: Props) {
  return <LocalScenarioSandbox />;
}
