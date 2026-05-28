import type { ReactNode } from "react";
import { OperatorReadableShell } from "@/components/shell/OperatorReadableShell";

export function ExplorerShell({ children }: { children: ReactNode }) {
  return <OperatorReadableShell>{children}</OperatorReadableShell>;
}
