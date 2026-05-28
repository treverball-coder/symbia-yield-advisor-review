type Trace = {
  scenario_name?: string;
  synthetic_population_label?: string;
  intervention_category_label?: string;
  time_horizon?: string;
  contract_context?: string;
  deployment_coverage?: string;
  model_version?: string;
  data_source_status?: string;
  synthetic_demo_status?: string;
  limitation_notes?: string[];
};

const fields: [keyof Trace, string][] = [
  ["synthetic_population_label", "Synthetic population"],
  ["intervention_category_label", "Intervention category"],
  ["contract_context", "Contract context"],
  ["deployment_coverage", "Deployment / coverage"],
  ["time_horizon", "Time horizon"],
  ["model_version", "Model version"],
  ["data_source_status", "Data status"],
  ["synthetic_demo_status", "Demo status"]
];

export function AssumptionTracePanel({ trace }: { trace: Trace }) {
  return (
    <section className="readable-panel p-6">
      <p className="readable-label">Reviewer-safe scenario context</p>
      <h2 className="mt-3 text-2xl font-semibold text-sy-text">{trace.scenario_name}</h2>
      <p className="mt-3 max-w-3xl text-base leading-7 text-sy-muted">
        This is a scenario-context ledger. It is not protected model lineage and does not include priors, posterior references, formulas, weights, or traceability internals.
      </p>
      <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {fields.map(([key, label]) => (
          <div key={key} className="readable-card p-4">
            <p className="readable-label">{label}</p>
            <p className="mt-2 text-sm font-medium leading-6 text-sy-text">{trace[key]}</p>
          </div>
        ))}
      </div>
      <details className="mt-6 border-t border-sy-border pt-4 text-sm text-sy-muted">
        <summary className="cursor-pointer font-medium text-sy-text">Show limitations</summary>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {trace.limitation_notes?.map((note) => <li key={note}>{note}</li>)}
        </ul>
      </details>
    </section>
  );
}
