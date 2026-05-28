import type { ReactNode } from "react";

export function ScenarioYieldLayout({ sidebar, children }: { sidebar: ReactNode; children: ReactNode }) {
  return (
    <div className="space-y-8">
      <div className="space-y-8">{children}</div>
      <aside className="academic-section" aria-label="Static scenario reference list">
        {sidebar}
      </aside>
    </div>
  );
}
