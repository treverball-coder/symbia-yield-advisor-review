# Phase 4M.5 — De-Academicized Infrastructure Workbench Refinement Patch

## Status
Complete. This patch implements the highest-priority design corrections from the Phase 4M.5 design review source notes.

## Objective
Make the Symbia Yield Dynamic Sandbox feel less like an academic / landing-page hybrid and more like a serious, reviewer-safe prevention economics workbench.

## Files changed

### Global design system
- `app/globals.css`
- `components/shell/BuildStatusStrip.tsx`
- `components/shell/OperatorReadableShell.tsx`

### Entry / education / pathway
- `app/page.tsx`
- `app/how-yield-works/page.tsx`
- `components/pathway/ConnectedPathwayFlow.tsx`
- `components/pathway/PathwayMap.tsx`
- `components/pathway/PathwayOverview.tsx`

### Scenario workbench
- `components/sandbox/LocalScenarioSandbox.tsx`
- `components/sandbox/ScenarioControlPanel.tsx`
- `components/sandbox/ScenarioInputEditor.tsx`
- `components/sandbox/DynamicScenarioComparisonTable.tsx`
- `components/sandbox/ProbabilisticOverlayPanel.tsx`
- `components/sandbox/DynamicInfluenceMapPanel.tsx`
- `components/sandbox/ValidationDisclosureStatusPanel.tsx`
- `components/economics/YieldCurve.tsx`
- `app/scenario-comparison/page.tsx`

### Review / packet pages
- `components/economics/RetainedTimelineClient.tsx`
- `components/assumptions/DynamicAssumptionLedger.tsx`
- `components/uncertainty/UncertaintyPanel.tsx`
- `components/uncertainty/SensitivityExplanationPanel.tsx`
- `components/validation/ValidationLimitsPanel.tsx`
- `components/reviewer-packet/ReviewerPacketView.tsx`
- `app/pathway-map/page.tsx`
- `app/validation-limits/page.tsx`

### QA / package
- `scripts/phase4m1-academic-ui-check.ts`
- `scripts/phase4m3-interactive-comprehension-check.ts`
- `scripts/phase4m5-deacademicized-workbench-check.ts`
- `package.json`
- `tsconfig.phase4d.json`

## Global design-system changes
- Converted academic notes, captions, table cells, and disclosure microcopy to the shared sans-serif UI system.
- Preserved a restrained workbench identity without browser-default academic/serif table styling.
- Added / reinforced workbench classes for accordion headers, status badges, stage-fragility strips, and 3-column input controls.
- Reworked fixed footer behavior to avoid overlap with long-page content.
- Preserved the minimal black/white system and restrained Symbia blue accent.

## Page-specific changes

### Logic Explorer
- Tightened hero-to-pathway spacing.
- Added restrained blue active styling to Stage 1 rather than black-filled active styling.
- Slightly softened and compressed stage cards.

### Scenario Yield
- Removed duplicative top KPI/status cards where the state strip already communicates active scenario, metric, validation, and boundary.
- Left-aligned accordion headers and visually grouped the triangle with the title.
- Reduced right-aligned helper text to small muted badges.
- Reorganized visible sequence into state strip, scenario setup, input controls, highlighted outputs, change explanation, charts, comparison, uncertainty/fragility, and validation/disclosure.
- Converted input controls into a 3-column desktop layout: scenario definition, pathway filters, and coverage.
- Preserved numeric inputs beside sliders and coverage person-count context.
- Elevated “what changed / why it changed” as a compact reviewer-trust panel.

### Charts
- Added restrained chart color system: active scenario in Symbia blue, baseline dark, other scenarios muted with dash patterns, and active uncertainty band in pale blue.
- Preserved CSV export and tooltip/callout behavior.
- Preserved technical packet chart container pattern.

### Assumption Ledger
- Converted table to denser sans-serif packet styling.
- Added edited/default badges and subtle edited-row highlighting.
- Reduced academic table feel.

### Uncertainty
- Added a compact stage-fragility strip tying qualitative uncertainty to pathway stages.
- Reduced abstract prose and clarified qualitative-only boundary.

### Validation Limits
- Converted Active vs Deferred lists into compact workbench cards with status badges.
- Preserved strong production-boundary language.

### Reviewer Packet
- Reduced stacked card repetition in the scenario summary.
- Converted scenario summary to a compact packet table.
- Preserved controlled-summary and not-audit-export boundaries.

## Deferred items
- No production deployment changes.
- No API or server-action architecture.
- No auth, tenanting, uploads, persistence, or external integrations.
- No real customer data flows.
- No live probabilistic inference.
- No new model behavior.
- No protected mechanics exposure.

## QA result
All Phase 4 local QA scripts passed:

- `phase4d:parity` — pass
- `phase4e:state-check` — pass
- `phase4f:adapter-check` — pass
- `phase4g:dynamic-wiring-check` — pass
- `phase4h:comparison-governance-check` — pass
- `phase4i:influence-map-check` — pass
- `phase4j:validation-disclosure-check` — pass
- `phase4k:final-qa-check` — pass
- `phase4m:local-readiness-check` — pass
- `phase4m1:academic-ui-check` — pass
- `phase4m2:comprehensive-ui-check` — pass
- `phase4m3:interactive-comprehension-check` — pass
- `phase4m4:workbench-density-check` — pass
- `phase4m5:deacademicized-workbench-check` — pass

## Model/math boundary confirmation
No Yield kernel logic, scenario calculations, q_t / A_t / rho_t mechanics, validation logic, data schemas, API assumptions, or protected mechanics were changed. This was a visual/layout/usability implementation pass only.
