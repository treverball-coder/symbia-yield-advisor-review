import type { InfluenceMapState, ReviewerSafeInfluenceNode } from "@/lib/sandbox/schemaTypes";

function nodeClass(node: ReviewerSafeInfluenceNode): string {
  if (node.status === "changed_hotspot") return "border-[#4F63FF] bg-white text-[#4F63FF]";
  if (node.status === "changed") return "border-[#4F63FF] bg-white text-[#4F63FF]";
  if (node.status === "hotspot") return "bg-sy-surface2";
  if (node.status === "disabled") return "bg-white opacity-50";
  return "bg-white text-sy-muted";
}
function nodeBadge(node: ReviewerSafeInfluenceNode): string { return node.status.replaceAll("_", " "); }
function inputLabel(key: string): string { return key.replace("program_cost_pmpy", "program cost").replace("q_t_scalar", "action-emergence share").replace("A_t_scalar", "attribution-visible share").replace("rho_t_scalar", "contract-realized share").replaceAll("_", " "); }

export function DynamicInfluenceMapPanel({ state }: { state: InfluenceMapState }) {
  const changedStageLabels = state.nodes
    .filter((node) => state.changed_stage_ids.includes(node.node_id))
    .map((node) => node.display_label);
  return (
    <section className="workbench-panel-tight">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="max-w-3xl text-sm leading-6 text-sy-muted">Changed stages are highlighted in blue. Unchanged stages remain muted. This is an explanation layer, not a protected dependency graph.</p>
        </div>
        <span className="status-badge status-badge--muted">explanation layer</span>
      </div>
      {state.disabled ? <div className="mt-5 academic-callout">{state.disabled_reason ?? "Pathway explanation is gated for the active scenario."}</div> : null}
      <div className="mt-5 grid gap-2 lg:grid-cols-5" aria-label="Changed pathway stages">
        {state.nodes.map((node, index) => (
          <div key={node.node_id} className={`workbench-card ${nodeClass(node)}`}>
            <p className={`readable-label ${state.changed_stage_ids.includes(node.node_id) ? "text-[#4F63FF]" : ""}`}>Stage {index + 1}</p>
            <h4 className="mt-2 text-sm font-semibold">{node.display_label}</h4>
            <span className={state.changed_stage_ids.includes(node.node_id) ? "mt-2 status-badge status-badge--blue" : "mt-2 status-badge status-badge--muted"}>{nodeBadge(node)}</span>
            <p className="mt-2 text-xs leading-5 text-sy-muted">{node.short_explanation}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="workbench-panel-tight workbench-surface-subtle">
          <p className="font-semibold text-sy-text">Changed stages</p>
          <p className="mt-2 text-sm leading-6 text-sy-muted">{changedStageLabels.length > 0 ? changedStageLabels.join(" → ") : "No edited assumptions are currently changing the pathway view."}</p>
          {state.why_changed_messages.length > 0 ? <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-sy-muted">{state.why_changed_messages.map((message) => <li key={`${message.input_key}-${message.affected_stage_id}`}><span className="font-semibold text-sy-text">{inputLabel(message.input_key)} affects {message.affected_stage_label}.</span> {message.safe_explanation}</li>)}</ul> : null}
        </div>
        <div className="workbench-panel-tight workbench-surface-subtle">
          <p className="font-semibold text-sy-text">How to use this</p>
          <p className="mt-2 text-sm leading-6 text-sy-muted">Use this to see whether an edit changes upstream opportunity, action emergence, attribution visibility, contract realization, cost, or output interpretation. It is not a protected dependency graph or production recommendation surface.</p>
        </div>
      </div>
    </section>
  );
}
