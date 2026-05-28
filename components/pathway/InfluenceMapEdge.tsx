export function InfluenceMapEdge({ label }: { label?: string }) {
  return (
    <div className="hidden items-center justify-center text-xs text-sy-faint md:flex">
      <span className="h-px w-8 bg-sy-borderStrong" />
      {label && <span className="mx-2 whitespace-nowrap">{label}</span>}
      <span className="h-px w-8 bg-sy-borderStrong" />
    </div>
  );
}
