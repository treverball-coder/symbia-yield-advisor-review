export function NotationLegend({ compact = false }: { compact?: boolean }) {
  const rows = [
    ["ΔCₜ", "gross preventable opportunity", "what may be economically preventable before downstream filters"],
    ["qₜ", "action emergence", "what portion becomes actionable in the modeled pathway"],
    ["Aₜ", "attribution-visible effect", "what remains visible enough to attribute"],
    ["ρₜ", "retained / realized economics", "what survives contract realization"],
    ["ROI", "return on investment", "retained economics relative to program cost"]
  ];
  return (
    <details className={compact ? "py-3" : "academic-section"} aria-label="Notation legend">
      <summary className="academic-summary">Stage notation reference</summary>
      <div className="mt-3 overflow-x-auto">
        <table className="academic-table min-w-[680px]"><thead><tr><th>Symbol</th><th>Plain-language meaning</th><th>Why it matters</th></tr></thead><tbody>{rows.map(([symbol, meaning, note]) => <tr key={symbol}><td className="academic-data">{symbol}</td><td>{meaning}</td><td>{note}</td></tr>)}</tbody></table>
      </div>
      <p className="academic-note">Symbols are optional reference terms. Operator-facing explanations use plain language first.</p>
    </details>
  );
}
