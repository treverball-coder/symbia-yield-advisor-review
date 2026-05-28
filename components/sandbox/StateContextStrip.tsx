type StateContextStripProps = {
  activeScenario: string;
  metric: string;
  validation: string;
  boundary?: string;
};

export function StateContextStrip({ activeScenario, metric, validation, boundary = "Demo only" }: StateContextStripProps) {
  return (
    <div className="state-strip" aria-label="Current sandbox state">
      <div className="state-strip__item"><span className="state-strip__label">Active scenario</span><span className="state-strip__value">{activeScenario}</span></div>
      <div className="state-strip__item"><span className="state-strip__label">Metric</span><span className="state-strip__value">{metric}</span></div>
      <div className="state-strip__item"><span className="state-strip__label">Validation</span><span className="state-strip__value">{validation}</span></div>
      <div className="state-strip__item"><span className="state-strip__label">Boundary</span><span className="state-strip__value">{boundary}</span></div>
    </div>
  );
}
