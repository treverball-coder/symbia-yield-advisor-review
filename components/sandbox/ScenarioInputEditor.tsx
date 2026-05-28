import type { CoverageByTier, ScenarioEditableInputs, ScenarioInputPatch, TierInput, ValidationStatus } from "@/lib/sandbox/schemaTypes";
import { ScenarioValidationStatus } from "./ScenarioValidationStatus";

const pathwayControls: Array<{ key: keyof Pick<ScenarioEditableInputs, "q_t_scalar" | "A_t_scalar" | "rho_t_scalar">; label: string; helper: string }> = [
  { key: "q_t_scalar", label: "Action-emergence share", helper: "Portion of opportunity that becomes actionable." },
  { key: "A_t_scalar", label: "Attribution-visible share", helper: "Portion that remains visible enough to attribute." },
  { key: "rho_t_scalar", label: "Contract-realized share", helper: "Portion that survives contract realization." }
];
const tiers: Array<keyof CoverageByTier> = ["Low", "Rising", "High"];

function boundedNumber(value: number, min: number, max: number) { return Math.max(min, Math.min(max, value)); }
function formatPct(value: number) { return `${Math.round(value * 100)}%`; }
function parsePct(value: string) { const n = Number(value); return Number.isFinite(n) ? boundedNumber(n / 100, 0, 1) : 0; }
function tierCount(population: number, tiersInput: TierInput[], tier: keyof CoverageByTier) { const share = tiersInput.find((item) => item.tier === tier)?.share ?? 0; return Math.round(population * share); }
function treatedCount(population: number, tiersInput: TierInput[], tier: keyof CoverageByTier, coverage: number) { return Math.round(tierCount(population, tiersInput, tier) * coverage); }

function PercentControl({ label, helper, value, onChange, step = 0.01, countText }: { label: string; helper: string; value: number; onChange: (next: number) => void; step?: number; countText?: string }) {
  return (
    <div className="control-row">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="control-row-label">{label}</p>
          <p className="control-row-help">{helper}</p>
          {countText ? <p className="mt-1 text-[11px] text-sy-faint">{countText}</p> : null}
        </div>
        <input className="control-value-input" type="number" min={0} max={100} step={step * 100} value={Math.round(value * 100)} onChange={(event) => onChange(parsePct(event.target.value))} aria-label={`${label} percent`} />
      </div>
      <input className="academic-input mt-2" type="range" min={0} max={1} step={step} value={Number.isFinite(value) ? value : 0} onChange={(event) => onChange(Number(event.target.value))} />
    </div>
  );
}

export function ScenarioInputEditor({ inputs, defaults, validation, editedFromDefault, onPatch, onReset, tiersInput }: { inputs: ScenarioEditableInputs; defaults: ScenarioEditableInputs; validation: ValidationStatus; editedFromDefault: boolean; onPatch: (patch: ScenarioInputPatch) => void; onReset: () => void; tiersInput: TierInput[] }) {
  return (
    <div className="control-shell">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="max-w-3xl text-sm leading-6 text-sy-muted">Edits apply only to the active scenario. Coverage means the share of a risk tier receiving the intervention.</p>
        </div>
        <button type="button" onClick={onReset} className="readable-muted-link" disabled={!editedFromDefault}>Reset to default</button>
      </div>

      <div className="mt-4 input-control-grid">
        <section className="input-control-group">
          <p className="input-control-group__title">Scenario definition</p>
          <div className="control-row">
            <div className="flex items-start justify-between gap-3"><div><p className="control-row-label">Population size evaluated</p><p className="control-row-help">Scales demo dollar outputs; not customer data.</p></div><input className="control-value-input" type="number" min={1000} max={100000} step={1000} value={Math.round(inputs.population_n)} onChange={(event) => onPatch({ population_n: boundedNumber(Number(event.target.value), 1000, 100000) })} /></div>
            <input className="academic-input mt-2" type="range" min={1000} max={100000} step={1000} value={Number.isFinite(inputs.population_n) ? inputs.population_n : 10000} onChange={(event) => onPatch({ population_n: Number(event.target.value) })} />
          </div>
          <PercentControl label="Intervention effect strength" helper="Uplift from the specified intervention or intervention set." value={Number(inputs.uplift)} onChange={(next) => onPatch({ uplift: next })} />
          <div className="control-row">
            <div className="flex items-start justify-between gap-3"><div><p className="control-row-label">Program cost PMPY</p><p className="control-row-help">Annual cost per treated member.</p></div><input className="control-value-input" type="number" min={0} max={500} step={5} value={Math.round(inputs.program_cost_pmpy)} onChange={(event) => onPatch({ program_cost_pmpy: boundedNumber(Number(event.target.value), 0, 500) })} /></div>
            <input className="academic-input mt-2" type="range" min={0} max={500} step={5} value={Number.isFinite(inputs.program_cost_pmpy) ? inputs.program_cost_pmpy : 0} onChange={(event) => onPatch({ program_cost_pmpy: Number(event.target.value) })} />
          </div>
        </section>

        <section className="input-control-group">
          <p className="input-control-group__title">Pathway filters</p>
          {pathwayControls.map((control) => <PercentControl key={control.key} label={control.label} helper={control.helper} value={Number(inputs[control.key])} onChange={(next) => onPatch({ [control.key]: next } as ScenarioInputPatch)} />)}
          <PercentControl label="Discount rate" helper="Display assumption for discounted outputs." value={Number(inputs.discount_rate)} step={0.01} onChange={(next) => onPatch({ discount_rate: next })} />
        </section>

        <section className="input-control-group">
          <p className="input-control-group__title">Coverage</p>
          {tiers.map((tier) => {
            const tierN = tierCount(inputs.population_n, tiersInput, tier);
            const treatedN = treatedCount(inputs.population_n, tiersInput, tier, inputs.coverage[tier]);
            return <PercentControl key={tier} label={`${tier} risk`} helper={`${formatPct(inputs.coverage[tier])} of ${tierN.toLocaleString()} people.`} countText={`${treatedN.toLocaleString()} people receiving the intervention`} value={inputs.coverage[tier]} step={0.05} onChange={(next) => onPatch({ coverage: { [tier]: next } })} />;
          })}
        </section>
      </div>

      <p className="mt-3 text-xs leading-5 text-sy-muted">Edit status: <span className={editedFromDefault ? "status-badge status-badge--blue" : "status-badge status-badge--muted"}>{editedFromDefault ? "edited" : "default"}</span> Default population is {Math.round(defaults.population_n).toLocaleString()}; default uplift is {Math.round(defaults.uplift * 100)}%; default cost is ${Math.round(defaults.program_cost_pmpy)} PMPY.</p>
      <div className="mt-4"><ScenarioValidationStatus validation={validation} /></div>
    </div>
  );
}
