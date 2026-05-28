"use client";

import { useScenarioSandbox } from "@/components/sandbox/ScenarioSandboxProvider";
import { formatPercent } from "@/lib/sandbox/outputFormatters";
import { StateContextStrip } from "@/components/sandbox/StateContextStrip";

function changed(current: number, def: number) { return Math.abs(current - def) > 1e-9 ? "edited" : "default"; }

export function DynamicAssumptionLedger() {
  const { activeScenario } = useScenarioSandbox();
  const current = activeScenario.current_inputs;
  const defaults = activeScenario.defaults;
  const rows = [
    ["Population size evaluated", Math.round(current.population_n).toLocaleString(), Math.round(defaults.population_n).toLocaleString(), changed(current.population_n, defaults.population_n)],
    ["Intervention effect strength", formatPercent(current.uplift), formatPercent(defaults.uplift), changed(current.uplift, defaults.uplift)],
    ["Program cost PMPY", `$${Math.round(current.program_cost_pmpy)}`, `$${Math.round(defaults.program_cost_pmpy)}`, changed(current.program_cost_pmpy, defaults.program_cost_pmpy)],
    ["Coverage: Low", formatPercent(current.coverage.Low), formatPercent(defaults.coverage.Low), changed(current.coverage.Low, defaults.coverage.Low)],
    ["Coverage: Rising", formatPercent(current.coverage.Rising), formatPercent(defaults.coverage.Rising), changed(current.coverage.Rising, defaults.coverage.Rising)],
    ["Coverage: High", formatPercent(current.coverage.High), formatPercent(defaults.coverage.High), changed(current.coverage.High, defaults.coverage.High)],
    ["Action-emergence share", formatPercent(current.q_t_scalar), formatPercent(defaults.q_t_scalar), changed(current.q_t_scalar, defaults.q_t_scalar)],
    ["Attribution-visible share", formatPercent(current.A_t_scalar), formatPercent(defaults.A_t_scalar), changed(current.A_t_scalar, defaults.A_t_scalar)],
    ["Contract-realized share", formatPercent(current.rho_t_scalar), formatPercent(defaults.rho_t_scalar), changed(current.rho_t_scalar, defaults.rho_t_scalar)],
    ["Discount rate", formatPercent(current.discount_rate), formatPercent(defaults.discount_rate), changed(current.discount_rate, defaults.discount_rate)]
  ];

  const editedCount = rows.filter((row) => row[3] === "edited").length;

  return (
    <div className="space-y-5">
      <StateContextStrip activeScenario={activeScenario.definition.scenario_label} metric="Assumption ledger" validation={activeScenario.validation_status.overall_status} boundary="Demo only" />
      <section className="workbench-panel-tight">
        <p className="readable-label">Active scenario</p>
        <h2 className="mt-2 text-xl font-semibold text-sy-text">{activeScenario.definition.scenario_label}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-sy-muted">This ledger shows the active demo scenario, including current values, defaults, and whether any editable assumptions differ from default. It avoids protected priors, posterior references, formulas, weights, and traceability internals.</p>
      </section>
      <section className="workbench-panel-tight">
        <div className="flex items-center justify-between gap-3"><p className="readable-label">Editable assumption ledger</p><span className={editedCount > 0 ? "status-badge status-badge--blue" : "status-badge status-badge--muted"}>{editedCount > 0 ? `${editedCount} edited` : "all default"}</span></div>
        <div className="mt-4">
          <table className="packet-table"><thead><tr><th>Assumption</th><th>Current</th><th>Default</th><th>Status</th></tr></thead><tbody>{rows.map(([label, currentValue, defaultValue, status]) => <tr key={label} className={status === "edited" ? "bg-[rgba(79,99,255,0.04)]" : undefined}><td className="key">{label}</td><td>{currentValue}</td><td>{defaultValue}</td><td><span className={status === "edited" ? "status-badge status-badge--blue" : "status-badge status-badge--muted"}>{status}</span></td></tr>)}</tbody></table>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <div className="workbench-panel-tight"><p className="font-semibold text-sy-text">Locked in this demo</p><p className="mt-2 text-sm leading-6 text-sy-muted">Tier shares, PMPM base, PCF, elasticity, uplift multipliers, and time horizon remain fixed to preserve a stable sandbox demonstration.</p></div>
        <div className="workbench-panel-tight"><p className="font-semibold text-sy-text">Excluded</p><p className="mt-2 text-sm leading-6 text-sy-muted">No protected priors, posterior lineage, compression rules, traceability internals, real customer data, production APIs, or production recommendation logic.</p></div>
      </section>
    </div>
  );
}
