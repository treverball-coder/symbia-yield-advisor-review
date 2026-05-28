type Stage = {
  stage_id?: string;
  display_label: string;
  plain_language_explanation?: string;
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

function stagePrinciple(stageId?: string) {
  switch (stageId) {
    case "gross_preventable_opportunity": return "What could be economically preventable before downstream filters.";
    case "care_action_emergence": return "What becomes actionable in the modeled pathway.";
    case "attribution_visible_effect": return "What remains visible enough to attribute.";
    case "contract_realized_economics": return "What survives the contract frame.";
    case "retained_value_roi": return "What can be interpreted as retained economics.";
    default: return "Prevention economics pathway stage.";
  }
}

export function ConnectedPathwayFlow({ stages, compact = false }: { stages: Stage[]; compact?: boolean }) {
  return (
    <div className="w-full">
      <div className="hidden items-stretch gap-5 lg:grid lg:grid-cols-5" aria-label="Prevention economics pathway">
        {stages.map((stage, index) => {
          const label = shortLabels[stage.stage_id ?? ""] ?? stage.display_label;
          return (
            <div key={stage.stage_id ?? stage.display_label} className="relative">
              {index > 0 ? <span className="absolute -left-5 top-1/2 -translate-y-1/2 text-sy-borderStrong">→</span> : null}
              <div className={`stage-card-entry flex flex-col justify-between border bg-white px-4 py-4 ${index === 0 ? "is-active" : "border-sy-border"}`}>
                <div>
                  <p className="readable-label">Stage {index + 1}</p>
                  <h3 className="mt-3 text-base font-semibold leading-6 text-sy-text">{label}</h3>
                  {!compact && <p className="mt-3 text-sm leading-6 text-sy-muted">{stagePrinciple(stage.stage_id)}</p>}
                </div>
                {!compact && stage.safe_summary_value ? <p className="mt-4 border-t border-sy-border pt-3 text-sm font-medium text-sy-text">{stage.safe_summary_value}</p> : null}
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-3 lg:hidden">
        {stages.map((stage, index) => {
          const label = shortLabels[stage.stage_id ?? ""] ?? stage.display_label;
          return (
            <div key={stage.stage_id ?? stage.display_label} className="border-t border-sy-border pt-3">
              <p className="readable-label">Stage {index + 1}</p>
              <h3 className="mt-2 text-base font-semibold text-sy-text">{label}</h3>
              {!compact && <p className="mt-2 text-sm leading-6 text-sy-muted">{stagePrinciple(stage.stage_id)}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
