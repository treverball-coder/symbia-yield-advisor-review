# Phase 5D q_t / A_t / rho_t Distribution Propagation Report

**Version:** v0.1  
**Scope:** Seeded synthetic stage propagation only  
**Baseline:** Symbia Yield Phase 5C Seeded Synthetic Runtime v0.1  
**Status:** Implemented as bounded Phase 5D propagation scaffold

## 1. Implementation summary

Phase 5D adds bounded local synthetic distribution propagation through the separated Yield pathway:

```text
DeltaC_t → q_t → A_t → rho_t
```

The implementation converts the Phase 5C seeded draw infrastructure from independent stage-ready summaries into a stage-propagated synthetic runtime. It preserves the deterministic engine as the control layer and does not overwrite deterministic outputs.

The implementation adds:

- a dedicated stage-propagation module
- a dedicated stage-propagation validation module
- additive propagation status fields and types
- a Phase 5D propagation QA script
- a Phase 5D package script
- stage-level checks for core stage presence, ordering, separation, finite intervals, protected-field exclusion, and layer-contamination prevention

Phase 5D does **not** implement final retained economics / ROI interval polish, reviewer packet updates, production APIs, real-data calibration, posterior updating, UI integration, or recommendation logic.

## 2. Files added

- `lib/sandbox/probabilisticStagePropagation.ts`
- `lib/sandbox/probabilisticPropagationValidation.ts`
- `scripts/phase5d-propagation-check.ts`
- `Phase 5D q_t A_t rho_t Distribution Propagation Report.md`

## 3. Files modified

- `lib/sandbox/probabilisticTypes.ts`
  - Added additive propagation types and metadata fields:
    - `CorePropagationStageId`
    - `StagePropagationOutput`
    - `StagePropagationValidationStatus`
    - optional stage/distribution propagation-status fields
  - Existing Phase 5B and Phase 5C types remain backward compatible.

- `lib/sandbox/probabilisticEngine.ts`
  - Updated `runSeededSyntheticMonteCarloRuntime()` to call the Phase 5D stage-propagation module.
  - Preserved `runProbabilisticEngineScaffold()` for Phase 5B compatibility.
  - Preserved the deterministic control summary without mutation.
  - Removed independent per-stage seeded summaries from the runtime path and replaced them with propagated stage summaries.

- `scripts/phase5c-runtime-check.ts`
  - Updated the final console message only to reflect that Phase 5D propagation is now implemented and validated by the Phase 5D check.
  - Did not weaken Phase 5C validation assertions.

- `package.json`
  - Added `phase5d:propagation-check`.
  - Existing `phase4d:parity`, `phase5b:scaffold-check`, and `phase5c:runtime-check` remain intact.

- `tsconfig.phase4d.json`
  - Added `scripts/phase5d-propagation-check.ts` to the compile/check include list.

## 4. Deterministic protection confirmation

Confirmed unchanged by checksum comparison against the Phase 5C baseline:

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

## 6. Stage propagation summary

Phase 5D propagation uses reviewer-safe bounded synthetic mechanics only:

1. `DeltaC_t` synthetic stage draw represents bounded uncertainty around deterministic gross preventable opportunity.
2. `q_t` applies bounded care/action emergence uncertainty after `DeltaC_t`.
3. `A_t` applies bounded attribution-visible uncertainty after `q_t`.
4. `rho_t` applies bounded contract/realization uncertainty after `A_t`.

The core propagation order is:

```text
gross preventable opportunity
→ action emergence
→ attribution-visible effect
→ contract-realized economics
```

Retained economics and ROI remain present only as preliminary schema-compatibility summaries. Final retained economics / ROI interval polish, threshold probabilities, comparison summaries, and reviewer-facing interpretation remain deferred to Phase 5E.

## 7. q_t / A_t / rho_t separation summary

Phase 5D preserves:

```text
q_t ≠ A_t ≠ rho_t
```

Validation now checks that:

- `DeltaC_t`, `q_t`, `A_t`, and `rho_t` exist as separate stage objects
- each year preserves `DeltaC_t → q_t → A_t → rho_t` ordering
- `q_t` excludes attribution and realization language
- `A_t` excludes realization language
- `rho_t` excludes upstream action-emergence internals
- deterministic control values remain separate from probabilistic summaries

## 8. Validation and QA summary

New Phase 5D validation checks include:

- core stage presence
- core stage ordering
- core stage separation
- layer-contamination prevention
- finite interval checks
- ordered percentile checks
- nonnegative synthetic economics checks
- protected-field scan
- no API/server-action surface scan
- deterministic control boundary checks
- same-seed reproducibility
- different-seed variation where deterministic signal is nonzero

## 9. Disclosure guardrail summary

Phase 5D outputs remain marked as:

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

No protected priors, posterior lineage, compression rules, traceability internals, protected weights, factor draws, factor means, production controller payloads, real customer data, claims, rosters, PHI, API routes, server actions, authentication, tenanting, or uploads were introduced.

## 10. QA command results

Executed:

```bash
npm run phase4d:parity
npm run phase5b:scaffold-check
npm run phase5c:runtime-check
npm run phase5d:propagation-check
```

Results:

- `phase4d:parity` — PASS
- `phase5b:scaffold-check` — PASS
- `phase5c:runtime-check` — PASS
- `phase5d:propagation-check` — PASS

Attempted:

```bash
npm run build
```

Result:

- DID NOT RUN: `next` was not installed in the local execution environment.
- No dependencies were installed and no build-environment changes were made.

## 11. Remaining TODOs for Phase 5E

Recommended next phase:

```text
Phase 5E — Probabilistic Retained Economics + ROI Intervals
```

Phase 5E should:

1. Convert propagated `rho_t` distributions into final retained economics intervals.
2. Convert retained economics distributions into final ROI intervals.
3. Add threshold summaries only if reviewer-safe and clearly synthetic.
4. Decide whether probability of positive retained economics is safe to retain.
5. Decide whether probability of clearing program cost is safe to retain.
6. Preserve deterministic control outputs separately.
7. Preserve no-production and no-recommendation language.
8. Avoid scenario-winner labels and production recommendation posture.
9. Extend QA to distinguish preliminary Phase 5D retained/ROI summaries from finalized Phase 5E summaries.

## 12. Phase 5D closure statement

Phase 5D implements seeded synthetic stage propagation through:

```text
DeltaC_t → q_t → A_t → rho_t
```

It does not implement final retained economics / ROI interval polish, reviewer packet updates, production APIs, real-data calibration, posterior updating, UI integration, or recommendation logic.
