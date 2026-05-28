import type { ReactNode } from "react";
import { OperatorReadableShell } from "@/components/shell/OperatorReadableShell";
import { ScenarioSandboxProvider } from "@/components/sandbox/ScenarioSandboxProvider";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <ScenarioSandboxProvider>
      <OperatorReadableShell>{children}</OperatorReadableShell>
    </ScenarioSandboxProvider>
  );
}
