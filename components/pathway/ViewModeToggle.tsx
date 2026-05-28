"use client";

type ViewMode = "operator" | "technical_reviewer";
type Props = { value: ViewMode; onChange: (value: ViewMode) => void };

export function ViewModeToggle({ value, onChange }: Props) {
  return (
    <div className="inline-flex border border-sy-border bg-white" aria-label="Pathway detail mode">
      <button type="button" onClick={() => onChange("operator")} className={`px-4 py-2 text-sm ${value === "operator" ? "bg-sy-text text-white" : "text-sy-muted"}`}>Operator</button>
      <button type="button" onClick={() => onChange("technical_reviewer")} className={`border-l border-sy-border px-4 py-2 text-sm ${value === "technical_reviewer" ? "bg-sy-text text-white" : "text-sy-muted"}`}>Technical review</button>
    </div>
  );
}
