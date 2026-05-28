import { StateContextStrip } from "@/components/sandbox/StateContextStrip";
type Packet = { packet_label?: string; includes?: string[]; excludes?: string[] };
type Scenario = { scenario_id: string; scenario_label: string; decision_posture_label?: string; limitations_summary?: string };
type Stage = { display_label: string; plain_language_explanation: string; disclosure_guardrail?: string };
type Trace = { scenario_name?: string; synthetic_population_label?: string; contract_context?: string; data_source_status?: string };

type Props = { packet: Packet; scenarios: Scenario[]; stages: Stage[]; trace?: Trace };

export function ReviewerPacketView({ packet, scenarios, stages, trace }: Props) {
  return (
    <div className="space-y-5">
      <StateContextStrip activeScenario={`Packet example: ${trace?.scenario_name ?? "Scenario A"}`} metric="Packet summary" validation="Boundary set" boundary="Demo only" />
      <section className="workbench-panel-tight">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div><p className="readable-label">Packet status</p><h2 className="mt-2 text-xl font-semibold text-sy-text">{packet.packet_label}</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-sy-muted">A controlled summary for advisor, investor, or operator review. Intended use: review pathway logic, assumptions, limits, and scenario interpretation. Not an audit export, production report, pilot-calibrated evidence packet, or customer-specific recommendation.</p></div>
          <div className="flex flex-wrap gap-2"><span className="status-badge status-badge--blue">controlled summary</span><span className="status-badge status-badge--muted">not audit export</span></div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]">
        <section className="workbench-panel-tight">
          <h3 className="text-lg font-semibold text-sy-text">Scenario summary</h3>
          <div className="mt-4"><table className="packet-table"><thead><tr><th>Scenario</th><th>Posture</th><th>Boundary note</th></tr></thead><tbody>{scenarios.map((scenario) => <tr key={scenario.scenario_id}><td className="key">{scenario.scenario_label}</td><td>{scenario.decision_posture_label?.replaceAll("_", " ")}</td><td>{scenario.limitations_summary}</td></tr>)}</tbody></table></div>
        </section>
        <section className="workbench-panel-tight">
          <h3 className="text-lg font-semibold text-sy-text">Assumption trace summary</h3>
          <dl className="mt-4 grid gap-3 text-sm"><div><dt className="text-sy-faint">Scenario</dt><dd className="font-medium text-sy-text">Packet example: {trace?.scenario_name}</dd></div><div><dt className="text-sy-faint">Population</dt><dd className="font-medium text-sy-text">{trace?.synthetic_population_label}</dd></div><div><dt className="text-sy-faint">Contract</dt><dd className="font-medium text-sy-text">{trace?.contract_context}</dd></div><div><dt className="text-sy-faint">Data</dt><dd className="font-medium text-sy-text">{trace?.data_source_status}</dd></div></dl>
        </section>
      </div>

      <section className="grid gap-5 md:grid-cols-2">
        <div className="workbench-panel-tight"><h3 className="text-lg font-semibold text-sy-text">Includes</h3><ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-sy-muted">{packet.includes?.map((item) => <li key={item}>{item}</li>)}</ul></div>
        <div className="workbench-panel-tight"><h3 className="text-lg font-semibold text-sy-text">Excludes</h3><ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-sy-muted">{packet.excludes?.map((item) => <li key={item}>{item}</li>)}</ul></div>
      </section>

      <section className="workbench-panel-tight">
        <h3 className="text-lg font-semibold text-sy-text">Pathway summary</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">{stages.map((stage) => <div key={stage.display_label} className="workbench-card"><p className="font-semibold text-sy-text">{stage.display_label}</p><p className="mt-2 text-sm leading-6 text-sy-muted">{stage.plain_language_explanation}</p></div>)}</div>
      </section>
    </div>
  );
}
