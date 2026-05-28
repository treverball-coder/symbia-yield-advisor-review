type Scenario = {
  scenario_id: string;
  scenario_label: string;
  scenario_type?: string;
  decision_posture_label?: string;
  validation_maturity_label?: string;
  limitations_summary?: string;
};

export function ScenarioComparisonTable({ scenarios }: { scenarios: Scenario[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="academic-table min-w-[760px]">
        <thead>
          <tr>
            <th>Scenario</th>
            <th>Posture</th>
            <th>Maturity</th>
            <th>Boundary</th>
          </tr>
        </thead>
        <tbody>
          {scenarios.map((scenario) => (
            <tr key={scenario.scenario_id}>
              <td className="academic-data">{scenario.scenario_label}</td>
              <td>{scenario.decision_posture_label?.replaceAll("_", " ")}</td>
              <td>{scenario.validation_maturity_label?.replaceAll("_", " ")}</td>
              <td>{scenario.limitations_summary}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
