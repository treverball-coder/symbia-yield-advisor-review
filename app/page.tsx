import Link from "next/link";
import demoData from "@/data/reviewer-safe/demo-data.json";
import { ConnectedPathwayFlow } from "@/components/pathway/ConnectedPathwayFlow";

export default function HomePage() {
  return (
    <div className="workbench-page--narrow space-y-6">
      <section className="page-hero">
        <p className="readable-label">Prevention economics infrastructure</p>
        <h1 className="mt-4 font-semibold text-sy-text">Symbia Yield makes upstream prevention economically legible under value-based contracts.</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-sy-muted">Inspect what must survive action, attribution, contract, and retained-value filters before upstream prevention becomes economically workable.</p>
        <p className="academic-note">Demo sandbox only · local calculation · no live customer data · not pilot-calibrated.</p>
        <div className="mt-6 flex flex-wrap gap-3"><Link href="/pathway-map" className="readable-link">Explore pathway</Link><Link href="/scenario-comparison" className="readable-secondary-link">Compare scenarios</Link><Link href="/validation-limits" className="readable-muted-link">Review limits</Link></div>
      </section>
      <section className="mt-14">
        <p className="readable-label">Pathway preview</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-sy-text">Gross opportunity is not retained value.</h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-sy-muted">Value must emerge into action, remain attribution-visible, and survive contract realization before it can be interpreted as retained economics.</p>
        <div className="mt-5"><ConnectedPathwayFlow stages={demoData.pathway_stages} compact /></div>
      </section>
    </div>
  );
}
