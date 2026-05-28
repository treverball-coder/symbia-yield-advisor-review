# Operator Walkthrough Script

## Opening

“This is a synthetic, local-only sandbox for reviewing how Symbia Yield structures prevention economics. It is not using live customer data, not pilot-calibrated, and not a production recommendation engine.”

## Step 1 — The pathway

“Yield separates the economic pathway instead of jumping directly to ROI. The sequence is DeltaC_t, q_t, A_t, rho_t, then ROI. That separation helps distinguish gross opportunity from emergence, attribution visibility, and retained economics.”

## Step 2 — Scenario selection

“These scenarios are synthetic examples. You can select up to six and choose one active scenario to edit.”

Operational interpretation: compare scenarios as structured assumptions, not as validated vendor options.

## Step 3 — Assumption editing

“I will adjust a bounded synthetic assumption. The sandbox recalculates locally, so the output changes without calling an API or using real data.”

Operational interpretation: edits are useful for understanding directional sensitivity and pathway behavior.

## Step 4 — Retained economics

“These retained economics are downstream of the staged pathway. They should be read as synthetic local outputs, not promised savings.”

Operational interpretation: use the metrics to ask better questions about the scenario, not to make a funding decision.

## Step 5 — Yield curve

“The yield curve updates from the local deterministic output. It is labeled deterministic because live probabilistic runtime is not implemented in this sandbox.”

Operational interpretation: the curve shows how retained economics evolve under the selected synthetic assumptions.

## Step 6 — Scenario comparison

“The comparison table is validation-gated and uses conservative wording. It orders local retained signal but does not recommend a scenario.”

Operational interpretation: compare assumptions, retained signal, validation status, uncertainty labels, and fragility before drawing conclusions.

## Step 7 — Uncertainty and fragility

“The uncertainty and fragility labels are reviewer-safe overlays. They help show where the scenario may be sensitive without exposing protected model internals.”

Operational interpretation: use these labels to identify what would need validation before real-world use.

## Step 8 — Influence-map highlighting

“The influence map shows which pathway stages are affected by edits. For example, changing A_t highlights attribution visibility and downstream realization, not the entire model.”

Operational interpretation: this helps explain why an assumption changes retained economics.

## Step 9 — Validation and disclosure

“The sandbox continuously shows validation and disclosure status. Unsafe states fail closed.”

Operational interpretation: the tool is designed to make limitations visible rather than hide them.

## Closing

“The next production phase would define real data schemas, API architecture, security, authentication, calibration workflow, and governed production runtime. This sandbox is a reviewer-safe bridge toward that architecture.”
