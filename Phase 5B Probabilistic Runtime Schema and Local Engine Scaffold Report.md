# Phase 5B Probabilistic Runtime Schema + Local Engine Scaffold Report

**Version:** v0.1  
**Scope:** Schema/scaffold only  
**Baseline:** Symbia Yield Deterministic MVK Workbench Freeze v4M10  
**Status:** Implemented as additive Phase 5B scaffold

## 1. Implementation summary

Phase 5B adds a bounded, local, synthetic probabilistic runtime scaffold beside the frozen deterministic MVK/workbench.

The implementation adds:

- additive TypeScript schemas for probabilistic input, output, stage summaries, scenario summaries, comparison output, validation status, and disclosure status
- a local probabilistic input adapter referencing deterministic inputs without mutation
- a scaffolded probabilistic engine that returns structurally valid placeholder interval summaries
- validation helpers for finite outputs, interval ordering, q/A/rho separation, stage ordering, disclosure flags, protected-field scan, and runtime boundary status
- disclosure helpers enforcing reviewer-safe, synthetic-only, scaffold-only behavior
- comparison scaffold for interval-context comparison only
- JSON defaults and fixture metadata for Phase 5B
- an executable scaffold check script

Phase 5B does **not** implement live Monte Carlo simulation. It prepares the safe schema and runtime boundary for Phase 5C.

## 2. Files added

- `lib/sandbox/probabilisticTypes.ts`
- `lib/sandbox/probabilisticDisclosure.ts`
- `lib/sandbox/probabilisticInputAdapter.ts`
- `lib/sandbox/probabilisticValidation.ts`
- `lib/sandbox/probabilisticEngine.ts`
- `lib/sandbox/probabilisticComparison.ts`
- `data/sandbox/probabilisticDefaults.json`
- `data/sandbox/probabilisticParityFixtures.json`
- `scripts/phase5b-probabilistic-scaffold-check.ts`
- `Phase 5B Probabilistic Runtime Schema and Local Engine Scaffold Report.md`

## 3. Files modified

- `package.json`
  - Added `phase5b:scaffold-check` script.
  - No deterministic runtime logic changed.

- `tsconfig.phase4d.json`
  - Added `scripts/phase5b-probabilistic-scaffold-check.ts` to the compile/check include list.
  - Existing deterministic compile scope remains intact.

No deterministic engine, parity harness, scenario defaults, parity fixtures, probabilistic overlay adapter, UI page, or scenario state files were modified.

## 4. Deterministic protection confirmation

Confirmed unchanged by checksum comparison against the frozen v4M10 baseline:

- `lib/sandbox/deterministicEngine.ts`
- `lib/sandbox/parityHarness.ts`
- `lib/sandbox/validation.ts`
- `lib/sandbox/disclosureGuards.ts`
- `lib/sandbox/probabilisticAdapter.ts`
- `lib/sandbox/schemaTypes.ts`
- `data/sandbox/scenarioDefaults.json`
- `data/sandbox/parityFixtures.json`
- `data/sandbox/syntheticProbabilisticSummaries.json`
- `app/page.tsx`
- `hooks/useLocalScenarioRecalculation.ts`

## 5. Deterministic parity confirmation

Executed:

```bash
npm run phase4d:parity
```

Result:

- all six scenarios passed deterministic fixture parity
- scenario count validation passed
- forbidden-field scan passed

## 6. New probabilistic schema summary

New Phase 5B schema objects include:

- `ProbabilisticEngineInput`
- `ProbabilisticEngineOutput`
- `ScenarioUncertaintyProfile`
- `ScenarioDistributionSummary`
- `StageDistributionSummary`
- `ProbabilisticComparisonOutput`
- `ProbabilisticValidationStatus`
- `ProbabilisticDisclosureStatus`

The schema preserves the required stage order:

```text
DeltaC_t → q_t → A_t → rho_t → retained_economics → ROI
```

The scaffold explicitly marks:

- `scaffold_only: true`
- `full_monte_carlo_runtime: false`
- `synthetic_demo_only: true`
- `local_only: true`
- `pilot_calibrated: false` equivalent via fail-closed disclosure flags
- real/live customer data not allowed via fail-closed disclosure flags
- production API not allowed
- production recommendation not allowed
- protected mechanics excluded

## 7. New probabilistic validation summary

Validation helpers now check:

- seed presence
- bounded synthetic draw count
- time horizon alignment with deterministic control
- scenario identity alignment with deterministic control
- finite stage values
- ordered intervals: `p05 <= p50 <= p95`
- separated stage objects for `DeltaC_t`, `q_t`, `A_t`, `rho_t`, retained economics, and ROI
- care/action → attribution → realization → retained economics ordering
- reviewer-safe disclosure flags
- protected-field scan
- scaffold-only runtime boundary

Executed:

```bash
npm run phase5b:scaffold-check
```

Result:

- all six scenarios passed probabilistic scaffold validation
- protected-field scan passed
- stage separation passed
- disclosure status passed
- scaffold-only status preserved
- full Monte Carlo runtime remains false

## 8. Disclosure guardrail summary

The Phase 5B disclosure status intentionally avoids exposing protected internals and uses fail-closed flags compatible with the existing forbidden-field scanner.

Protected or prohibited items remain excluded:

- protected priors
- posterior lineage
- compression rules
- traceability internals
- protected weights
- factor draws or means
- production controller outputs
- API routes
- server actions
- real customer data
- pilot calibration
- production recommendations

## 9. Notes on checks not used as Phase 5B acceptance

`npm run build` was not completed because the local package does not include installed `node_modules`; `next` was not available in the execution environment.

`npm run phase4m9:final-freeze-interpretation-check` is not a valid Phase 5B acceptance check for the v4M10 default-collapsed freeze because that legacy script expects Phase 4M.9 expanded Scenario Yield containers. Phase 5B did not modify UI/default container behavior.

## 10. Remaining TODOs for Phase 5C

Phase 5C should implement the first bounded seeded synthetic Monte Carlo runtime.

Recommended next work:

1. Replace zero-width placeholder intervals with seeded synthetic draws.
2. Preserve deterministic point values as control references.
3. Add bounded distributions around uplift, q_t, A_t, rho_t, program cost, and cost basis.
4. Preserve stage-level typed objects.
5. Add reproducibility tests for seed behavior.
6. Add interval-width and draw-count QA.
7. Keep all probabilistic displays reviewer-safe and synthetic-only.
8. Do not add UI integration yet unless Phase 5C explicitly scopes it.

## 11. Phase 5B closure statement

Phase 5B is complete as a schema/scaffold phase only. It does not implement live probabilistic runtime, Monte Carlo draws, posterior updating, real-data ingestion, production API behavior, production recommendation logic, or protected-mechanics exposure.
