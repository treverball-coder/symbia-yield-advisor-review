# Phase 4L Demo Narrative

## One-sentence positioning

Symbia Yield is prevention economics infrastructure that makes the economic pathway from upstream intervention assumptions to retained contract-visible value inspectable, scenario-comparable, and uncertainty-aware.

## Core narrative

Healthcare organizations often evaluate prevention by waiting for downstream total cost of care changes. That makes prevention difficult to fund because upstream effects must survive multiple layers: care/action emergence, attribution visibility, contract realization, and program cost. The sandbox demonstrates this staged pathway using synthetic assumptions only.

This Phase 4 sandbox is not a production system. It is a reviewer-safe local demonstration of how Yield can separate the economic logic into stages, recalculate synthetic scenarios locally, compare selected scenarios conservatively, and explain why outputs change without exposing protected internal mechanics.

The key concept is that retained economics should not be collapsed into a black-box ROI score. Yield preserves the pathway:

```text
DeltaC_t → q_t → A_t → rho_t → ROI
```

## Why local deterministic recalculation matters

Local deterministic recalculation shows that the interface is no longer static. A reviewer can adjust approved synthetic assumptions and see the effect on retained economics, yield curves, scenario comparison, validation status, and pathway highlighting.

This matters because it demonstrates that the app has moved from static education into a controlled dynamic sandbox while remaining non-production and safe.

## Why uncertainty and fragility overlays matter

The sandbox includes reviewer-safe uncertainty and fragility labels to prevent false precision. These overlays do not expose protected priors, posterior lineage, compression rules, or exact weights. They help a reviewer understand whether a synthetic scenario appears more sensitive to emergence, attribution, realization, deployment coverage, or program cost.

## Why q_t / A_t / rho_t separation matters

q_t, A_t, and rho_t represent different economic gates:

- q_t: whether upstream action/emergence occurs.
- A_t: whether the effect is attribution-visible.
- rho_t: whether visible value is retained under contract mechanics.

Separating these prevents gross savings, attribution-visible savings, and retained economics from being confused.

## Why this is not a black-box ROI calculator

A black-box ROI calculator usually converts assumptions directly into a single ROI number. This sandbox displays the staged pathway, validation status, comparison boundaries, and influence-map changes. It shows where value can attenuate before retained economics are visible.

## Why production architecture remains deferred

Production architecture requires data governance, API design, security, authentication, tenanting, real data schemas, calibration workflows, posterior updating, governed compression/admissibility runtime, and legal/privacy/security review. Phase 4 intentionally excludes those items.

## Demo sequence

### 1. Open with purpose and boundary

Say: “This is a local, synthetic, reviewer-safe sandbox. It is not production software, not pilot-calibrated, and not a recommendation engine.”

Show: Disclosure strip and validation/disclosure panel.

Do not say: “This is ready for customer deployment.”

### 2. Explain the prevention economics pathway

Say: “The key architecture is staged: DeltaC_t to q_t to A_t to rho_t to ROI.”

Show: Pathway / influence-map section.

Do not say: “ROI is calculated directly from intervention effect.”

### 3. Show scenario selection

Say: “The sandbox supports selected synthetic scenarios up to a maximum of six.”

Show: Scenario control panel.

Do not say: “These are validated customer scenarios.”

### 4. Edit one synthetic assumption

Say: “I will change one bounded synthetic assumption to show local recalculation.”

Show: Active scenario input editor.

Do not say: “This assumption reflects observed ACO performance.”

### 5. Show retained economics update

Say: “The deterministic local output updates immediately downstream.”

Show: Metric cards for retained economics, ROI, and year 10 rho_t.

Do not say: “This proves savings.”

### 6. Show yield curve update

Say: “The curve is local deterministic output. Probabilistic bands are not being inferred live here.”

Show: Dynamic yield curve.

Do not say: “These are live confidence intervals.”

### 7. Show comparison table

Say: “The ordering is a synthetic comparison order, not a recommendation.”

Show: Scenario comparison table and baseline deltas.

Do not say: “This is the best scenario to buy.”

### 8. Show uncertainty/fragility overlay

Say: “These are reviewer-safe overlay labels, not protected posterior internals.”

Show: Probabilistic overlay panel.

Do not say: “The Bayesian model recalculated this live.”

### 9. Show influence-map highlighting

Say: “The map explains which stage is affected by the changed assumption.”

Show: Dynamic influence map and why-changed messages.

Do not say: “This is the protected causal graph.”

### 10. Show validation/disclosure panel

Say: “The sandbox surfaces validation and disclosure status continuously.”

Show: Validation/disclosure status panel.

Do not say: “This replaces formal QA or production audit.”

### 11. Close with Phase 5

Say: “Phase 5 would plan production/API architecture, real data schemas, security, governance, calibration, and production runtime boundaries.”

Show: Limitations and deferred items.

Do not say: “The production API is already implemented.”
