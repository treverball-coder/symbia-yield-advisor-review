# Phase 5 Probabilistic Runtime Freeze Checklist v0.1

## Final freeze checklist

- [ ] `npm run phase4d:parity` passes
- [ ] `npm run phase5b:scaffold-check` passes
- [ ] `npm run phase5c:runtime-check` passes
- [ ] `npm run phase5d:propagation-check` passes
- [ ] `npm run phase5e:economic-summary-check` passes
- [ ] `npm run phase5f:qa-harness` passes
- [ ] `npm run phase5g:ui-integration-check` passes
- [ ] `npm run phase5h:reviewer-packet-check` passes
- [ ] `npm run phase5i:final-freeze-check` passes

## Deterministic baseline

- [ ] Deterministic parity remains intact
- [ ] Deterministic engine remains the control layer
- [ ] Deterministic outputs remain distinct from probabilistic outputs
- [ ] Deterministic scenario math was not modified
- [ ] Deterministic parity fixtures were not modified

## Probabilistic runtime

- [ ] Phase 5B schema/scaffold is intact
- [ ] Phase 5C seeded runtime is intact
- [ ] Phase 5D stage propagation is intact
- [ ] Phase 5E economics summaries are intact
- [ ] Phase 5F QA harness is intact
- [ ] Phase 5G minimal UI integration is intact
- [ ] Phase 5H reviewer packet is intact

## Invariant and ordering

- [ ] `q_t ≠ A_t ≠ rho_t` is preserved
- [ ] `DeltaC_t → q_t → A_t → rho_t → retained economics / ROI` is preserved
- [ ] `q_t` does not contain attribution fields
- [ ] `A_t` does not contain realization fields
- [ ] `rho_t` does not contain upstream action-emergence fields
- [ ] retained economics and ROI remain downstream of `rho_t`
- [ ] retained economics and ROI do not feed backward into `q_t`, `A_t`, or `rho_t`

## Disclosure and safety

- [ ] Local deterministic calculation label is present
- [ ] Synthetic probabilistic range label is present
- [ ] Not pilot-calibrated label is present
- [ ] No real customer data label is present
- [ ] No production recommendation label is present
- [ ] Protected mechanics excluded label is present
- [ ] Protected-field scan passes
- [ ] No-production scan passes
- [ ] No-recommendation scan passes
- [ ] No API/server-action scan passes

## UI freeze

- [ ] Minimal probabilistic UI surfaces remain collapsed by default
- [ ] Scenario Yield default collapsed behavior is preserved
- [ ] Existing navigation is not changed
- [ ] No broad UI redesign is introduced

## Final freeze status

- [ ] Freeze memo exists
- [ ] Freeze manifest exists
- [ ] Freeze checklist exists
- [ ] Final ZIP is created
- [ ] Final report is created
- [ ] Next phase is Phase 6A — Advisor / Internal Review Readiness Planning
