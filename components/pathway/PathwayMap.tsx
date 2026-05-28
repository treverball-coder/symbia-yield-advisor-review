"use client";

import { useEffect, useMemo, useState } from "react";
import { NodeDetailDrawer } from "@/components/pathway/NodeDetailDrawer";
import { ViewModeToggle } from "@/components/pathway/ViewModeToggle";
import { NotationLegend } from "@/components/shell/NotationLegend";

type ViewMode = "operator" | "technical_reviewer";
type Node = { node_id: string; display_label: string; plain_language_explanation?: string; allowed_view_mode?: string[]; disclosure_level?: string; guardrail_note?: string };
type Edge = { source_node_id: string; target_node_id: string; safe_edge_label?: string; allowed_view_mode?: string[] };
type MapData = { nodes: Node[]; edges: Edge[] };

const preferredOrder = ["gross_preventable_opportunity", "care_action_emergence", "attribution_visible_effect", "contract_realized_economics", "retained_value_roi"];
const shortLabels: Record<string, string> = { gross_preventable_opportunity: "Preventable opportunity", care_action_emergence: "Action emergence", attribution_visible_effect: "Attribution visibility", contract_realized_economics: "Contract realization", retained_value_roi: "Retained value" };

export function PathwayMap({ map }: { map: MapData }) {
  const [viewMode, setViewMode] = useState<ViewMode>("operator");
  const [selectedId, setSelectedId] = useState("gross_preventable_opportunity");
  const visibleNodes = useMemo(() => preferredOrder.map((id) => map.nodes.find((node) => node.node_id === id && node.allowed_view_mode?.includes(viewMode))).filter(Boolean) as Node[], [map.nodes, viewMode]);
  const selected = visibleNodes.find((node) => node.node_id === selectedId) ?? visibleNodes[0] ?? map.nodes[0];

  useEffect(() => {
    if (!selected) return;
    window.dispatchEvent(new CustomEvent("symbia-active-stage", { detail: { stage: shortLabels[selected.node_id] ?? selected.display_label } }));
  }, [selected?.node_id]);

  return (
    <div className="space-y-7">
      <section className="py-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div><p className="readable-label">Logic inspection</p><h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-sy-text">Inspect where value is filtered or preserved.</h2><p className="mt-3 max-w-3xl text-base leading-7 text-sy-muted">Select a stage to see operator meaning, directional behavior, sensitivity, and technical boundary. Toggle Technical review for additional structure and exclusions.</p></div>
          <ViewModeToggle value={viewMode} onChange={setViewMode} />
        </div>
      </section>
      {viewMode === "technical_reviewer" ? <NotationLegend compact /> : null}
      <section className="grid gap-7 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="py-4">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><p className="readable-label">Left-to-right pathway</p><span className="text-xs text-sy-muted">Explanation layer · protected mechanics excluded.</span></div>
          <div className="hidden gap-5 lg:grid lg:grid-cols-5">
            {visibleNodes.map((node, index) => {
              const isSelected = node.node_id === selected.node_id;
              return <div key={node.node_id} className="relative">{index > 0 ? <span className="absolute -left-5 top-1/2 -translate-y-1/2 text-sy-borderStrong">→</span> : null}<button type="button" onClick={() => setSelectedId(node.node_id)} className={`min-h-[150px] w-full rounded-[var(--radius-card)] border p-4 text-left transition ${isSelected ? "border-[#4F63FF] bg-white shadow-[inset_0_0_0_1px_rgba(79,99,255,0.12)]" : "border-sy-border bg-white hover:bg-sy-surface2"}`}><p className={`readable-label ${isSelected ? "text-[#4F63FF]" : ""}`}>Stage {index + 1}</p><h3 className={`mt-3 text-base font-semibold leading-6 ${isSelected ? "text-[#4F63FF]" : "text-sy-text"}`}>{shortLabels[node.node_id] ?? node.display_label}</h3><p className="mt-3 text-sm leading-6 text-sy-muted">{node.plain_language_explanation}</p></button></div>;
            })}
          </div>
          <div className="space-y-3 lg:hidden">{visibleNodes.map((node, index) => <button key={node.node_id} type="button" onClick={() => setSelectedId(node.node_id)} className={`w-full rounded-[var(--radius-card)] border p-4 text-left ${node.node_id === selected.node_id ? "border-[#4F63FF] text-[#4F63FF]" : "border-sy-border bg-white"}`}>{index + 1}. {shortLabels[node.node_id] ?? node.display_label}</button>)}</div>
          <details className="mt-8 text-sm text-sy-muted">
            <summary className="academic-summary">Show pathway links and excluded mechanics</summary>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-sy-muted">Pathway links show the allowed stage-to-stage interpretation. They do not disclose formulas, protected weights, source lineage, or dependency logic.</p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">{map.edges.filter((edge) => edge.allowed_view_mode?.includes(viewMode)).slice(0, 6).map((edge) => <p key={`${edge.source_node_id}-${edge.target_node_id}`} className="py-2">{edge.safe_edge_label ?? "links"}: no weights, formulas, or coefficients disclosed.</p>)}</div>
          </details>
        </div>
        {selected ? <NodeDetailDrawer node={selected} viewMode={viewMode} /> : null}
      </section>
    </div>
  );
}
