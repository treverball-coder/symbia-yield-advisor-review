import type { CentralSandboxValidationSummary } from "@/lib/sandbox/schemaTypes";

function safeguardLabel(blocking: boolean): string {
  return blocking ? "protective gate" : "active safeguard";
}

function displayStatus(status: string): string {
  if (status === "fail") return "gated";
  if (status === "warning") return "review";
  return status;
}

export function ValidationDisclosureStatusPanel({ summary }: { summary: CentralSandboxValidationSummary }) {
  return (
    <section className="workbench-panel-tight">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="max-w-3xl text-sm leading-6 text-sy-muted">Aggregates calculation, scenario state, overlay safety, comparison governance, pathway-explanation safety, safeguard scanning, and disclosure completeness.</p>
        </div>
        <span className={summary.overall_status === "pass" ? "status-badge status-badge--blue" : "status-badge status-badge--muted"}>{displayStatus(summary.overall_status)}</span>
      </div>
      <div className="mt-4"><table className="packet-table"><thead><tr><th>Check</th><th>Status</th><th>Safeguard</th><th>What it means</th></tr></thead><tbody>{summary.component_statuses.map((component) => <tr key={component.component_id}><td className="key">{component.label}</td><td><span className={component.status === "pass" ? "status-badge status-badge--blue" : "status-badge status-badge--muted"}>{displayStatus(component.status)}</span></td><td>{safeguardLabel(component.blocking)}</td><td>{component.message}</td></tr>)}</tbody></table></div>
      {summary.fail_closed_reasons.length > 0 ? <div className="mt-5 academic-callout"><p className="font-semibold text-sy-text">Protective safeguard active</p><ul className="mt-2 list-disc space-y-1 pl-5">{summary.fail_closed_reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul></div> : null}
      <p className="mt-3 text-xs leading-5 text-sy-muted">Disclosure labels represented: {summary.required_disclosure_labels.join("; ")}.</p>
    </section>
  );
}
