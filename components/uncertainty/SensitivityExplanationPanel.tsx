type Summary = { what_changed?: string; why_it_changed?: string; changed_pathway_stages?: string[]; reviewer_safe_driver_categories?: string[]; interpretation_copy?: string };
export function SensitivityExplanationPanel({ summary }: { summary?: Summary }) {
  if (!summary) return null;
  return (
    <section className="workbench-panel-tight">
      <p className="readable-label">Sensitivity</p>
      <h2 className="mt-2 text-xl font-semibold text-sy-text">{summary.what_changed}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-sy-muted">{summary.why_it_changed}</p>
      <details className="mt-5 text-sm text-sy-muted">
        <summary className="academic-summary">Show technical notes</summary>
        <div className="mt-4 grid gap-4 md:grid-cols-2"><div><p className="font-semibold text-sy-text">Changed stages</p><ul className="mt-2 space-y-1">{summary.changed_pathway_stages?.map((stage) => <li key={stage}>{stage.replaceAll("_", " ")}</li>)}</ul></div><div><p className="font-semibold text-sy-text">Safe drivers</p><ul className="mt-2 space-y-1">{summary.reviewer_safe_driver_categories?.map((driver) => <li key={driver}>{driver.replaceAll("_", " ")}</li>)}</ul></div></div>
        <p className="mt-4 leading-6">{summary.interpretation_copy}</p>
      </details>
    </section>
  );
}
