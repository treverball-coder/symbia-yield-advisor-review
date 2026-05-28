# Phase 5 Probabilistic Runtime Freeze Manifest v0.1

**Freeze artifact:** `Symbia Yield Phase 5I Final Probabilistic Runtime Freeze v0.1.zip`  
**Artifact status:** first local synthetic probabilistic runtime freeze candidate  
**Boundary:** reviewer-safe, local-only, synthetic-only, non-production

## Key runtime files

- `lib/sandbox/probabilisticTypes.ts`
- `lib/sandbox/probabilisticInputAdapter.ts`
- `lib/sandbox/probabilisticEngine.ts`
- `lib/sandbox/probabilisticStagePropagation.ts`
- `lib/sandbox/probabilisticEconomicSummaries.ts`
- `lib/sandbox/probabilisticValidation.ts`
- `lib/sandbox/probabilisticPropagationValidation.ts`
- `lib/sandbox/probabilisticEconomicValidation.ts`
- `lib/sandbox/probabilisticDisclosure.ts`
- `lib/sandbox/probabilisticComparison.ts`
- `lib/sandbox/probabilisticUiAdapter.ts`
- `lib/sandbox/seededRandom.ts`
- `lib/sandbox/syntheticDistributions.ts`
- `lib/sandbox/runtimeFingerprint.ts`

## Key deterministic control files

- `lib/sandbox/deterministicEngine.ts`
- `lib/sandbox/parityHarness.ts`
- `lib/sandbox/schemaTypes.ts`
- `lib/sandbox/validation.ts`
- `lib/sandbox/disclosureGuards.ts`
- `hooks/useLocalScenarioRecalculation.ts`

These deterministic files remain the control baseline and are not overwritten by probabilistic outputs.

## Key UI files

- `app/page.tsx`
- `components/sandbox/LocalScenarioSandbox.tsx`

The probabilistic UI surfaces remain minimal and collapsed by default.

## Key QA scripts

- `scripts/phase4d-parity-check.ts`
- `scripts/phase5b-probabilistic-scaffold-check.ts`
- `scripts/phase5c-runtime-check.ts`
- `scripts/phase5d-propagation-check.ts`
- `scripts/phase5e-economic-summary-check.ts`
- `scripts/phase5f-full-runtime-qa-harness.ts`
- `scripts/phase5g-ui-integration-check.ts`
- `scripts/phase5h-reviewer-packet-check.ts`
- `scripts/phase5i-final-freeze-check.ts`

## Key data fixtures

- `data/sandbox/scenarioDefaults.json`
- `data/sandbox/parityFixtures.json`
- `data/sandbox/syntheticProbabilisticSummaries.json`
- `data/sandbox/probabilisticDefaults.json`
- `data/sandbox/probabilisticParityFixtures.json`
- `data/sandbox/probabilisticRegressionFixtures.json`

## Key reviewer docs

- `docs/reviewer/Phase 5 Probabilistic Runtime Reviewer Packet v0.1.md`
- `docs/reviewer/Phase 5 Probabilistic Runtime Disclosure Notes v0.1.md`
- `docs/reviewer/Phase 5 Probabilistic Runtime Interpretation Guide v0.1.md`
- `docs/reviewer/Phase 5 Probabilistic Runtime QA Summary v0.1.md`

## Key freeze docs

- `docs/internal/Phase 5 Probabilistic Runtime Freeze Memo v0.1.md`
- `docs/internal/Phase 5 Probabilistic Runtime Freeze Manifest v0.1.md`
- `docs/internal/Phase 5 Probabilistic Runtime Freeze Checklist v0.1.md`

## Package scripts

- `phase4d:parity`
- `phase5b:scaffold-check`
- `phase5c:runtime-check`
- `phase5d:propagation-check`
- `phase5e:economic-summary-check`
- `phase5f:qa-harness`
- `phase5g:ui-integration-check`
- `phase5h:reviewer-packet-check`
- `phase5i:final-freeze-check`

## Protected / non-exposed items

The freeze does not expose:

- protected priors
- posterior lineage
- compression rules
- traceability internals
- protected weights
- factor draws or factor means
- production controller outputs
- protected implementation internals

## No-production status

The frozen artifact remains:

- local-only
- synthetic-only
- not pilot-calibrated
- no real customer data
- no production API
- no server actions
- no production recommendation
- protected mechanics excluded

## Invariant and pathway

```text
q_t ≠ A_t ≠ rho_t
```

```text
DeltaC_t → q_t → A_t → rho_t → retained economics / ROI
```
