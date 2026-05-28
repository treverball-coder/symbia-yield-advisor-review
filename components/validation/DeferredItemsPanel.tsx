export function DeferredItemsPanel({ items }: { items: string[] }) {
  return (
    <section className="readable-panel p-6">
      <p className="readable-label">Deferred production capabilities</p>
      <h2 className="mt-3 text-2xl font-semibold text-sy-text">Not active in this sandbox</h2>
      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <div key={item} className="readable-card bg-sy-surface2 p-4 text-sm font-medium text-sy-text">{item}</div>
        ))}
      </div>
    </section>
  );
}
