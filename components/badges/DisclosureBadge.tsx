type DisclosureBadgeProps = {
  children: string;
  tone?: "teal" | "amber" | "neutral";
};

export function DisclosureBadge({ children, tone = "neutral" }: DisclosureBadgeProps) {
  const toneClass = tone === "amber"
    ? "border-sy-borderStrong bg-sy-surface2 text-sy-muted"
    : tone === "teal"
      ? "border-sy-text bg-sy-text text-white"
      : "border-sy-border bg-sy-surface text-sy-muted";

  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${toneClass}`}>
      {children}
    </span>
  );
}
