# Reviewer-Safe FAQ

## Is this using real data?

No. The sandbox uses synthetic assumptions and reviewer-safe local data only.

## Is this production-ready?

No. It is a local reviewer-safe demonstration artifact. Production architecture, API design, authentication, tenanting, real-data ingestion, calibration, and security review are deferred.

## Is this a recommendation engine?

No. The scenario comparison uses conservative synthetic comparison language. It does not recommend investments, vendors, interventions, or operational decisions.

## Is the probabilistic model live?

No. The sandbox includes reviewer-safe probabilistic overlay labels. It does not perform live Bayesian inference, posterior updating, or production probabilistic execution.

## What does the uncertainty overlay mean?

It is a reviewer-safe indication of synthetic uncertainty or fragility categories. It helps show which areas may require validation later, without exposing protected model internals.

## Why separate q_t, A_t, and rho_t?

Because each stage represents a different economic gate. q_t represents action/emergence, A_t represents attribution-visible effect, and rho_t represents retained realization. Collapsing them would hide why prevention economics may attenuate before value is retained.

## Can this become an API?

Yes, but API architecture is intentionally deferred. Phase 5 should define production API boundaries, schemas, security, tenanting, governance, and calibration requirements.

## What would be needed for a real ACO pilot?

A real pilot would require data request specifications, legal/privacy/security review, governance approvals, real-data schemas, calibration design, validation methods, and production/pilot-safe deployment boundaries.

## What is protected/internal?

Protected/internal material includes priors, posterior lineage, compression rules, traceability internals, exact protected weights, protected probabilistic internals, and production controller payloads.

## What is the next technical phase?

The recommended next technical path is Phase 4M for deployment preview/local build readiness, followed by Phase 5 for production/API architecture planning.

## What should a reviewer focus on?

Focus on architecture clarity, pathway separation, dynamic behavior, validation/disclosure, operator readability, and whether the demo explains prevention economics without overclaiming.
