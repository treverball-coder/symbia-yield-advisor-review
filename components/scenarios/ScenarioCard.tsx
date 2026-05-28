type Scenario = {
  scenario_id: string;
  scenario_label: string;
  intervention_category_label?: string;
  decision_posture_label?: string;
  validation_maturity_label?: string;
  limitations_summary?: string;
};

type Retained = {
  display_value_label?: string;
  synthetic_interval_label?: string;
  fragility_label?: string;
  benefit_signal_label?: string;
};

export function ScenarioCard({ scenario, retained, selected = false, onSelect }: { scenario: Scenario; retained?: Retained; selected?: boolean; onSelect?: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full border-t border-b px-0 py-3 text-left transition ${selected ? "border-sy-text bg-sy-surface2" : "border-sy-border bg-transparent hover:border-sy-borderStrong"}`}
    >
      <div className="grid gap-3 md:grid-cols-[1fr_160px_160px] md:items-start">
        <div>
          <p className="font-sans text-sm font-semibold text-sy-text">{scenario.scenario_label}</p>
          <p className="mt-1 font-sans text-sm leading-6 text-sy-muted">{scenario.intervention_category_label}</p>
        </div>
        <p className="font-sans text-sm text-sy-muted"><span className="readable-label block">Retained</span>{retained?.display_value_label ?? "synthetic"}</p>
        <p className="font-sans text-sm text-sy-muted"><span className="readable-label block">Fragility</span>{retained?.fragility_label ?? "reviewer-safe"}</p>
      </div>
    </button>
  );
}
