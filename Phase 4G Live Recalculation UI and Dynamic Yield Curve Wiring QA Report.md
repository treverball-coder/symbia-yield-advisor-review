# Phase 4G Live Recalculation UI and Dynamic Yield Curve Wiring QA Report

Status: PASS
Scope: local synthetic deterministic UI wiring with reviewer-safe probabilistic overlay labels.

## Implemented

- Active scenario synthetic input edits visibly update local deterministic retained-economics outputs.
- Dynamic yield curve now uses active scenario deterministic output when available.
- Deterministic lower and upper curve values equal the median in Phase 4G.
- Selected-scenario comparison rows are generated from current scenario state and deterministic outputs.
- Comparison order is labeled as synthetic comparison order / highest local retained signal, not a recommendation.
- Phase 4F reviewer-safe probabilistic overlay labels remain overlay-only.
- Persistent disclosure labels remain visible in the sandbox.

## Explicitly deferred

- Live probabilistic inference.
- Production posterior updating.
- Production API routes.
- Server actions.
- Customer-data ingestion.
- Authentication, tenanting, uploads, or external integrations.
- Production controller payloads.
- Production recommendation logic.
- Dynamic influence-map wiring.

## QA commands run

```bash
npm run phase4d:parity
npm run phase4e:state-check
npm run phase4f:adapter-check
npm run phase4g:dynamic-wiring-check
```

## QA result

| Check | Status |
|---|---:|
| Phase 4D deterministic parity | Pass |
| Phase 4E scenario state | Pass |
| Phase 4F probabilistic adapter | Pass |
| Phase 4G dynamic wiring | Pass |
| Edited inputs update deterministic output | Pass |
| Dynamic selected scenario comparison | Pass |
| Not-recommendation boundary | Pass |
| Scenario count <= 6 | Pass |
| No API route added | Pass |
| No server action added | Pass |
| No real-data fields added | Pass |

## Notes

Full Next.js compile/build was not used as the gating check in this workspace because installed node_modules are not present. The sandbox TypeScript QA harness and local scripts passed.
