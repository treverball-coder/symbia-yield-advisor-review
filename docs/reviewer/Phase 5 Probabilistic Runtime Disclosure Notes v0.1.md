# Phase 5 Probabilistic Runtime Disclosure Notes v0.1

**Scope:** Reviewer-safe disclosure language for the Phase 5 local synthetic probabilistic runtime.

## Required labels

Use these labels when describing the Phase 5 runtime:

- Local deterministic calculation
- Synthetic probabilistic range
- Not pilot-calibrated
- No real customer data
- No production recommendation
- Protected mechanics excluded
- Not actuarial certification
- Not guaranteed savings
- Not production controller payload

## Core disclosure language

The probabilistic ranges are local synthetic runtime outputs intended to demonstrate uncertainty propagation. They are not pilot-calibrated confidence intervals.

The deterministic point estimate remains the control calculation. Probabilistic p50 values do not replace deterministic parity outputs.

q_t, A_t, and rho_t remain separate objects: action emergence, attribution-visible effect, and contract-realized economics are not interchangeable.

Scenario comparison is interpretive only. The workbench does not recommend, approve, certify, or rank scenarios for production deployment.

## Exclusions

The Phase 5 runtime does not use:

- real customer data
- claims
- rosters
- PHI
- pilot calibration
- live posterior updating
- production API behavior
- production recommendation logic
- actuarial certification
- guaranteed savings
- protected mechanics exposure

## Protected mechanics boundary

Reviewer-safe displays exclude:

- protected priors
- posterior lineage
- compression rules
- traceability internals
- protected weights
- factor draws
- factor means
- protected implementation internals

## Production boundary

The Phase 5 runtime is not a deployment system. It does not create a production API, production controller payload, deployment instruction, or customer-data workflow.

