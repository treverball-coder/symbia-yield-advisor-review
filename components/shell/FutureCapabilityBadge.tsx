type FutureCapabilityBadgeProps = { children: string; tone?: "amber" | "teal" | "neutral" };

export function FutureCapabilityBadge({ children }: FutureCapabilityBadgeProps) {
  return (
    <span className="inline-flex items-center rounded-full border border-sy-borderStrong bg-sy-surface2 px-3 py-1 text-xs font-medium text-sy-muted">
      {children}
    </span>
  );
}
