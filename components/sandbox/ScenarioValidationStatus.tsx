import type { ValidationStatus } from "@/lib/sandbox/schemaTypes";

export function ScenarioValidationStatus({ validation }: { validation: ValidationStatus }) {
  const gated = validation.checks.filter((check) => check.status === "fail").length;
  const warnings = validation.checks.filter((check) => check.status === "warning").length;
  const passed = validation.checks.filter((check) => check.status === "pass").length;

  return (
    <div className="py-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="readable-label">Validation</p>
          <p className="mt-2 text-lg font-semibold text-sy-text">{validation.overall_status}</p>
        </div>
        <p className="font-sans text-sm text-sy-muted">{passed} pass · {warnings} warning · {gated} gated</p>
      </div>
      {(validation.errors.length > 0 || validation.warnings.length > 0) && (
        <details className="mt-3 font-sans text-xs leading-5 text-sy-muted">
          <summary className="cursor-pointer font-sans font-semibold text-sy-text">Show validation messages</summary>
          <ul className="mt-2 list-disc space-y-1 pl-4">
            {[...validation.errors, ...validation.warnings].slice(0, 6).map((message) => <li key={message}>{message}</li>)}
          </ul>
        </details>
      )}
    </div>
  );
}
