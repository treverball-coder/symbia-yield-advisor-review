# Phase 5G Minimal UI Integration Report

**Version:** v0.1  
**Scope:** Minimal reviewer-safe UI integration only  
**Baseline:** Symbia Yield Phase 5F QA Harness v0.1  
**Status:** Implemented as additive Phase 5G UI surface patch

## 1. Implementation summary

Phase 5G minimally surfaces the already-built and QA-hardened local synthetic probabilistic runtime inside the existing Scenario Yield workbench.

The implementation adds reviewer-safe, collapsed-by-default UI surfaces for:

- synthetic probabilistic retained economics and ROI ranges
- stage uncertainty propagation across `DeltaC_t → q_t → A_t → rho_t`
- synthetic uncertainty posture and threshold probability-style summaries
- required disclosure labels distinguishing deterministic control values from synthetic probabilistic ranges

Phase 5G does **not** add new probabilistic math, change deterministic scenario behavior, alter runtime formulas, create production APIs, ingest real data, update posteriors, create reviewer packet updates, or introduce recommendation logic.

## 2. Files added

- `lib/sandbox/probabilisticUiAdapter.ts`
- `components/sandbox/ProbabilisticRuntimePanel.tsx`
- `scripts/phase5g-ui-integration-check.ts`
- `Phase 5G Minimal UI Integration Report.md`

## 3. Files modified

- `components/sandbox/LocalScenarioSandbox.tsx`
  - Added a UI-facing adapter call for the active deterministic scenario.
  - Added three new collapsed-by-default sections:
    - `Synthetic probabilistic range`
    - `Stage uncertainty propagation`
    - `Synthetic uncertainty posture`
  - No scenario state behavior, deterministic output behavior, or existing workbench navigation was changed.

- `package.json`
  - Added `phase5g:ui-integration-check` script.

- `tsconfig.phase4d.json`
  - Added `scripts/phase5g-ui-integration-check.ts` to the QA compile scope.
  - Existing compile settings were not weakened.

## 4. Deterministic protection confirmation

The following deterministic assets were not altered:

- `lib/sandbox/deterministicEngine.ts`
- `lib/sandbox/parityHarness.ts`
- `data/sandbox/parityFixtures.json`
- `data/sandbox/scenarioDefaults.json`
- `hooks/useLocalScenarioRecalculation.ts`

The deterministic engine remains the control layer. Probabilistic UI outputs sit beside deterministic outputs and do not overwrite them.

## 5. Probabilistic runtime math confirmation

No probabilistic runtime math was altered.

The Phase 5G adapter calls the already-tested Phase 5 runtime and converts its output into UI-ready summaries only. The following runtime files were preserved without math changes:

- `lib/sandbox/probabilisticEngine.ts`
- `lib/sandbox/probabilisticStagePropagation.ts`
- `lib/sandbox/probabilisticEconomicSummaries.ts`
- `lib/sandbox/probabilisticValidation.ts`
- `lib/sandbox/probabilisticPropagationValidation.ts`
- `lib/sandbox/probabilisticEconomicValidation.ts`
- `lib/sandbox/seededRandom.ts`
- `lib/sandbox/syntheticDistributions.ts`

## 6. Minimal UI integration summary

The Scenario Yield workbench now includes three additional collapsed sections:

1. **Synthetic probabilistic range**
   - deterministic retained economics control value
   - deterministic ROI control value
   - retained economics p05 / p50 / p95 synthetic range
   - ROI p05 / p50 / p95 synthetic range
   - synthetic-only disclosure labels

2. **Stage uncertainty propagation**
   - final-year stage ranges for `DeltaC_t`, `q_t`, `A_t`, and `rho_t`
   - deterministic control value for each stage
   - p05 / p50 / p95 values for each stage
   - explicit pathway order

3. **Synthetic uncertainty posture**
   - scenario uncertainty posture
   - probability-style summary for positive retained economics
   - probability-style summary for clearing program-cost threshold
   - explicit synthetic-only / not pilot-calibrated boundary language

## 7. Disclosure language summary

The UI-facing adapter exposes the required reviewer-safe labels:

- `Local deterministic calculation`
- `Synthetic probabilistic range`
- `Not pilot-calibrated`
- `No real customer data`
- `No production recommendation`
- `Protected mechanics excluded`

The validation label is limited to:

- `Synthetic probabilistic runtime: QA passed`
- `Reviewer-safe display: protected mechanics excluded`

No UI language introduces certification, production readiness, real-data use, pilot calibration, or scenario recommendation.

## 8. Default collapsed behavior confirmation

All new Phase 5G probabilistic UI sections are collapsed by default.

The Phase 4M.10 default-collapsed Scenario Yield behavior was preserved. No new `open` prop was added to the probabilistic sections, and existing major workbench container behavior was not changed.

## 9. q_t / A_t / rho_t UI separation confirmation

The UI-ready adapter preserves separate stage objects for:

```text
DeltaC_t → q_t → A_t → rho_t
```

The UI displays `q_t`, `A_t`, and `rho_t` separately and keeps retained economics / ROI downstream of `rho_t`.

## 10. Protected-field / no-production scan summary

Phase 5G checks confirm:

- no protected fields exposed in the UI adapter output
- no protected priors exposed
- no posterior lineage exposed
- no compression rules exposed
- no factor draws or protected weights exposed
- no production controller payloads exposed
- no API routes introduced
- no server actions introduced
- no real-data or pilot-calibration implication introduced
- no recommendation language introduced beyond the required negative boundary label `No production recommendation`

## 11. QA command results

Executed:

```bash
npm run phase4d:parity
npm run phase5b:scaffold-check
npm run phase5c:runtime-check
npm run phase5d:propagation-check
npm run phase5e:economic-summary-check
npm run phase5f:qa-harness
npm run phase5g:ui-integration-check
```

Result:

```text
phase4d:parity                    PASS
phase5b:scaffold-check            PASS
phase5c:runtime-check             PASS
phase5d:propagation-check         PASS
phase5e:economic-summary-check    PASS
phase5f:qa-harness                PASS
phase5g:ui-integration-check      PASS
```

Attempted:

```bash
npm run build
```

Result:

```text
DID NOT RUN — next not installed in the local execution environment
```

No dependencies were installed and the build environment was not altered.

## 12. Remaining TODOs for Phase 5H

Recommended next phase:

**Phase 5H — Probabilistic Reviewer Packet Update**

Phase 5H should:

1. Update the reviewer packet to explain deterministic vs synthetic probabilistic outputs.
2. Add a reviewer-safe interpretation note for synthetic intervals.
3. Add a no-production / no-real-data / no-pilot-calibration disclosure block.
4. Add a q_t / A_t / rho_t separation explanation for probabilistic outputs.
5. Add a short QA summary referencing Phase 5F/5G checks.
6. Avoid new runtime math, UI redesign, real-data language, production claims, or recommendation language.

## 13. Phase 5G closure statement

Phase 5G implements minimal reviewer-safe UI integration only. It does not implement reviewer packet updates, production APIs, real-data calibration, posterior updating, new probabilistic math, final freeze, production controller payloads, or recommendation logic.
