# Phase 5F Deterministic / Probabilistic Parity + QA Harness Report

**Version:** v0.1  
**Scope:** QA / regression harness only  
**Baseline:** Symbia Yield Phase 5E Probabilistic Economics Summary v0.1  
**Status:** Implemented as Phase 5F QA harness hardening

## 1. Implementation summary

Phase 5F adds a consolidated deterministic/probabilistic QA and regression harness for the local synthetic probabilistic runtime.

The implementation adds:

- a full Phase 5F runtime QA harness
- reviewer-safe probabilistic regression fixtures
- runtime fingerprint helpers for deterministic/probabilistic shape checks
- consolidated checks across deterministic parity, Phase 5B scaffold validity, Phase 5C seeded runtime reproducibility, Phase 5D stage propagation, and Phase 5E retained economics / ROI summaries
- explicit no-production, no-recommendation, no-real-data, no-pilot-calibration, and no API/server-action scans

Phase 5F does **not** implement new probabilistic math, UI integration, reviewer packet updates, production APIs, real-data calibration, posterior updating, production controller payloads, or recommendation logic.

## 2. Files added

- `scripts/phase5f-full-runtime-qa-harness.ts`
- `data/sandbox/probabilisticRegressionFixtures.json`
- `lib/sandbox/runtimeFingerprint.ts`
- `Phase 5F Deterministic Probabilistic Parity and QA Harness Report.md`

## 3. Files modified

- `package.json`
  - Added `phase5f:qa-harness` script.
  - Existing Phase 4D, 5B, 5C, 5D, and 5E scripts were preserved.

- `tsconfig.phase4d.json`
  - Added `scripts/phase5f-full-runtime-qa-harness.ts` to the compile/check scope.
  - Existing compile/check scope was not weakened.

No deterministic runtime logic, deterministic parity fixtures, probabilistic runtime math, UI page, scenario defaults, or prior Phase 5 runtime files were modified.

## 4. Deterministic protection confirmation

Confirmed unchanged by checksum comparison against the Phase 5E baseline:

- `lib/sandbox/deterministicEngine.ts`
- `lib/sandbox/parityHarness.ts`
- `lib/sandbox/validation.ts`
- `lib/sandbox/disclosureGuards.ts`
- `lib/sandbox/probabilisticAdapter.ts`
- `lib/sandbox/schemaTypes.ts`
- `data/sandbox/scenarioDefaults.json`
- `data/sandbox/parityFixtures.json`
- `app/page.tsx`
- `hooks/useLocalScenarioRecalculation.ts`

Also confirmed unchanged:

- `lib/sandbox/probabilisticTypes.ts`
- `lib/sandbox/probabilisticEngine.ts`
- `lib/sandbox/probabilisticStagePropagation.ts`
- `lib/sandbox/probabilisticEconomicSummaries.ts`
- `lib/sandbox/probabilisticValidation.ts`
- `lib/sandbox/probabilisticPropagationValidation.ts`
- `lib/sandbox/probabilisticEconomicValidation.ts`
- `lib/sandbox/probabilisticDisclosure.ts`
- `lib/sandbox/probabilisticComparison.ts`
- `lib/sandbox/seededRandom.ts`
- `lib/sandbox/syntheticDistributions.ts`
- `data/sandbox/probabilisticDefaults.json`
- `data/sandbox/probabilisticParityFixtures.json`

## 5. Consolidated QA harness summary

New script:

```bash
npm run phase5f:qa-harness
```

The harness validates:

1. deterministic control output presence and fingerprint stability
2. Phase 5B schema/scaffold compatibility
3. Phase 5C same-seed reproducibility
4. Phase 5C different-seed variation where deterministic signal is nonzero
5. Phase 5D stage propagation validity
6. Phase 5E retained economics / ROI summary validity
7. p05 <= p50 <= p95 interval ordering
8. bounded threshold probabilities
9. q_t/A_t/rho_t separation
10. pathway ordering
11. retained economics / ROI downstream-only status
12. deterministic/probabilistic distinction
13. synthetic-only disclosure flags
14. protected-field scan
15. no production/recommendation language scan
16. no API route / server-action surface scan

## 6. Probabilistic regression fixture summary

New fixture:

```text
/data/sandbox/probabilisticRegressionFixtures.json
```

Fixture role:

- reviewer-safe regression expectations only
- not actuarial truth
- no exact protected values
- no production inference
- no real-data calibration

Fixture includes:

- scenario IDs
- primary and alternate seed values
- draw count
- expected stage order
- expected core pathway order
- expected disclosure flags
- expected output-presence flags

## 7. Runtime fingerprint summary

New utility:

```text
/lib/sandbox/runtimeFingerprint.ts
```

The utility provides non-cryptographic runtime fingerprints for:

- deterministic control output shape
- probabilistic runtime output shape

Use is limited to local regression safety. It is not a production security feature, audit certification mechanism, or protected-internals exposure mechanism.

## 8. Protected-field / no-production scan summary

The Phase 5F harness rejects unsafe runtime output exposure of:

- protected prior fields
- posterior lineage fields
- compression rules
- traceability internals
- protected weights
- factor draws or means
- production controller payloads
- API routes
- server actions
- real customer data
- claims / rosters / PHI
- pilot-calibrated claims
- production recommendation language
- guaranteed savings / actuarial certification language

Approved negative guardrails such as `no_production_recommendation`, `no_production_api`, `not_pilot_calibrated`, and `protected_mechanics_excluded` remain allowed because they are boundary-enforcement labels.

## 9. q_t / A_t / rho_t invariant check summary

The harness verifies:

- `DeltaC_t` exists as its own stage
- `q_t` exists as its own stage
- `A_t` exists as its own stage
- `rho_t` exists as its own stage
- retained economics exists downstream of `rho_t`
- ROI exists downstream of retained economics
- stage ordering is preserved
- q_t does not contain attribution or realization contamination
- A_t does not contain realization contamination
- rho_t does not contain upstream action-emergence contamination
- retained economics / ROI do not back-propagate into q_t, A_t, or rho_t

## 10. Deterministic / probabilistic distinction check summary

The harness verifies:

- deterministic control summary exists
- probabilistic distribution summary exists separately
- deterministic values are not overwritten by p50 values
- deterministic values remain traceable as control references
- probabilistic outputs remain labeled synthetic-only and local-only
- runtime mode remains `local_synthetic_probabilistic`
- output remains reviewer-safe and non-production

## 11. QA command results

Executed:

```bash
npm run phase4d:parity
npm run phase5b:scaffold-check
npm run phase5c:runtime-check
npm run phase5d:propagation-check
npm run phase5e:economic-summary-check
npm run phase5f:qa-harness
npm run build
```

Results:

```text
npm run phase4d:parity                    PASS
npm run phase5b:scaffold-check            PASS
npm run phase5c:runtime-check             PASS
npm run phase5d:propagation-check         PASS
npm run phase5e:economic-summary-check    PASS
npm run phase5f:qa-harness                PASS
npm run build                             DID NOT RUN — next not installed
```

`npm run build` could not complete because `next` was not installed in the local execution environment. No dependencies were installed and the build environment was not altered.

## 12. Remaining TODOs for Phase 5G

Recommended next phase:

```text
Phase 5G — Minimal UI Integration
```

Phase 5G should:

1. Add minimal collapsed-by-default UI surfaces for probabilistic summaries.
2. Keep deterministic outputs visually distinct from probabilistic intervals.
3. Surface retained economics / ROI intervals without recommendation language.
4. Add synthetic-only disclosure labels in the UI.
5. Avoid broad design changes.
6. Avoid changing deterministic runtime logic.
7. Avoid exposing protected internals.
8. Keep reviewer packet updates deferred to Phase 5H.
9. Keep final probabilistic freeze deferred to Phase 5I.

## 13. Phase 5F closure statement

Phase 5F implements a QA/regression harness only. It does not implement UI integration, reviewer packet updates, production APIs, real-data calibration, posterior updating, new probabilistic math, production controller payloads, or recommendation logic.
