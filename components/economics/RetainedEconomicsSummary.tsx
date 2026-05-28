type Retained = {
  summary_label?: string;
  display_value_label?: string;
  synthetic_interval_label?: string;
  benefit_signal_label?: string;
  breakeven_label?: string;
  fragility_label?: string;
  time_horizon_label?: string;
  limitations?: string;
};

export function RetainedEconomicsSummary({ retained }: { retained?: Retained }) {
  return (
    <section className="readable-panel p-6 md:p-8">
      <p className="readable-label">Retained economics</p>
      <h2 className="mt-3 text-2xl font-semibold text-sy-text">{retained?.summary_label ?? "Synthetic retained-economics signal"}</h2>
      <p className="mt-3 max-w-3xl text-base leading-7 text-sy-muted">
        The retained signal is shown as a reviewer-safe curve over time. It is not a live model, production controller output, or pilot-calibrated result.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-sy-border bg-white p-4"><p className="readable-label">Display value</p><p className="mt-2 font-semibold">{retained?.display_value_label ?? "synthetic signal"}</p></div>
        <div className="rounded-2xl border border-sy-border bg-white p-4"><p className="readable-label">Range</p><p className="mt-2 font-semibold">{retained?.synthetic_interval_label ?? "synthetic range"}</p></div>
        <div className="rounded-2xl border border-sy-border bg-white p-4"><p className="readable-label">Breakeven</p><p className="mt-2 font-semibold">{retained?.breakeven_label ?? "deferred"}</p></div>
        <div className="rounded-2xl border border-sy-border bg-white p-4"><p className="readable-label">Fragility</p><p className="mt-2 font-semibold">{retained?.fragility_label ?? "reviewer-safe"}</p></div>
      </div>
      <details className="mt-6 border-t border-sy-border pt-4 text-sm text-sy-muted">
        <summary className="cursor-pointer font-medium text-sy-text">Show interpretation boundary</summary>
        <p className="mt-3 leading-6">{retained?.limitations ?? "Illustrative reviewer-safe output only."}</p>
        <p className="mt-2 leading-6">Horizon: {retained?.time_horizon_label ?? "Synthetic horizon"}.</p>
      </details>
    </section>
  );
}
