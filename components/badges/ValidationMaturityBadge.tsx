type Props = {
  status?: string;
  label?: string;
};

export function ValidationMaturityBadge({ status, label }: Props) {
  const display = label ?? status ?? "Reviewer-safe scaffold";
  return (
    <span className="inline-flex rounded-full border border-sy-borderStrong bg-sy-surface2 px-3 py-1 text-xs font-medium text-sy-muted">
      {display.replaceAll("_", " ")}
    </span>
  );
}
