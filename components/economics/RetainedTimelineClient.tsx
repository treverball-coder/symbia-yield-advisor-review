"use client";

import { useState } from "react";
import { YieldCurve } from "@/components/economics/YieldCurve";
import { StateContextStrip } from "@/components/sandbox/StateContextStrip";
import { useScenarioSandbox } from "@/components/sandbox/ScenarioSandboxProvider";
import { buildSelectedCurveSeries, CURVE_METRIC_LABELS } from "@/lib/sandbox/curveSeries";
import type { CurveMetric } from "@/lib/sandbox/schemaTypes";
import { formatCompactCurrency, formatRatio } from "@/lib/sandbox/outputFormatters";

const metrics: CurveMetric[] = ["annual_rho_t", "discounted_cumulative_roi", "cumulative_rho_t", "annual_roi"];

export function RetainedTimelineClient() {
  const { state, activeScenario } = useScenarioSandbox();
  const [metric, setMetric] = useState<CurveMetric>("annual_rho_t");
  const series = buildSelectedCurveSeries(state, metric);
  const output = activeScenario.output;
  const final = output?.annual_outputs[output.annual_outputs.length - 1];
  const roiClearsCost = (output?.summary.discounted_cumulative_roi_final ?? 0) >= 1;
  const breakevenHelper = output?.summary.breakeven_year_label === "Not reached"
    ? "Cumulative retained economics do not exceed program cost over the demo horizon."
    : "Cumulative retained economics exceed program cost within the demo horizon.";
  const roiHelper = roiClearsCost
    ? "At or above 1.0× under demo assumptions."
    : "Below 1.0×; retained economics do not clear program cost.";

  return (
    <div className="grid gap-5">
      <StateContextStrip activeScenario={activeScenario.definition.scenario_label} metric={CURVE_METRIC_LABELS[metric]} validation={output?.validation_status.overall_status ?? "unknown"} boundary="Demo only" />
      <section className="workbench-panel-tight">
        <p className="readable-label">Purpose of this page</p>
        <h2 className="mt-2 text-lg font-semibold text-sy-text">Time-horizon interpretation, not another scenario-control page</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-sy-muted">Scenario Yield is where assumptions are edited. This page isolates how selected scenarios behave across time: early signal, mid-horizon accumulation, breakeven, and final retained economics.</p>
      </section>
      <section className="grid gap-4 md:grid-cols-4">
        <div className="workbench-card"><p className="readable-label">Active scenario</p><p className="mt-2 text-xl font-semibold text-sy-text">{activeScenario.definition.scenario_label}</p></div>
        <div className="workbench-card"><p className="readable-label">Breakeven</p><p className="mt-2 text-xl font-semibold text-sy-text">{output?.summary.breakeven_year_label ?? "—"}</p><p className="mt-1 text-xs leading-5 text-sy-muted">{breakevenHelper}</p></div>
        <div className="workbench-card"><p className="readable-label">Final retained</p><p className="mt-2 text-xl font-semibold text-sy-text">{formatCompactCurrency(final?.cumulative_rho_t ?? 0)}</p></div>
        <div className="workbench-card"><p className="readable-label">Discounted ROI</p><p className="mt-2 text-xl font-semibold text-sy-text">{formatRatio(output?.summary.discounted_cumulative_roi_final ?? 0)}×</p><p className="mt-1 text-xs leading-5 text-sy-muted">{roiHelper}</p></div>
      </section>
      <YieldCurve series={series} metric={metric} controls={<label className="flex flex-col gap-1 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-sy-muted">Metric<select value={metric} onChange={(event) => setMetric(event.target.value as CurveMetric)} className="mt-1 border border-sy-border bg-white px-3 py-2 text-sm normal-case tracking-normal text-sy-text">{metrics.map((m) => <option key={m} value={m}>{CURVE_METRIC_LABELS[m]}</option>)}</select></label>} />
      <p className="academic-note">Values reflect the selected scenario from Scenario Yield. This page does not perform a separate model calculation.</p>
    </div>
  );
}
