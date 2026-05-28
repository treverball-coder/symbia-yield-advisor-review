import { DynamicAssumptionLedger } from "@/components/assumptions/DynamicAssumptionLedger";

export default function AssumptionTracePage() {
  return (
    <div className="space-y-8">
      <section className="academic-section">
        <p className="readable-label">Assumption ledger</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-sy-text">Scenario assumption ledger</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-sy-muted">
          A compact ledger of the active synthetic scenario. It shows editable assumptions, locked assumptions, and intentionally excluded mechanics without repeating the scenario-yield page.
        </p>
      </section>
      <DynamicAssumptionLedger />
    </div>
  );
}
