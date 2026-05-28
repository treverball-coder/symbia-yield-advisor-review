import demoData from "@/data/reviewer-safe/demo-data.json";
import { DisclosureBadge } from "@/components/badges/DisclosureBadge";
import { SensitivityExplanationPanel } from "@/components/uncertainty/SensitivityExplanationPanel";
import { UncertaintyPanel } from "@/components/uncertainty/UncertaintyPanel";
import { StateContextStrip } from "@/components/sandbox/StateContextStrip";

export default function UncertaintySensitivityPage() {
  return (
    <div className="workbench-page--narrow space-y-5">
      <section className="py-4">
        <div className="flex flex-wrap gap-2"><DisclosureBadge tone="teal">Uncertainty visible</DisclosureBadge><DisclosureBadge>Safe driver categories</DisclosureBadge></div>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-sy-text">Uncertainty & sensitivity</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-sy-muted">Uncertainty describes how wide or unstable the expected result is. Fragility describes whether retained value depends heavily on one uncertain pathway stage. Lower uncertainty and lower fragility are generally more favorable.</p>
      </section>
      <StateContextStrip activeScenario="Example: Scenario A" metric="Qualitative uncertainty overlay" validation="Qualitative" boundary="Demo only" />
      <UncertaintyPanel summary={demoData.uncertainty_summaries.scenario_a} />
      <SensitivityExplanationPanel summary={demoData.sensitivity_summaries.scenario_a_vs_baseline} />
    </div>
  );
}
