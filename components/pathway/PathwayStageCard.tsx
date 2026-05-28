type Stage = {
  stage_id?: string;
  display_label: string;
  plain_language_explanation: string;
  safe_summary_value?: string;
  uncertainty_status?: string;
  disclosure_guardrail?: string;
};

const shortLabels: Record<string, string> = {
  gross_preventable_opportunity: "Preventable opportunity",
  care_action_emergence: "Action emergence",
  attribution_visible_effect: "Attribution visibility",
  contract_realized_economics: "Contract realization",
  retained_value_roi: "Retained value"
};

export function PathwayStageCard({ stage, index }: { stage: Stage; index: number }) {
  const label = shortLabels[stage.stage_id ?? ""] ?? stage.display_label;

  return (
    <article className="rounded-2xl border border-sy-border bg-white p-5">
      <div className="flex items-center justify-between gap-4">
        <span className="readable-label">Stage {index + 1}</span>
        <span className="text-xs text-sy-faint">safe</span>
      </div>
      <h3 className="mt-4 text-lg font-semibold leading-6 text-sy-text">{label}</h3>
      <p className="mt-3 text-sm leading-6 text-sy-muted">{stage.plain_language_explanation}</p>
      {stage.safe_summary_value && <p className="mt-4 text-sm font-medium text-sy-text">{stage.safe_summary_value}</p>}
      <details className="mt-4 border-t border-sy-border pt-4 text-sm text-sy-muted">
        <summary className="cursor-pointer font-medium text-sy-text">Show technical note</summary>
        <p className="mt-3 leading-6">{stage.disclosure_guardrail ?? "Protected mechanics are not disclosed in this demo."}</p>
        {stage.uncertainty_status && <p className="mt-2">Uncertainty status: {stage.uncertainty_status.replaceAll("_", " ")}.</p>}
      </details>
    </article>
  );
}
