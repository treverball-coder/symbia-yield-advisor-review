"use client";

import type { ReactNode } from "react";
import { CURVE_METRIC_LABELS, CURVE_METRIC_NOTES } from "@/lib/sandbox/curveSeries";
import type { CurveMetric, CurveSeries } from "@/lib/sandbox/schemaTypes";

type CurvePoint = { year: number; median: number; lower: number; upper: number };
type SignalMarker = { year: number; label: string; explanation: string };
type Retained = { summary_label?: string; display_value_label?: string; synthetic_interval_label?: string; time_horizon_label?: string; curve_points?: CurvePoint[]; signal_markers?: SignalMarker[]; limitations?: string };

const lineStyles = ["", "7 5", "2 4", "10 4 2 4", "1 6", "14 4"];
function strokeForSeries(item: CurveSeries, index: number) { if (item.active) return "#4F63FF"; if (item.scenario_id === "baseline") return "#111111"; return ["#6B7280", "#7C8491", "#9CA3AF", "#4B5563", "#8A8F98"][index % 5]; }
function opacityForSeries(item: CurveSeries) { return item.active || item.scenario_id === "baseline" ? 1 : 0.68; }

function makePath(points: { x: number; y: number }[]) { return points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" "); }
function makeBandPath(upper: { x: number; y: number }[], lower: { x: number; y: number }[]) { return `${makePath(upper)} ${lower.slice().reverse().map((point) => `L ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ")} Z`; }
function formatAxisValue(value: number, metric?: CurveMetric) { if (metric === "annual_roi" || metric === "discounted_cumulative_roi") return `${value.toFixed(1)}×`; if (Math.abs(value) >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`; if (Math.abs(value) >= 1_000) return `$${Math.round(value / 1_000)}K`; return `$${Math.round(value)}`; }

function staticToSeries(retained?: Retained): CurveSeries[] {
  const points = retained?.curve_points ?? [{ year: 0, median: 0, lower: 0, upper: 0 }, { year: 1, median: 0.3, lower: 0.1, upper: 0.6 }, { year: 5, median: 2.1, lower: 1.3, upper: 3.1 }, { year: 10, median: 4.0, lower: 2.8, upper: 5.0 }];
  return [{ scenario_id: "static", scenario_label: retained?.summary_label ?? "Illustrative", active: true, edited: false, metric: "cumulative_rho_t", points: points.map((point) => ({ year: point.year, value: point.median, lower: point.lower, upper: point.upper })) }];
}

function scaleSeries(series: CurveSeries[]) {
  const width = 760; const height = 300; const padX = 56; const padY = 34;
  const allPoints = series.flatMap((item) => item.points.flatMap((point) => [point.value, point.lower ?? point.value, point.upper ?? point.value]).map((value) => ({ year: 0, value })));
  const maxYear = Math.max(...series.flatMap((item) => item.points.map((point) => point.year)), 10);
  const values = allPoints.map((point) => point.value);
  const maxValue = Math.max(...values, 1); const minValue = Math.min(...values, 0); const range = Math.max(maxValue - minValue, 1);
  const map = (year: number, value: number) => ({ x: padX + (year / maxYear) * (width - padX * 2), y: height - padY - ((value - minValue) / range) * (height - padY * 2) });
  return { width, height, maxYear, maxValue, minValue, map };
}

function csvForSeries(series: CurveSeries[], metric: CurveMetric) {
  const rows = ["scenario_id,scenario_label,metric,year,value,lower,upper"];
  series.forEach((item) => item.points.forEach((point) => rows.push([item.scenario_id, item.scenario_label, metric, point.year, point.value, point.lower ?? "", point.upper ?? ""].join(","))));
  return rows.join("\n");
}
function downloadText(filename: string, text: string, mime = "text/csv") {
  const blob = new Blob([text], { type: mime }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
}

export function YieldCurve({ retained, series, metric = "annual_rho_t", compact = false, controls }: { retained?: Retained; series?: CurveSeries[]; metric?: CurveMetric; compact?: boolean; controls?: ReactNode }) {
  const activeSeries = series?.length ? series : staticToSeries(retained);
  const scaled = scaleSeries(activeSeries);
  const isDynamic = Boolean(series?.length);
  const active = activeSeries.find((item) => item.active) ?? activeSeries[0];

  return (
    <section className={compact ? "chart-packet" : "chart-packet"}>
      <div className="chart-packet__header">
        <div>
          <p className="readable-label">Retained economics over time</p>
          <h2 className="mt-2 text-xl font-semibold text-sy-text">{isDynamic ? CURVE_METRIC_LABELS[metric] : "Illustrative retained curve"}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-sy-muted">{isDynamic ? CURVE_METRIC_NOTES[metric] : "A static demo curve restores the economic signal without implying live recalculation."}</p>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          {controls}
          {isDynamic ? <button type="button" onClick={() => downloadText(`symbia-yield-${metric}.csv`, csvForSeries(activeSeries, metric))} className="readable-muted-link">Download chart CSV</button> : null}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" aria-label="Curve legend">{activeSeries.map((item, index) => <span key={item.scenario_id} className="compact-pill"><svg width="34" height="8" aria-hidden="true"><line x1="0" x2="34" y1="4" y2="4" stroke={strokeForSeries(item, index)} strokeWidth={item.active ? 3 : 2} strokeDasharray={lineStyles[index % lineStyles.length]} opacity={opacityForSeries(item)} /></svg>{item.scenario_label}{item.edited ? " · edited" : ""}</span>)}</div>
      <div className="chart-packet__body min-w-0 overflow-visible">
        <svg viewBox={`0 0 ${scaled.width} ${scaled.height}`} className={compact ? "h-[250px] w-full overflow-visible" : "h-[300px] w-full overflow-visible"} role="img" aria-label="Demo retained economics curve">
          {[0.25, 0.5, 0.75].map((fraction) => <line key={fraction} x1="56" x2={scaled.width - 56} y1={34 + (scaled.height - 68) * fraction} y2={34 + (scaled.height - 68) * fraction} stroke="#E5E7EB" strokeWidth="1" />)}
          {[0, 2, 4, 6, 8, 10].map((year) => { const x = 56 + (year / 10) * (scaled.width - 112); return <line key={year} x1={x} x2={x} y1="34" y2={scaled.height - 34} stroke="#F3F4F6" strokeWidth="1" />; })}
          {[0, 0.5, 1].map((fraction) => { const value = scaled.minValue + (scaled.maxValue - scaled.minValue) * (1 - fraction); const y = 34 + (scaled.height - 68) * fraction; return <text key={fraction} x="4" y={y + 4} className="fill-sy-muted text-[11px]">{formatAxisValue(value, metric)}</text>; })}
          {active && active.points.some((point) => point.lower !== undefined && point.upper !== undefined) ? <path d={makeBandPath(active.points.map((point) => scaled.map(point.year, point.upper ?? point.value)), active.points.map((point) => scaled.map(point.year, point.lower ?? point.value)))} fill="#4F63FF" opacity="0.10" /> : null}
          {activeSeries.map((item, index) => { const points = item.points.map((point) => scaled.map(point.year, point.value)); return <path key={item.scenario_id} d={makePath(points)} fill="none" stroke={strokeForSeries(item, index)} strokeWidth={item.active ? 3 : 2} strokeDasharray={lineStyles[index % lineStyles.length]} strokeOpacity={opacityForSeries(item)} strokeLinecap="round" strokeLinejoin="round" />; })}
          {activeSeries.map((item) => item.points.map((point) => { const p = scaled.map(point.year, point.value); return <circle key={`${item.scenario_id}-${point.year}`} cx={p.x} cy={p.y} r={item.active ? 4 : 3} fill="#FFFFFF" stroke={strokeForSeries(item, activeSeries.findIndex((s) => s.scenario_id === item.scenario_id))} strokeWidth={item.active ? 1.5 : 1}><title>{`${item.scenario_label} · Year ${point.year} · ${CURVE_METRIC_LABELS[metric]}: ${formatAxisValue(point.value, metric)}`}</title></circle>; }))}
          {[0, 1, 5, 10].map((year) => { const x = 56 + (year / 10) * (scaled.width - 112); return <text key={year} x={x} y={scaled.height - 4} textAnchor="middle" className="fill-sy-muted text-[12px]">Y{year}</text>; })}
        </svg>
      </div>
      {isDynamic ? <p className="mt-3 text-xs leading-5 text-sy-muted">Active scenario uses the blue line. The shaded band is shown only for the active scenario to avoid clutter; it is an uncertainty guide from the demo overlay, not live Bayesian inference or pilot-calibrated confidence.</p> : null}
      {retained?.limitations ? <p className="mt-3 text-xs leading-5 text-sy-muted">{retained.limitations}</p> : null}
    </section>
  );
}