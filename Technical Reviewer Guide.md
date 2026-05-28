# Technical Reviewer Guide

## Purpose

This guide explains the Phase 4 dynamic sandbox in reviewer-safe technical terms. It does not disclose protected priors, posterior lineage, compression rules, traceability internals, exact protected weights, or production controller payloads.

## Architecture boundary

The sandbox is a local Next.js / TypeScript artifact. It contains:

- deterministic local calculation engine
- fixture parity harness
- scenario state and bounded synthetic controls
- local recalculation utilities
- reviewer-safe probabilistic overlay adapter
- dynamic scenario comparison utilities
- dynamic influence-map state utilities
- validation/disclosure guardrails

It does not contain:

- API routes
- server actions
- authentication
- tenanting
- uploads
- real customer data
- production model execution
- live probabilistic inference
- production posterior updating

## Deterministic engine boundary

The deterministic engine exists to reproduce the MVK pathway locally using approved synthetic inputs. It preserves the staged ordering:

```text
DeltaC_t → q_t → A_t → rho_t → ROI
```

The deterministic engine is not the full production kernel. It is a controlled MVK calculation layer suitable for reviewer-safe dynamic demonstration.

## Parity harness

The parity harness compares local TypeScript output against fixture expectations. It does not load Excel at runtime and does not call Python at runtime. Its purpose is to verify that the TypeScript port preserves the expected deterministic calculations for the six default scenarios.

## Scenario state model

The scenario state model supports:

- selected scenarios
- active scenario
- baseline scenario
- default vs edited state
- reset-to-default
- validation status
- calculation status
- scenario count limit of six

Scenario edits are local and synthetic only.

## Probabilistic overlay boundary

The probabilistic overlay is a reviewer-safe adapter over synthetic summary data. It provides labels such as:

- uncertainty label
- fragility label
- synthetic interval label
- driver categories
- sensitivity explanation

It is not live Bayesian inference. It does not expose priors, posterior IDs, posterior lineage, compression rules, traceability records, exact weights, or protected model internals.

## Influence-map boundary

The influence map is a reviewer-safe explanatory layer. It maps approved synthetic input changes to safe pathway-stage highlights and why-changed explanations.

It is not:

- a protected Bayesian graph
- a production causal graph
- a live posterior dependency graph
- a compression visualization
- a traceability visualization
- a production recommendation surface

## Validation and disclosure hardening

The sandbox contains validation/disclosure aggregation for:

- deterministic calculation status
- scenario state status
- probabilistic overlay status
- comparison governance status
- influence-map safety status
- forbidden-field scanning
- disclosure completeness

Unsafe states are designed to fail closed: invalid scenarios are not ranked as valid, unsafe overlays are downgraded or hidden, and influence highlighting is disabled when validation fails.

## No-production guardrails

The artifact is intentionally missing production features:

- no `/app/api` production route layer
- no server actions
- no real data ingestion
- no uploads
- no auth or tenanting
- no customer identifiers
- no production controller payloads
- no production recommendation logic

## q_t / A_t / rho_t integrity

The technical review should verify that:

- q_t remains care/action emergence
- A_t remains attribution-visible effect
- rho_t remains retained/realized economics
- ROI remains downstream
- no utility, UI component, table, map, or overlay collapses these stages into one black-box score

## Recommended technical review questions

1. Are the stages separated in code and UI?
2. Does validation reject unsafe or invalid inputs?
3. Does the sandbox avoid protected model details?
4. Does the comparison table avoid recommendation language?
5. Does the influence map remain explanatory rather than exposing dependency internals?
6. Are production boundaries clear and enforced?
