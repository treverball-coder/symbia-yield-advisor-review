import type { ReactNode } from "react";

export function SafeChartPanel({ title, children, note }: { title: string; children: ReactNode; note?: string }) {
  return (
    <section className="readable-panel p-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="readable-label">Reviewer-safe display</p>
          <h2 className="mt-2 text-xl font-semibold text-sy-text">{title}</h2>
        </div>
        <span className="rounded-full border border-sy-border bg-sy-surface2 px-3 py-1 text-xs text-sy-muted">no live recalculation</span>
      </div>
      <div className="mt-6">{children}</div>
      {note && <p className="mt-5 border-t border-sy-border pt-4 text-sm leading-6 text-sy-muted">{note}</p>}
    </section>
  );
}
