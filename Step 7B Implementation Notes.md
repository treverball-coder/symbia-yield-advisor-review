# Phase 3B Step 7B — Disclosure, Validation, and How Yield Works Implementation

Status: implementation bundle
Scope: disclosure/maturity components, Validation & Limits page, How Yield Works page, improved landing page orientation

## Included

- Badge components:
  - ValidationMaturityBadge
  - DisclosureBadge
  - UncertaintyBadge
- Validation/limits components:
  - ValidationLimitsPanel
  - DeferredItemsPanel
- Pathway education components:
  - PathwayStageCard
  - PathwayOverview
- Updated pages:
  - /
  - /how-yield-works
  - /validation-limits
- Validation scanner patch preserved for approved safe guardrail fields.

## Preserved boundaries

- No API routes
- No server actions
- No live recalculation
- No customer-data workflows
- No protected internals
- No formulas, weights, coefficients, posterior lineage, compression rules, or traceability internals
- No production or pilot-calibrated claims as current state

## Local test steps

1. Copy/replace the provided files into the Step 7A project.
2. Restart the dev server if already running:
   npm run dev
3. Check:
   - http://localhost:3000
   - http://localhost:3000/how-yield-works
   - http://localhost:3000/validation-limits
4. Run:
   npm run build

## Acceptance criteria

- Landing page is no longer a generic placeholder.
- How Yield Works renders reviewer-safe pathway education.
- Validation & Limits renders maturity/deferred-status content.
- Global banner/footer remain visible.
- Build succeeds locally.
