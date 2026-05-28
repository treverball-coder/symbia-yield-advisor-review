import { MAX_SCENARIOS, type ScenarioSandboxState } from "@/lib/sandbox/schemaTypes";
import { getSelectedScenarioRuntimeRows } from "@/lib/sandbox/scenarioState";

function compactStatus(value: string): string { return value.replaceAll("_", " "); }

export function ScenarioControlPanel({ state, onToggleScenario, onSetActive, onResetActive }: { state: ScenarioSandboxState; onToggleScenario: (scenarioId: string) => void; onSetActive: (scenarioId: string) => void; onResetActive: () => void }) {
  const rows = Object.values(state.scenarios_by_id);
  const selectedRows = getSelectedScenarioRuntimeRows(state);
  const selectionAtLimit = state.selected_scenario_ids.length >= MAX_SCENARIOS;
  return (
    <div className="control-shell">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-sy-muted">Select up to six scenarios. Choose one active scenario for editing.</p>
        </div>
        <div className="flex items-center gap-2"><span className="status-badge status-badge--muted">{state.selected_scenario_ids.length}/{MAX_SCENARIOS} selected</span><button type="button" onClick={onResetActive} className="readable-muted-link">Reset active</button></div>
      </div>
      <div className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((runtime) => {
          const selected = state.selected_scenario_ids.includes(runtime.definition.scenario_id);
          const activeRow = state.active_scenario_id === runtime.definition.scenario_id;
          const disableSelect = !selected && selectionAtLimit;
          const isBaseline = runtime.definition.scenario_id === state.baseline_scenario_id;
          return (
            <div key={runtime.definition.scenario_id} className={activeRow ? "workbench-card-active" : "workbench-card"}>
              <div className="flex items-start justify-between gap-3">
                <label className="flex items-center gap-2 text-sm font-semibold text-sy-text"><input aria-label={`Select ${runtime.definition.scenario_label}`} type="checkbox" checked={selected} disabled={disableSelect || isBaseline} onChange={() => onToggleScenario(runtime.definition.scenario_id)} className="h-4 w-4 accent-[#4F63FF]" />{runtime.definition.scenario_label}</label>
                <button type="button" onClick={() => onSetActive(runtime.definition.scenario_id)} className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4F63FF]">{activeRow ? "Active" : "Edit"}</button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2"><span className="status-badge status-badge--muted">{compactStatus(runtime.edit_status)}</span><span className={runtime.validation_status.overall_status === "pass" ? "status-badge status-badge--blue" : "status-badge status-badge--muted"}>{runtime.validation_status.overall_status}</span></div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs leading-5 text-sy-muted">Selected: {selectedRows.map((runtime) => runtime.definition.scenario_label).join(", ")}. Comparison order is for demo inspection only.</p>
    </div>
  );
}
