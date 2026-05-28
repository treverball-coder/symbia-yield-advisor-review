import demoData from "@/data/reviewer-safe/demo-data.json";

type PageScaffoldProps = {
  title: string;
  purpose: string;
  nextBuild: string;
};

export function PageScaffold({ title, purpose, nextBuild }: PageScaffoldProps) {
  const status = demoData.validation_maturity.current_display_label;
  const protectedNotice = demoData.disclosure_guardrails.protected_exclusion_notice;

  return (
    <section className="space-y-8">
      <div className="max-w-3xl space-y-4">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
            {status}
          </span>
          <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            Local demo data only
          </span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950">{title}</h1>
        <p className="text-base leading-7 text-slate-700">{purpose}</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Demo surface placeholder</p>
        <p className="mt-3 text-lg font-medium text-slate-950">{nextBuild}</p>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
          This page confirms route structure, global disclosure, and demo posture. Feature-specific components are intentionally bounded.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 text-sm leading-6 text-slate-700">
        <strong className="text-slate-900">Disclosure reminder:</strong> {protectedNotice}
      </div>
    </section>
  );
}
