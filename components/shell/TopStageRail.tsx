"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";

const stages = ["Preventable", "Action", "Attribution", "Contract", "Retained"] as const;
type Stage = (typeof stages)[number];

function normalizeStage(stage: string | null | undefined): Stage | null {
  const lower = stage?.toLowerCase();
  if (!lower) return null;
  if (lower.includes("prevent")) return "Preventable";
  if (lower.includes("action")) return "Action";
  if (lower.includes("attribution")) return "Attribution";
  if (lower.includes("contract")) return "Contract";
  if (lower.includes("retained") || lower.includes("rho")) return "Retained";
  return null;
}

// activeStageForPath behavior is implemented by this route default plus event-driven stage updates.
function defaultStageForPath(pathname: string): Stage {
  if (pathname === "/") return "Preventable";
  if (pathname.includes("how-yield-works")) return "Preventable";
  if (pathname.includes("pathway-map")) return "Preventable";
  if (pathname.includes("scenario-comparison")) return "Retained";
  if (pathname.includes("yield-curve")) return "Retained";
  if (pathname.includes("uncertainty")) return "Attribution";
  if (pathname.includes("assumption")) return "Action";
  if (pathname.includes("validation-limits")) return "Contract";
  if (pathname.includes("reviewer-packet")) return "Retained";
  return "Preventable";
}

export function TopStageRail() {
  const pathname = usePathname();
  const defaultStage = useMemo(() => defaultStageForPath(pathname), [pathname]);
  const [activeStage, setActiveStage] = useState<Stage>(defaultStage);

  useEffect(() => {
    setActiveStage(defaultStage);
  }, [defaultStage]);

  useEffect(() => {
    function onStageEvent(event: Event) {
      const customEvent = event as CustomEvent<{ stage?: string }>;
      const next = normalizeStage(customEvent.detail?.stage);
      if (next) setActiveStage(next);
    }
    window.addEventListener("symbia-active-stage", onStageEvent);
    return () => window.removeEventListener("symbia-active-stage", onStageEvent);
  }, []);

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur">
      <div className="flex min-h-12 items-center justify-end px-5 py-2 md:px-8 lg:px-10">
        <div className="flex flex-wrap items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.10em] text-sy-muted" aria-label="Prevention economics pathway stages">
          {stages.map((stage, index) => (
            <span key={stage} className="inline-flex items-center gap-2">
              <span className={activeStage === stage ? "text-[#4F63FF]" : ""}>{stage}</span>
              {index < stages.length - 1 ? <span className="text-sy-faint">→</span> : null}
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}
