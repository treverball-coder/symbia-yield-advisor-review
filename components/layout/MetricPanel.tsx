type MetricPanelProps = {
  label: string;
  value: string;
  helper?: string;
};

export function MetricPanel({ label, value, helper }: MetricPanelProps) {
  return (
    <div className="workbench-card">
      <p className="readable-label">{label}</p>
      <p className="mt-2 text-xl font-semibold tracking-tight text-sy-text">{value}</p>
      {helper && <p className="mt-2 text-xs leading-5 text-sy-muted">{helper}</p>}
    </div>
  );
}
