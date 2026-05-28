# Phase 4C Deterministic TypeScript Engine Port Notes

Status: complete for local deterministic engine port v0.1  
Scope: local synthetic deterministic calculation only  
Not included: probabilistic adapter, production API, server actions, real customer data, pilot calibration, production recommendation logic

## Files added

- `lib/sandbox/schemaTypes.ts`
- `lib/sandbox/deterministicEngine.ts`
- `lib/sandbox/validation.ts`
- `lib/sandbox/parityHarness.ts`
- `lib/sandbox/disclosureGuards.ts`
- `lib/sandbox/scenarioState.ts`
- `lib/sandbox/outputFormatters.ts`
- `data/sandbox/scenarioDefaults.json`
- `data/sandbox/parityFixtures.json`
- `data/sandbox/sandboxMetadata.json`

## Files modified

- `lib/constants/forbidden-fields.ts`

## Engine behavior

The deterministic TypeScript engine preserves the MVK ordering:

```text
DeltaC_t → q_t → A_t → rho_t → ROI
```

Core formulas:

```text
effective_uplift[t] = uplift × uplift_multiplier[t]
effective_pcf[tier,t] = pcf[tier] × effective_uplift[t]^elasticity[tier]
DeltaC_t[t] = Σ_tier(population_n × tier_share × pmpm_base × 12 × tier_coverage × effective_pcf[tier,t])
q_t[t] = DeltaC_t[t] × q_t_scalar
A_t[t] = q_t[t] × A_t_scalar
rho_t[t] = A_t[t] × rho_t_scalar
annual_program_cost[t] = treated_population × program_cost_pmpy
annual_roi[t] = safeDivide(rho_t[t], annual_program_cost[t])
```

## Validation added

- population positive
- tier shares sum to 1.0
- tier PMPM / PCF / elasticity bounds
- uplift bounds
- tier coverage bounds
- q_t / A_t / rho_t scalar bounds
- program cost nonnegative
- discount rate warning bounds
- aligned years / uplift multipliers / time horizon
- finite outputs
- nonnegative pathway values
- q_t = DeltaC_t × q_t_scalar
- A_t = q_t × A_t_scalar
- rho_t = A_t × rho_t_scalar
- annual ROI denominator validity
- scenario count ≤ 6

## Parity harness

`lib/sandbox/parityHarness.ts` compares TypeScript engine outputs to fixture JSON in:

- `data/sandbox/parityFixtures.json`

The fixture file was generated from the Excel/Python MVK deterministic assumptions for:

- Baseline
- High Risk Only
- Rising + High
- Full Panel
- High Risk / Stronger Intervention
- Rising Focus

## Local validation run

Sandbox-only TypeScript compile passed:

```text
tsc --noEmit --strict --target ES2020 --module esnext --moduleResolution bundler --resolveJsonModule --esModuleInterop lib/sandbox/*.ts lib/constants/forbidden-fields.ts
```

Local parity check passed for all six scenarios:

```text
Baseline: validation=pass, parity=pass
High Risk Only: validation=pass, parity=pass
Rising + High: validation=pass, parity=pass
Full Panel: validation=pass, parity=pass
High Risk / Stronger Intervention: validation=pass, parity=pass
Rising Focus: validation=pass, parity=pass
```

Full-project TypeScript compile was not executed successfully in this container because the unzipped static demo does not include installed `node_modules` / Next.js / React / Tailwind type packages. This is an environment dependency issue, not a sandbox-engine TypeScript error.

## Phase 4C boundary preserved

- No API routes added.
- No server actions added.
- No probabilistic adapter added.
- No customer data fields added.
- No production controller payload added.
- No recommendation logic added.
- q_t / A_t / rho_t remain separate fields.
