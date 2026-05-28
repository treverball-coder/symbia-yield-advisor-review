type Props = { label?: string };

export function UncertaintyBadge({ label = "uncertainty visible" }: Props) {
  return (
    <span className="inline-flex rounded-full border border-sy-border bg-sy-surface px-3 py-1 text-xs font-medium text-sy-muted">
      {label.replaceAll("_", " ")}
    </span>
  );
}
