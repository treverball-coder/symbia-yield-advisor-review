"use client";

import { formatCompactCurrency, formatRatio } from "@/lib/sandbox/outputFormatters";
import type { DynamicScenarioComparisonResult } from "@/lib/sandbox/schemaTypes";

function labelize(value: string): string { return value.replaceAll("_", " "); }
function rowsToCsv(result: DynamicScenarioComparisonResult) {
  const head = "rank,scenario,validation,posture,final_retained,discounted_roi,breakeven,fragility,primary_driver";
  const rows = result.rows.map((r) => [r.synthetic_comparison_order_label, r.scenario_label, r.validation_status, r.edited_status, r.discounted_cumulative_rho_t, r.discounted_cumulative_roi, r.breakeven_year_label, r.fragility_label, r.primary_driver_label].join(","));
  return [head, ...rows].join("\n");
}
function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function DynamicScenarioComparisonTable({ result }: { result: DynamicScenarioComparisonResult }) {
  return (
    <section className="workbench-panel-tight">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="max-w-3xl text-sm leading-6 text-sy-muted">This table updates from local deterministic recalculation. The order is validation-gated and based on {result.comparison_basis_label}; it is not a production recommendation and not production recommendation logic.</p>
        </div>
        <button type="button" onClick={() => downloadText("symbia-yield-comparison.csv", rowsToCsv(result))} className="readable-muted-link">Download comparison CSV</button>
      </div>
      <div className="mt-4"><table className="packet-table"><thead><tr><th>Rank</th><th>Scenario</th><th>Validation</th><th>Posture</th><th>Final retained</th><th>Discounted ROI</th><th>Breakeven</th><th>Fragility</th><th>Primary driver</th></tr></thead><tbody>{result.rows.map((row) => <tr key={row.scenario_id}><td>{row.synthetic_comparison_order_label}</td><td className="key">{row.scenario_label}</td><td><span className={row.validation_status === "pass" ? "status-badge status-badge--blue" : "status-badge status-badge--muted"}>{row.validation_status}</span></td><td>{labelize(row.edited_status)}</td><td className="key">{formatCompactCurrency(row.discounted_cumulative_rho_t)}</td><td>{formatRatio(row.discounted_cumulative_roi)}×</td><td>{row.breakeven_year_label}</td><td>{labelize(row.fragility_label)}</td><td>{row.primary_driver_label}</td></tr>)}</tbody></table></div>
      <p className="mt-3 text-xs leading-5 text-sy-muted">Fragility legend: low = stable across bounded assumptions · moderate = sensitive to one pathway stage · high = output depends heavily on one uncertain stage · not applicable = insufficient comparison signal.</p>
      <p className="mt-2 text-xs leading-5 text-sy-muted">{result.interpretation_note} {result.rows[0]?.conservative_comparison_note ?? "Comparison order only; not production recommendation logic."}</p>
      <div className="mt-4 workbench-panel-tight workbench-surface-subtle"><p className="font-sans font-semibold text-sy-text">How to read this comparison</p><p className="mt-2">The table compares bounded demo scenarios. It does not recommend which program to buy, fund, or deploy. Real-world decisioning requires production architecture, data governance, calibration, and review.</p></div>
    </section>
  );
}
