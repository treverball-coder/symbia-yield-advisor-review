type Summary = { uncertainty_range_label?: string; qualitative_uncertainty_label?: string; primary_uncertainty_drivers?: string[]; fragility_status?: string; interpretation_copy?: string };
function explainUncertainty(label?: string) { if (label === "low") return "more favorable"; if (label === "moderate") return "manageable"; if (label === "elevated") return "watch item"; if (label === "high") return "less favorable"; return "qualitative only"; }
function explainFragility(value?: string) { const v = value?.replaceAll("_", " ") ?? "not calibrated"; if (value === "stable") return "more favorable"; if (value?.includes("fragility") || value === "fragile") return "watch item"; return v; }
export function UncertaintyPanel({ summary }: { summary?: Summary }) {
  const drivers = summary?.primary_uncertainty_drivers ?? [];
  const stageMap = [
    ["Preventable", drivers.includes("preventable_opportunity") ? "driver" : "context"],
    ["Action", drivers.includes("action_emergence") ? "driver" : "stable"],
    ["Attribution", drivers.includes("attribution_visibility") ? "fragility" : "stable"],
    ["Contract", drivers.includes("contract_realization") ? "watch" : "stable"],
    ["Retained", summary?.fragility_status?.replaceAll("_", " ") ?? "qualitative"]
  ];
  return (
    <section className="workbench-panel-tight">
      <p className="readable-label">Uncertainty</p>
      <h2 className="mt-2 text-xl font-semibold text-sy-text">Where the retained signal is most fragile</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-sy-muted">{summary?.interpretation_copy ?? "Uncertainty is shown qualitatively in this demo."}</p>
      <div className="mt-5 stage-fragility-strip">{stageMap.map(([stage, status]) => <div key={stage} className="stage-fragility-item"><strong>{stage}</strong><span>{status}</span></div>)}</div>
      <div className="mt-5 grid gap-3 md:grid-cols-3"><div><p className="readable-label">Range</p><p className="mt-2 font-medium">{summary?.uncertainty_range_label ?? "Demo range"}</p></div><div><p className="readable-label">Uncertainty</p><p className="mt-2 font-medium">{summary?.qualitative_uncertainty_label?.replaceAll("_", " ") ?? "visible"}</p><p className="mt-1 text-xs text-sy-muted">{explainUncertainty(summary?.qualitative_uncertainty_label)}</p></div><div><p className="readable-label">Fragility</p><p className="mt-2 font-medium">{summary?.fragility_status?.replaceAll("_", " ") ?? "not calibrated"}</p><p className="mt-1 text-xs text-sy-muted">{explainFragility(summary?.fragility_status)}</p></div></div>
      <details className="mt-5 text-sm text-sy-muted"><summary className="academic-summary">Show driver categories</summary><div className="mt-4 flex flex-wrap gap-2">{drivers.map((driver) => <span key={driver} className="compact-pill">{driver.replaceAll("_", " ")}</span>)}</div></details>
    </section>
  );
}
