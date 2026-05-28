import { ValidationLimitsPanel } from "@/components/validation/ValidationLimitsPanel";

export default function ValidationLimitsPage() {
  return (
    <div className="space-y-8">
      <section className="py-4">
        <p className="readable-label">Validation maturity · production boundary</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-sy-text">Validation & limits</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-sy-muted">This page states what the sandbox is allowed to demonstrate and what remains deferred before any production, pilot, or customer-data workflow.</p>
      </section>
      <ValidationLimitsPanel />
    </div>
  );
}
