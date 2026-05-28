import demoData from "@/data/reviewer-safe/demo-data.json";
import { PathwayOverview } from "@/components/pathway/PathwayOverview";

export default function HowYieldWorksPage() {
  return (
    <div className="space-y-5">
      <section className="py-4">
        <p className="readable-label">Education layer</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-sy-text">How Yield works</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-sy-muted">This is a conceptual primer that explains the ordered pathway once, then leaves detailed stage inspection to the Pathway Map. Prevention economics starts with gross preventable opportunity, but only retained economics can support an economic decision.</p>
      </section>
      <PathwayOverview stages={demoData.pathway_stages} />
    </div>
  );
}
