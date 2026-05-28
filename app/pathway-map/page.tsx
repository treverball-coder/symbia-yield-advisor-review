import demoData from "@/data/reviewer-safe/demo-data.json";
import { PathwayMap } from "@/components/pathway/PathwayMap";

export default function PathwayMapPage() {
  return (
    <div className="space-y-6">
      <section className="py-4">
        <p className="readable-label">Pathway map · explanation layer</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-sy-text">Stage-level prevention economics map</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-sy-muted">Inspect where value is filtered or preserved. The map explains the economic order of the pathway; it is not the protected dependency graph.</p>
      </section>
      <PathwayMap map={demoData.influence_map_safe} />
    </div>
  );
}
