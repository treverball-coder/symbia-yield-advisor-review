import { RetainedTimelineClient } from "@/components/economics/RetainedTimelineClient";

export default function YieldCurvePage() {
  return (
    <div className="workbench-page--narrow space-y-5">
      <section className="py-4">
        <p className="readable-label">Retained timeline · time-horizon interpretation</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-sy-text">Retained economics over time</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-sy-muted">
          This page isolates the time dimension: how retained value changes across the demo horizon and why prevention economics often depends on when value becomes visible.
        </p>
      </section>
      <RetainedTimelineClient />
    </div>
  );
}
