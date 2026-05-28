import type { ReactNode } from "react";
import { LeftRail } from "@/components/shell/LeftRail";
import { TopStageRail } from "@/components/shell/TopStageRail";
import { BuildStatusStrip } from "@/components/shell/BuildStatusStrip";

export function OperatorReadableShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-sy-bg text-sy-text">
      <LeftRail />
      <div className="flex min-h-screen flex-col lg:pl-64">
        <TopStageRail />
        <main className="flex-1 px-5 pb-8 pt-5 md:px-8 lg:px-10">
          <div className="mx-auto w-full max-w-[1240px]">{children}</div>
        </main>
        <BuildStatusStrip />
      </div>
    </div>
  );
}
