# Phase 5 Probabilistic Runtime Reviewer Packet v0.1

**Scope:** Internal / advisor review  
**Runtime status:** Local synthetic probabilistic runtime surfaced in the workbench  
**Primary boundary:** Reviewer-safe interpretation only  
**Not for:** public marketing, production deployment, pilot calibration, or customer-data use

## 1. Purpose

This packet explains the Phase 5 probabilistic runtime now minimally surfaced in the Symbia Yield workbench. It is intended to help reviewers understand what the probabilistic layer adds, what it does not add, and how it preserves the frozen deterministic MVK/workbench baseline.

The probabilistic ranges are local synthetic runtime outputs intended to demonstrate uncertainty propagation. They are not pilot-calibrated confidence intervals.

## 2. Deterministic baseline

The deterministic MVK remains the control layer. It demonstrates Symbia Yield as a local synthetic prevention economics workbench that allows bounded scenario selection, scenario editing, local recalculation, deterministic retained economics, deterministic ROI, scenario comparison, validation status, disclosure status, and pathway explanation.

The deterministic point estimate remains the control calculation. Probabilistic p50 values do not replace deterministic parity outputs.

The frozen deterministic sequence remains:

```text
DeltaC_t → q_t → A_t → rho_t → retained economics / ROI
```

## 3. What the probabilistic runtime adds

The Phase 5 probabilistic runtime adds a bounded local synthetic uncertainty layer beside the deterministic engine. It adds:

- seeded synthetic Monte Carlo infrastructure
- bounded synthetic uncertainty draws
- stage propagation through DeltaC_t, q_t, A_t, and rho_t
- retained economics interval summaries
- ROI interval summaries
- cumulative retained economics interval summaries
- cumulative ROI interval summaries
- synthetic threshold probability summaries
- scenario uncertainty posture labels
- reviewer-safe UI summaries

The runtime is local, synthetic, and non-production.

## 4. What the probabilistic runtime does not do

The probabilistic runtime does not:

- use real customer data
- ingest claims, rosters, or PHI
- perform pilot calibration
- update posteriors from observed evidence
- expose protected priors
- expose posterior lineage
- expose compression rules
- expose traceability internals
- expose protected weights
- expose factor draws or factor means
- produce a production API
- produce a production controller payload
- produce production recommendation logic
- provide actuarial certification
- provide guaranteed savings

## 5. Deterministic vs probabilistic distinction

The deterministic layer and probabilistic layer answer different reviewer questions.

| Layer | Reviewer meaning | Boundary |
|---|---|---|
| Local deterministic calculation | The frozen point-estimate workbench output | Control calculation |
| Synthetic probabilistic range | A local synthetic demonstration of interval behavior | Not pilot-calibrated |
| Synthetic uncertainty posture | A reviewer-safe summary of range width and threshold fragility | Interpretive only |

Deterministic values remain authoritative for parity. Probabilistic intervals are additional context.

## 6. q_t / A_t / rho_t separation

q_t, A_t, and rho_t remain separate objects: action emergence, attribution-visible effect, and contract-realized economics are not interchangeable.

Required interpretation:

| Stage | Meaning | Must not be confused with |
|---|---|---|
| DeltaC_t | Gross preventable opportunity | retained value |
| q_t | action emergence after the gross opportunity stage | attribution visibility or contract realization |
| A_t | attribution-visible effect after q_t | contract realization |
| rho_t | contract-realized economics after A_t | upstream action emergence |
| retained economics / ROI | downstream economic summaries after rho_t | upstream stage objects |

This separation is the core reviewer-safe governance invariant:

```text
q_t ≠ A_t ≠ rho_t
```

## 7. Pathway ordering

The runtime preserves the required pathway ordering:

```text
gross preventable opportunity
→ action emergence
→ attribution-visible effect
→ contract-realized economics
→ retained economics / ROI
```

Retained economics and ROI are downstream of rho_t. They do not feed backward into DeltaC_t, q_t, A_t, or rho_t.

## 8. Retained economics and ROI interpretation

Retained economics and ROI intervals are synthetic downstream summaries derived after the rho_t stage. They are useful for reviewing how uncertainty can widen or narrow the plausible synthetic range around retained value.

Interpretation boundaries:

- p05 / p50 / p95 are synthetic interval summaries.
- p50 is not a replacement for deterministic parity output.
- threshold probabilities are synthetic demonstrations, not observed deployment probabilities.
- scenario comparison is interpretive only. The workbench does not recommend, approve, certify, or rank scenarios for production deployment.

## 9. Synthetic-only disclosure

Required reviewer-facing labels:

- Local deterministic calculation
- Synthetic probabilistic range
- Not pilot-calibrated
- No real customer data
- No production recommendation
- Protected mechanics excluded
- Not actuarial certification
- Not guaranteed savings
- Not production controller payload

## 10. QA status

The Phase 5G baseline passed:

- phase4d:parity
- phase5b:scaffold-check
- phase5c:runtime-check
- phase5d:propagation-check
- phase5e:economic-summary-check
- phase5f:qa-harness
- phase5g:ui-integration-check

Build was not run in the local execution environment because `next` was not installed.

## 11. Limitations

The current runtime remains limited to local synthetic demonstration. It is not a production system, not calibrated with pilot evidence, not a customer-data workflow, and not a controller payload.

The runtime should be reviewed for conceptual clarity, stage separation, uncertainty communication, and reviewer-safe disclosure. It should not be interpreted as deployment evidence.

## 12. Reviewer questions

Reviewers should focus on:

1. Is the deterministic/probabilistic distinction clear?
2. Is q_t/A_t/rho_t separation preserved?
3. Is care → attribution → realization ordering clear?
4. Are interval summaries clearly labeled as synthetic and not pilot-calibrated?
5. Are retained economics and ROI clearly downstream of rho_t?
6. Are protected mechanics appropriately excluded?
7. Is scenario comparison interpretive only?
8. Are no-production boundaries visible enough for advisor review?

