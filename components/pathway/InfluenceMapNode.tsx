type Node = {
  display_label: string;
  plain_language_explanation?: string;
  disclosure_level?: string;
  guardrail_note?: string;
};

export function InfluenceMapNode({ node, selected = false, onSelect }: { node: Node; selected?: boolean; onSelect?: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left transition ${selected ? "border-sy-text bg-sy-text text-white" : "border-sy-border bg-sy-surface text-sy-text hover:border-sy-borderStrong"} border p-5`}
    >
      <p className="text-base font-semibold">{node.display_label}</p>
      {node.plain_language_explanation && <p className={`mt-2 text-sm leading-6 ${selected ? "text-white/85" : "text-sy-muted"}`}>{node.plain_language_explanation}</p>}
    </button>
  );
}
