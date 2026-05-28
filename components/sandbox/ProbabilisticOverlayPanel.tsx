import type { ProbabilisticAdapterOutput } from "@/lib/sandbox/schemaTypes";

const categoryLabels: Record<string, string> = { preventable_opportunity: "Preventable", action_emergence: "Action", attribution_visibility: "Attribution", contract_realization: "Contract", program_cost: "Cost", deployment_coverage: "Coverage", time_horizon: "Time" };
function uncertaintyMeaning(label: string) { if (label === "low") return "lower uncertainty"; if (label === "moderate") return "moderate uncertainty"; if (label === "elevated") return "elevated uncertainty"; if (label === "high") return "higher uncertainty"; return label; }
function fragilityMeaning(label: string) { if (label === "stable") return "less fragile"; if (label === "moderate_fragility") return "moderate fragility"; if (label === "fragile") return "more fragile"; return label.replaceAll("_", " "); }

const stageFragility = [
  ["Preventable", "driver"],
  ["Action", "watch"],
  ["Attribution", "fragile"],
  ["Contract", "watch"],
  ["Retained", "sensitive"]
];

export function ProbabilisticOverlayPanel({ overlay }: { overlay: ProbabilisticAdapterOutput }) {
  return (
    <section className="workbench-panel-tight">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="readable-label">Uncertainty context</p>
          <h3 className="mt-2 text-lg font-semibold text-sy-text">Qualitative uncertainty and fragility</h3>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-sy-muted">Lower uncertainty and lower fragility are generally more favorable. These labels are qualitative context, not live Bayesian inference.</p>
        </div>
        <div className="flex flex-wrap gap-2"><span className="status-badge status-badge--muted">{uncertaintyMeaning(overlay.uncertainty.qualitative_label)}</span><span className="status-badge status-badge--blue">{fragilityMeaning(overlay.fragility.fragility_label)}</span></div>
      </div>
      <div className="mt-5 stage-fragility-strip" aria-label="Stage fragility strip">
        {stageFragility.map(([stage, status]) => <div key={stage} className="stage-fragility-item"><strong>{stage}</strong><span>{status}</span></div>)}
      </div>
      <details className="mt-5"><summary className="academic-summary">Show driver categories and interval</summary><div className="mt-4 grid gap-3 md:grid-cols-2"><p className="text-sm leading-6 text-sy-muted"><span className="font-semibold text-sy-text">Interval context:</span> {overlay.retained_interval.synthetic_interval_label}</p><p className="text-sm leading-6 text-sy-muted"><span className="font-semibold text-sy-text">Drivers:</span> {overlay.uncertainty.driver_categories.map((category) => categoryLabels[category] ?? category).join("; ")}</p></div></details>
      <p className="mt-4 text-xs leading-5 text-sy-muted">{overlay.uncertainty.sensitivity_explanation} Production runtime, pilot calibration, and protected internal mechanics remain deferred.</p>
    </section>
  );
}
