import { ConnectedPathwayFlow } from "@/components/pathway/ConnectedPathwayFlow";

type Stage = {
  stage_id?: string;
  display_label: string;
  plain_language_explanation: string;
  safe_summary_value?: string;
  uncertainty_status?: string;
  disclosure_guardrail?: string;
};

export function PathwayOverview({ stages }: { stages: Stage[] }) {
  return (
    <div className="space-y-5">
      <section className="py-4">
        <p className="readable-label">Core takeaway</p>
        <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-sy-text">Gross opportunity is not retained value.</h2>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-sy-muted">
          Yield separates the pathway into five ordered stages. Each stage narrows what can become retained economics, which is why a large gross opportunity can still produce a smaller and more conditional retained signal.
        </p>
        <div className="mt-6"><ConnectedPathwayFlow stages={stages} /></div>
        <p className="academic-note">This page is intentionally concise. Use Pathway Map for stage-specific interpretation, sensitivity, and technical detail.</p>
      </section>
    </div>
  );
}
