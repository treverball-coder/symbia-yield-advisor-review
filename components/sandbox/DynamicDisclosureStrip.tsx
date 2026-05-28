const requiredDisclosureLabels = [
  "Synthetic sandbox",
  "Reviewer-safe",
  "Local calculation only",
  "No live customer data",
  "No production API",
  "Not pilot-calibrated",
  "Not a production recommendation",
  "Protected mechanics excluded",
  "Probabilistic overlay only",
  "Production architecture deferred"
];

export function DynamicDisclosureStrip() {
  return (
    <p className="text-xs leading-5 text-sy-muted" aria-label={requiredDisclosureLabels.join("; ")}>
      Demo sandbox only · local calculation · no live customer data · not pilot-calibrated.
    </p>
  );
}
