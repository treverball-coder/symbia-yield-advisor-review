import demoData from "@/data/reviewer-safe/demo-data.json";
import { ScenarioComparisonClient } from "@/components/scenarios/ScenarioComparisonClient";

export default function ScenarioComparisonPage() {
  return (
    <div className="workbench-page space-y-5">
      <section className="py-4">
        <p className="readable-label">Scenario layer · workbench</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-sy-text">Scenario comparison and retained economics</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-sy-muted">Design and compare bounded scenarios to see when prevention economics hold, weaken, or fail to clear retained-value and ROI conditions under action, attribution, contract, and retained-value filters.</p>
      </section>
      <ScenarioComparisonClient scenarios={demoData.scenarios} retainedEconomics={demoData.retained_economics} sensitivitySummaries={demoData.sensitivity_summaries} />
    </div>
  );
}
