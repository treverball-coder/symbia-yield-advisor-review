# Limitations and Deferred Items

## Current limitations

The Phase 4 sandbox is:

- synthetic-only
- local-only
- reviewer-safe
- deterministic for live recalculation
- probabilistic overlay only
- not live Bayesian inference
- not pilot-calibrated
- not production software
- not connected to real customer data
- not an API
- not authenticated or tenanted
- not persistent
- not a production controller payload generator
- not deployment-reviewed
- not security-reviewed
- not legal/privacy-reviewed

## Production boundaries intentionally excluded

The artifact intentionally excludes:

- production API routes
- server actions
- external integrations
- uploads
- auth/tenanting
- customer identifiers
- claims ingestion
- real patient/member/provider data
- observed-data posterior updates
- production recommendation logic

## Deferred Phase 5 / production architecture items

Deferred items include:

1. Production API architecture
2. Real data schemas
3. Authentication and tenanting
4. Customer data ingestion
5. Pilot calibration workflow
6. Production probabilistic runtime
7. Posterior updating
8. Governed compression/admissibility runtime
9. Production controller payloads
10. Audit logs and traceability internals
11. Deployment security review
12. Legal/privacy/security review
13. Data use agreement requirements
14. Pilot validation plan
15. Production observability and monitoring

## Critical demo limitation

The sandbox should not be used to claim real-world savings, validated ROI, actuarial certification, pilot evidence, or investment recommendation readiness.
