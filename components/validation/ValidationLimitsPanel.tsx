export function ValidationLimitsPanel() {
  const active = ["Local scenario recalculation", "Bounded input controls", "Scenario count limited to six", "Deterministic pathway validation", "Qualitative uncertainty overlay", "Comparison and influence displays protected by safeguards"];
  const deferred = ["Production API endpoints", "Real customer data integration", "Pilot-calibrated validation", "Live posterior updating", "Production controller payloads", "Production recommendation logic"];
  return (
    <div className="space-y-5">
      <section className="workbench-panel-tight">
        <p className="readable-label">Current state</p>
        <h2 className="mt-2 text-xl font-semibold text-sy-text">Demonstration sandbox only</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-sy-muted">The sandbox demonstrates pathway structure and local synthetic recalculation. It is not a security-reviewed release, customer-data workflow, production model execution layer, or pilot-calibrated workflow. Current sandbox state: deterministic local calculation with qualitative uncertainty overlays. Probabilistic runtime, posterior updating, and pilot-calibrated confidence are deferred.</p>
      </section>
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="workbench-panel-tight"><div className="flex items-center justify-between gap-3"><p className="readable-label">Active in this sandbox</p><span className="status-badge status-badge--blue">active</span></div><ul className="mt-4 space-y-2 text-sm leading-6 text-sy-muted">{active.map((item) => <li key={item}>• {item}</li>)}</ul></div>
        <div className="workbench-panel-tight"><div className="flex items-center justify-between gap-3"><p className="readable-label">Deferred</p><span className="status-badge status-badge--muted">not active</span></div><ul className="mt-4 space-y-2 text-sm leading-6 text-sy-muted">{deferred.map((item) => <li key={item}>• {item}</li>)}</ul></div>
      </section>
      <section className="workbench-panel-tight workbench-surface-subtle"><p className="font-semibold text-sy-text">How to interpret this page</p><p className="mt-2 text-sm leading-6 text-sy-muted">A passing sandbox check means the local demo is internally coherent under demo assumptions. These limits are intentional: the sandbox demonstrates pathway structure and local calculation, not real-world savings, production deployment, actuarial certification, customer-specific economic certification, or pilot-calibrated validation.</p></section>
    </div>
  );
}
