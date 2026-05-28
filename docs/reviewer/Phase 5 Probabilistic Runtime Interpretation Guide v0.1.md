# Phase 5 Probabilistic Runtime Interpretation Guide v0.1

**Scope:** Internal/advisor guide for interpreting Phase 5 synthetic probabilistic outputs.

## 1. How to read p05 / p50 / p95 intervals

The p05 / p50 / p95 values summarize local synthetic runtime draws.

- p05: lower synthetic interval marker
- p50: median synthetic interval marker
- p95: upper synthetic interval marker

These values are not pilot-calibrated confidence intervals. They are synthetic-demo ranges used to show how uncertainty may propagate through the pathway.

## 2. Why deterministic values remain the control outputs

The deterministic point estimate remains the control calculation. Probabilistic p50 values do not replace deterministic parity outputs.

Reviewers should treat the deterministic output as the frozen local calculation and the probabilistic interval as context around synthetic uncertainty behavior.

## 3. How to interpret threshold probabilities

Threshold probabilities are synthetic-only summaries. They may help reviewers see when a scenario is fragile around a retained economics or program-cost threshold.

They are not observed deployment probabilities and are not pilot-calibrated.

## 4. How to interpret uncertainty posture

Uncertainty posture summarizes how wide or fragile the synthetic interval appears. It is an interpretive label, not an operational instruction.

Valid posture examples include:

- lower uncertainty
- moderate uncertainty
- elevated uncertainty
- high uncertainty

These labels do not create a production recommendation.

## 5. Why q_t / A_t / rho_t remain separate

q_t, A_t, and rho_t represent different filters in the prevention economics pathway.

```text
q_t ≠ A_t ≠ rho_t
```

- q_t: action emergence
- A_t: attribution-visible effect
- rho_t: contract-realized economics

Attribution is not embedded into q_t. Contract realization is not embedded into q_t or A_t.

## 6. Why retained economics and ROI are downstream of rho_t

Retained economics and ROI should be interpreted only after contract-realized economics. They are downstream summaries and do not feed backward into q_t, A_t, or rho_t.

## 7. Questions reviewers should ask

1. Does the display distinguish deterministic control values from synthetic probabilistic ranges?
2. Does each stage remain separately visible?
3. Does the pathway preserve DeltaC_t → q_t → A_t → rho_t?
4. Are retained economics and ROI clearly downstream of rho_t?
5. Are all probabilistic summaries labeled synthetic-only and not pilot-calibrated?
6. Are protected mechanics excluded?
7. Is scenario comparison interpretive only?

