# Phase 4M.6 — Scenario Workbench Clarity + External-Audience Readiness Patch

## Status
Complete.

## Objective
Make the Symbia Yield Dynamic Sandbox more clearly communicate that Yield shows what must be true for upstream prevention to work economically under action, attribution, contract, and retained-value filters.

## Scope boundary
This patch changed UX hierarchy, copy, chart layout, comparison-table presentation, and external-reviewer clarity only.

It did not change:
- Yield kernel logic
- scenario calculations
- q_t / A_t / rho_t mechanics
- validation logic
- source data schemas
- production boundaries
- protected mechanics

## Global pathway highlight updates
- Logic Explorer highlights Preventable.
- How Yield Works highlights Preventable.
- Pathway Map highlights the selected stage through the top pathway rail event.
- Scenario Yield highlights Retained.
- Retained Timeline highlights Retained.
- Uncertainty highlights Attribution by default.
- Assumption Ledger highlights Action.
- Validation Limits highlights Contract.
- Reviewer Packet highlights Retained.

## Scenario Yield hierarchy updates
Scenario Yield now shows only the page title/subtitle, state strip, and compact active scenario/output summary by default.

All major workbench containers are collapsed by default and ordered as:
1. Select and edit scenarios
2. Input controls
3. Highlighted outputs
4. Outcome curves
5. Dynamic local comparison
6. Uncertainty and fragility
7. Why output changed
8. Validation and disclosure
9. Pathway preserved

## Outcome curve updates
- All outcome charts are now housed under one Outcome curves container.
- The primary chart remains large.
- Additional outcome curves appear together inside the same expanded container.
- Fixed-width chart overflow was removed so charts render full-width within their containers.
- Active scenario remains Symbia blue.
- Baseline remains dark.
- Other comparison scenarios remain muted/dashed.
- Active uncertainty band remains pale blue.

## Comparison table updates
- Removed the Eligibility column.
- Moved Validation immediately after Scenario.
- Added Breakeven and Primary driver display fields.
- Added a compact fragility legend.
- Removed internal phase language from comparison interpretation copy.

## Validation/disclosure updates
- Renamed the confusing Blocking column to Safeguard.
- Replaced yes/no blocking language with gated/active safeguard language.
- Reframed fail-closed messaging as protective gate behavior.

## External-audience copy updates
- Logic Explorer now frames Yield as showing what must survive action, attribution, contract, and retained-value filters before upstream prevention becomes economically workable.
- Scenario Yield now frames bounded scenario design around when prevention economics hold, weaken, or fail.
- Internal phase/build language was removed from visible comparison and validation copy.

## Reviewer Packet updates
- Top pathway rail highlights Retained.
- Packet status remains controlled summary / not audit export.
- Includes / Excludes now appear before the Pathway Summary to establish review boundary before interpretation.

## QA
Passed:
- phase4d:parity
- phase4e:state-check
- phase4f:adapter-check
- phase4g:dynamic-wiring-check
- phase4h:comparison-governance-check
- phase4i:influence-map-check
- phase4j:validation-disclosure-check
- phase4k:final-qa-check
- phase4m:local-readiness-check
- phase4m1:academic-ui-check
- phase4m2:comprehensive-ui-check
- phase4m3:interactive-comprehension-check
- phase4m4:workbench-density-check
- phase4m5:deacademicized-workbench-check
- phase4m6:scenario-workbench-clarity-check

## Final status
Phase 4M.6 is complete and ready for local review.
