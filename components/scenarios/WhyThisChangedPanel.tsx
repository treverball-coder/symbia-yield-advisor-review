type Summary = {
  what_changed?: string;
  why_it_changed?: string;
  changed_pathway_stages?: string[];
  reviewer_safe_driver_categories?: string[];
  robustness_or_fragility?: string;
  interpretation_copy?: string;
};

export function WhyThisChangedPanel({ summary }: { summary?: Summary }) {
  if (!summary) return null;

  return (
    <section className="academic-section">
      <p className="readable-label">Why this changed</p>
      <h3 className="mt-2 academic-title">{summary.what_changed}</h3>
      <p className="mt-3 font-sans text-base leading-7 text-sy-muted">{summary.why_it_changed}</p>

      <details className="mt-6 border-t border-sy-border pt-4 font-sans text-sm text-sy-muted">
        <summary className="cursor-pointer font-sans font-medium text-sy-text">Show safe driver categories</summary>
        <p className="mt-4 leading-6">{summary.reviewer_safe_driver_categories?.map((driver) => driver.replaceAll("_", " ")).join("; ")}</p>
        <p className="mt-4 leading-6">{summary.interpretation_copy}</p>
      </details>
    </section>
  );
}
