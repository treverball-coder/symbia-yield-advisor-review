# Phase 5C Seeded Synthetic Monte Carlo Runtime Report

**Version:** v0.1  
**Scope:** Local seeded synthetic Monte Carlo runtime infrastructure only  
**Baseline:** Symbia Yield Phase 5B Probabilistic Scaffold v0.1  
**Status:** Implemented as bounded Phase 5C runtime scaffold

## 1. Implementation summary

Phase 5C adds a bounded, local, seeded synthetic Monte Carlo runtime beside the deterministic MVK/workbench and inside the Phase 5B probabilistic schema layer.

The implementation adds:

- deterministic pseudo-random utility for reproducible seeded draws
- bounded synthetic distribution utilities
- percentile summary helpers
- finite-number and declared-bound checks
- Phase 5C seeded runtime entrypoint
- Phase 5C runtime defaults JSON
- Phase 5C runtime QA script
- runtime validation support for both Phase 5B scaffold mode and Phase 5C seeded runtime mode

Phase 5C does **not** implement full staged pathway propagation through:

```text
DeltaC_t → q_t → A_t → rho_t → retained economics / ROI
```

Instead, Phase 5C creates stage-ready bounded uncertainty summaries while preserving separate typed stage objects. Full distribution propagation belongs to Phase 5D.

## 2. Files added

- `lib/sandbox/seededRandom.ts`
- `lib/sandbox/syntheticDistributions.ts`
- `data/sandbox/probabilisticRuntimeDefaults.json`
- `scripts/phase5c-runtime-check.ts`
- `Phase 5C Seeded Synthetic Monte Carlo Runtime Report.md`

## 3. Files modified

- `lib/sandbox/probabilisticTypes.ts`
  - Generalized scaffold/runtime metadata flags from Phase 5B-only literals to support Phase 5C seeded runtime mode.
  - Added bounded draw summary fields to `StageDistributionSummary`.
  - Added `runtime_stage_mode` to distinguish placeholder summaries from seeded synthetic draw summaries.

- `lib/sandbox/probabilisticDisclosure.ts`
  - Preserved Phase 5B scaffold disclosure defaults.
  - Added reviewer-safe Phase 5C seeded runtime disclosure mode.
  - Maintains non-production, synthetic-only, not-pilot-calibrated, protected-mechanics-excluded guardrails.

- `lib/sandbox/probabilisticInputAdapter.ts`
  - Added optional `seeded_runtime` builder mode.
  - Defaults remain Phase 5B-compatible.

- `lib/sandbox/probabilisticValidation.ts`
  - Extended validation to accept either Phase 5B scaffold mode or Phase 5C seeded runtime mode.
  - Added boundedness checks for stage summaries.
  - Preserved q/A/rho separation and pathway ordering validation.

- `lib/sandbox/probabilisticEngine.ts`
  - Preserved `runProbabilisticEngineScaffold()` for Phase 5B backward compatibility.
  - Added `runSeededSyntheticMonteCarloRuntime()` for Phase 5C.
  - Generates bounded seeded synthetic stage summaries from deterministic control outputs and reviewer-safe uncertainty profiles.
  - Does not overwrite deterministic control outputs.

- `scripts/phase4d-node-shims.d.ts`
  - Added `relative()` declaration needed by the Phase 5C runtime check script.
  - No runtime logic change.

- `package.json`
  - Added `phase5c:runtime-check` script.

- `tsconfig.phase4d.json`
  - Added `scripts/phase5c-runtime-check.ts` to compile/check scope.

## 4. Deterministic protection confirmation

Confirmed unchanged by checksum comparison against the Phase 5B baseline:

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

No deterministic scenario math, parity fixture, UI page, scenario state behavior, or Phase 4 reviewer-safe overlay file was changed.

## 5. Deterministic parity confirmation

Executed:

```bash
npm run phase4d:parity
```

Result:

- all six scenarios passed deterministic fixture parity
- scenario count validation passed
- forbidden-field scan passed

## 6. Phase 5B scaffold compatibility confirmation

Executed:

```bash
npm run phase5b:scaffold-check
```

Result:

- all six scenarios passed Phase 5B probabilistic scaffold validation
- protected-field scan passed
- stage separation passed
- disclosure status passed
- scaffold-only status preserved for Phase 5B function
- `full_monte_carlo_runtime` remains false for Phase 5B scaffold outputs

## 7. Seeded runtime summary

Phase 5C adds:

- `createSeededRandom()` using deterministic local pseudo-random behavior
- same-seed reproducibility
- different-seed variation where deterministic signal is nonzero
- local-only behavior
- no external service
- no crypto dependency
- no server dependency

The new Phase 5C entrypoint is:

```ts
runSeededSyntheticMonteCarloRuntime(input, deterministicOutput)
```

Runtime metadata is marked:

```text
engine_version = phase5c_seeded_synthetic_monte_carlo_v0_1
calculation_mode = local_synthetic_probabilistic
local_only = true
synthetic_only = true
scaffold_only = false
full_monte_carlo_runtime = true
```

## 8. Distribution utility summary

Phase 5C adds:

- `clamp()`
- `finiteNumber()`
- `boundsAroundBase()`
- `quantile()`
- `percentileSummary()`
- `drawBoundedTriangular()`
- `drawBoundedNormalLike()`
- `drawBoundedBetaSurrogate()`
- `drawBoundedSyntheticValue()`

All generated stage summaries are bounded by the declared reviewer-safe uncertainty profile.

## 9. Reproducibility-check summary

Executed:

```bash
npm run phase5c:runtime-check
```

Result:

- all six scenarios passed
- same seed returned identical distribution summaries
- different seed changed ROI summaries where deterministic signal was nonzero
- all values finite
- all values within declared bounds
- intervals ordered
- q/A/rho separation preserved
- disclosure status passed
- protected-field scan passed
- no API routes detected
- no server actions detected

## 10. Disclosure guardrail summary

Phase 5C outputs remain marked:

- reviewer-safe
- synthetic-demo only
- local-only
- not pilot-calibrated
- no real customer data
- no live customer data
- no production API
- no production recommendation
- protected mechanics excluded
- no live update from observed evidence
- production controller outputs excluded
- protected internals not allowed

## 11. QA results

Executed checks:

```bash
npm run phase4d:parity
npm run phase5b:scaffold-check
npm run phase5c:runtime-check
```

All three passed.

Attempted:

```bash
npm run build
```

Result:

```text
next: not found
```

Build could not run because local dependencies were not installed in the execution environment. No dependencies were installed and the build environment was not altered.

## 12. Remaining TODOs for Phase 5D

Phase 5D should implement staged distribution propagation through the Yield pathway:

1. Generate draw-level `DeltaC_t` values.
2. Propagate into separate draw-level `q_t` values.
3. Propagate into separate draw-level `A_t` values.
4. Propagate into separate draw-level `rho_t` values.
5. Derive retained economics and ROI from the propagated rho pathway.
6. Preserve deterministic control outputs separately.
7. Add tests proving no direct `DeltaC_t → ROI` shortcut exists.
8. Add tests proving contract realization is not embedded upstream in `q_t` or `A_t`.
9. Keep all output reviewer-safe and synthetic-only.
10. Keep UI integration deferred unless explicitly scoped.

## 13. Phase 5C closure statement

Phase 5C creates seeded synthetic Monte Carlo runtime infrastructure. It does not implement full q_t/A_t/rho_t distribution propagation, posterior updating, real-data ingestion, production API behavior, production recommendation logic, UI redesign, or protected-mechanics exposure.
