import { formatCompactCurrency, formatPercent, formatRatio } from "@/lib/sandbox/outputFormatters";
import type { ProbabilisticUiAdapterOutput, ProbabilisticUiInterval } from "@/lib/sandbox/probabilisticUiAdapter";

function formatInterval(interval: ProbabilisticUiInterval, kind: "currency" | "ratio") {
  const format = kind === "currency" ? formatCompactCurrency : (value: number) => `${formatRatio(value)}×`;
  return `${format(interval.p05)} / ${format(interval.p50)} / ${format(interval.p95)}`;
}

function BoundaryLabels({ output }: { output: ProbabilisticUiAdapterOutput }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {output.disclosure_labels.map((label) => (
        <span key={label} className="status-badge status-badge--muted">{label}</span>
      ))}
    </div>
  );
}

export function SyntheticProbabilisticRangePanel({ output }: { output: ProbabilisticUiAdapterOutput }) {
  return (
    <section className="workbench-panel-tight">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="workbench-panel-tight workbench-surface-subtle">
          <p className="readable-label">Local deterministic calculation</p>
          <p className="mt-2 text-lg font-semibold text-sy-text">{formatCompactCurrency(output.deterministic_control.retained_economics)}</p>
          <p className="mt-1 text-sm text-sy-muted">Control retained economics value.</p>
          <p className="mt-3 text-lg font-semibold text-sy-text">{formatRatio(output.deterministic_control.roi)}×</p>
          <p className="mt-1 text-sm text-sy-muted">Control ROI multiple.</p>
        </div>
        <div className="workbench-panel-tight workbench-surface-subtle">
          <p className="readable-label">Synthetic probabilistic range</p>
          <p className="mt-2 text-sm leading-6 text-sy-muted">Retained economics p05 / p50 / p95</p>
          <p className="font-semibold text-sy-text">{formatInterval(output.synthetic_probabilistic_range.retained_economics, "currency")}</p>
          <p className="mt-3 text-sm leading-6 text-sy-muted">ROI p05 / p50 / p95</p>
          <p className="font-semibold text-sy-text">{formatInterval(output.synthetic_probabilistic_range.roi, "ratio")}</p>
        </div>
      </div>
      <BoundaryLabels output={output} />
      <p className="mt-4 text-xs leading-5 text-sy-muted">{output.validation_label}. {output.reviewer_safe_display_label}. These ranges are local synthetic interval summaries, not pilot-calibrated evidence.</p>
    </section>
  );
}

export function StageUncertaintyPropagationPanel({ output }: { output: ProbabilisticUiAdapterOutput }) {
  return (
    <section className="workbench-panel-tight">
      <p className="readable-label">Stage uncertainty propagation</p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-sy-muted">Synthetic uncertainty remains separated across the pathway. q_t, A_t, and rho_t are displayed as distinct stage objects.</p>
      <div className="mt-4 overflow-x-auto">
        <table className="packet-table">
          <thead><tr><th>Stage</th><th>Year</th><th>Deterministic control</th><th>p05</th><th>p50</th><th>p95</th></tr></thead>
          <tbody>
            {output.stage_uncertainty_propagation.final_year_stage_ranges.map((stage) => (
              <tr key={stage.stage_id}>
                <td className="key">{stage.stage_id}<br /><span className="text-xs font-normal text-sy-muted">{stage.stage_label}</span></td>
                <td>{stage.year}</td>
                <td>{formatCompactCurrency(stage.deterministic_control_value)}</td>
                <td>{formatCompactCurrency(stage.p05)}</td>
                <td>{formatCompactCurrency(stage.p50)}</td>
                <td>{formatCompactCurrency(stage.p95)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs leading-5 text-sy-muted">Pathway order: {output.stage_uncertainty_propagation.pathway_order.join(" → ")}. Retained economics and ROI remain downstream of rho_t.</p>
    </section>
  );
}

export function SyntheticUncertaintyPosturePanel({ output }: { output: ProbabilisticUiAdapterOutput }) {
  return (
    <section className="workbench-panel-tight">
      <div className="flex flex-wrap gap-2">
        <span className="status-badge status-badge--blue">{output.synthetic_uncertainty_posture.posture}</span>
        <span className="status-badge status-badge--muted">Synthetic only</span>
        <span className="status-badge status-badge--muted">Not pilot-calibrated</span>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="workbench-panel-tight workbench-surface-subtle">
          <p className="readable-label">Positive retained economics</p>
          <p className="mt-2 text-lg font-semibold text-sy-text">{formatPercent(output.synthetic_uncertainty_posture.probability_of_positive_retained_economics)}</p>
          <p className="mt-1 text-sm text-sy-muted">Synthetic probability-style interpretation only.</p>
        </div>
        <div className="workbench-panel-tight workbench-surface-subtle">
          <p className="readable-label">Clears program-cost threshold</p>
          <p className="mt-2 text-lg font-semibold text-sy-text">{formatPercent(output.synthetic_uncertainty_posture.probability_of_clearing_program_cost_threshold)}</p>
          <p className="mt-1 text-sm text-sy-muted">Synthetic threshold interpretation only.</p>
        </div>
      </div>
      <p className="mt-4 text-xs leading-5 text-sy-muted">No production recommendation. No real customer data. Protected mechanics excluded.</p>
    </section>
  );
}
