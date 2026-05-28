import demoData from "@/data/reviewer-safe/demo-data.json";
import { DisclosureBadge } from "@/components/badges/DisclosureBadge";
import { ReviewerPacketView } from "@/components/reviewer-packet/ReviewerPacketView";

export default function ReviewerPacketPage() {
  return (
    <div className="workbench-page--narrow space-y-5">
      <section className="py-4">
        <div className="flex flex-wrap gap-2"><DisclosureBadge tone="teal">Controlled summary</DisclosureBadge><DisclosureBadge>Not an audit export</DisclosureBadge></div>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-sy-text">Demo review packet</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-sy-muted">A controlled summary for advisor, investor, or operator review. It is not production reporting, pilot-calibrated evidence, protected audit export, or a customer-specific recommendation.</p>
      </section>
      <ReviewerPacketView packet={demoData.reviewer_packet} scenarios={demoData.scenarios} stages={demoData.pathway_stages} trace={demoData.assumption_traces.scenario_a} />
    </div>
  );
}
