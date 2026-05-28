type StageChipProps = {
  code: string;
  label: string;
  active?: boolean;
  showCode?: boolean;
};

export function StageChip({ code, label, active = false, showCode = false }: StageChipProps) {
  return (
    <span className={["inline-flex items-center gap-2 border-b px-1 py-1 text-xs", active ? "border-sy-text text-sy-text" : "border-sy-border text-sy-muted"].join(" ")}> 
      {showCode && <span className="font-mono text-[10px] uppercase tracking-[0.14em] opacity-70">{code}</span>}
      <span className="font-medium">{label}</span>
    </span>
  );
}
