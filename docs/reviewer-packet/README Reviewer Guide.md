# Symbia Yield Dynamic Sandbox — Reviewer Guide

## Status

This artifact is a Phase 4 reviewer-safe dynamic sandbox for Symbia Yield.

It is:

- local-only
- synthetic-only
- reviewer-safe
- non-production
- not pilot-calibrated
- not a production recommendation engine

It is intended to demonstrate the structure of Symbia Yield's prevention economics pathway, not to make operational, actuarial, investment, clinical, or production decisions.

## What the sandbox demonstrates

The sandbox demonstrates a local dynamic version of the Minimum Viable Kernel pathway:

```text
DeltaC_t → q_t → A_t → rho_t → ROI
```

Where:

- `DeltaC_t` represents gross preventable opportunity.
- `q_t` represents care/action emergence.
- `A_t` represents attribution-visible effect.
- `rho_t` represents retained/realized economics after contract translation.
- `ROI` is downstream of retained economics and program cost.

The point of the sandbox is to show that retained economics should not be treated as a single black-box ROI score. The pathway remains staged and inspectable.

## What reviewers can do

Reviewers can:

1. Select synthetic scenarios.
2. Choose one active editable scenario.
3. Edit bounded synthetic assumptions.
4. Watch local deterministic outputs update.
5. Compare selected scenarios under conservative non-recommendation language.
6. View reviewer-safe uncertainty and fragility overlays.
7. See which pathway stages are affected by input changes.
8. Review validation and disclosure status.

## What reviewers should not infer

Reviewers should not infer that the sandbox is:

- production-ready
- pilot-calibrated
- connected to real customer data
- using live Bayesian inference
- using production posterior updating
- producing investment recommendations
- producing production controller payloads
- exposing protected Symbia mechanics

## Recommended demo path

1. Open with the disclosure boundary.
2. Explain the staged prevention economics pathway.
3. Select scenarios.
4. Edit one synthetic assumption.
5. Show retained economics and yield curve changes.
6. Show conservative scenario comparison.
7. Show uncertainty/fragility overlay.
8. Show influence-map highlighting.
9. Show validation/disclosure status.
10. Close with Phase 5 production architecture items.

## Required language during demo

Use:

- “synthetic sandbox”
- “local deterministic recalculation”
- “reviewer-safe probabilistic overlay”
- “not pilot-calibrated”
- “not a production recommendation”
- “protected mechanics excluded”

Avoid:

- “validated ROI”
- “guaranteed savings”
- “recommended investment”
- “production model”
- “live probabilistic inference”
- “customer-ready API”

## Packet contents

Recommended review order:

1. `Phase 4K Final Dynamic Sandbox QA Packet.md`
2. `README Reviewer Guide.md`
3. `Phase 4L Demo Narrative.md`
4. `Technical Reviewer Guide.md`
5. `Operator Walkthrough Script.md`
6. `Investor Advisor Framing Notes.md`
7. `Reviewer FAQ.md`
8. `Limitations and Deferred Items.md`
9. `Recommended Reviewer Packet Structure.md`
