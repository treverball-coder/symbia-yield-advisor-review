# Phase 4M.1 Dev Build Review, Issue Triage, and Patch Pass v0.1

Status: complete  
Runtime behavior: changed UI layout/styling only; no model behavior changed  
Current package basis: symbia-yield-dynamic-sandbox-phase4m-preview-ready.zip

## 1. Screenshot review

### Screenshot: Scenario Comparison page

What looked correct:

- The Phase 4 dynamic sandbox was present on the Scenario Comparison page.
- Local scenario controls, retained-economics metrics, validation status, uncertainty/fragility overlay, influence map, and yield curve were all represented.
- The app preserved reviewer-safe language and non-production boundaries.
- The page had already moved away from the earlier black-background style into a lighter monochrome direction.

What looked confusing:

- The page read as a stacked dashboard rather than a reviewer-safe technical manuscript.
- The left static scenario card list consumed too much horizontal space and made the dynamic sandbox column narrow.
- The scenario tracker was difficult to scan because scenarios appeared as separate cards instead of a simple table.
- Input controls were visually heavy and vertically long, which made the active scenario editing workflow feel buried.
- Disclosure/status material appeared as badges, cards, and panels instead of formal notes tied to the relevant component.

Trust risk:

- The UI density and card layout could make the artifact feel like a generic SaaS dashboard rather than a controlled reviewer artifact.
- The scenario tracker readability issue could undermine confidence during a live walkthrough.

Severity:

- Overall academic design pivot: polish, but blocking before 4N because final screenshots should not be captured from the old card-heavy layout.
- Scenario tracker readability: blocker before 4N.

## 2. Issue triage table

| Issue | Location | Severity | Recommended action | Fix now vs defer | Rationale |
|---|---:|---:|---|---:|---|
| Scenario tracker unreadable / too card-heavy | Scenario tracker / left dynamic sandbox controls | Blocker | Convert to APA-style scenario table with Include, Active edit, Scenario, Context, State, Calculation, Validation columns | Fix now | Directly affects demo navigation and reviewer trust. |
| Dynamic sandbox constrained by old left sidebar layout | ScenarioComparisonClient / ScenarioYieldLayout | Important | Move static scenario reference below the dynamic sandbox and let the dynamic sandbox use full manuscript width | Fix now | Dynamic controls need room to be readable. |
| Card-heavy modern dashboard styling | Key Phase 4 sandbox components | Important | Replace rounded cards with thin horizontal rules and manuscript-style sections | Fix now | Supports requested academic pivot and improves credibility. |
| Status badges / banners feel decorative | DynamicDisclosureStrip, validation/disclosure panels | Important | Convert disclosures into formal academic notes beginning with “Note.” | Fix now | Keeps guardrails visible without dashboard clutter. |
| Tables still dashboard-styled | Dynamic scenario comparison, static scenario table, controls | Important | Reformat into APA-style tables with top/header/bottom rules and no vertical grid lines | Fix now | Aligns with requested NEJM/eLife/APA direction. |
| q_t / A_t / rho_t pathway needs preservation | Local sandbox / influence map / path note | Important | Preserve explicit DeltaC_t → q_t → A_t → rho_t → ROI copy | Fix now | Maintains kernel governance. |
| Full app-wide academic remaster | All pages | Defer | Apply global no-rounded/no-shadow guardrail now; deeper page-by-page remaster later if needed | Partial now | Phase 4M.1 should not become a full redesign beyond the screenshot-blocking defects. |

## 3. Reviewer-safe language audit

No new production claims were introduced.

Preserved or strengthened phrases:

- “not a production recommendation”
- “local deterministic synthetic output”
- “reviewer-safe overlay”
- “not live inference”
- “protected mechanics excluded”
- “production architecture deferred”

Replaced UI posture:

- Decorative disclosure pills were converted into academic notes.
- Comparison/ranking remains framed as “validation-gated synthetic comparison order,” not “best” or “recommended.”

## 4. q_t / A_t / rho_t integrity review

The UI still preserves:

DeltaC_t → q_t → A_t → rho_t → ROI

Confirmed:

- Scenario input editor keeps q_t, A_t, and rho_t as separate rows.
- Dynamic influence map keeps q_t, A_t, and rho_t as separate stages.
- Pathway preservation note remains visible.
- No comparison table or metric panel collapses q_t/A_t/rho_t into a single black-box ROI score.

## 5. Dynamic behavior review

The patched UI clarifies that:

- deterministic outputs recalculate locally;
- uncertainty/fragility is reviewer-safe overlay only;
- influence-map highlighting is explanatory only;
- production probabilistic runtime remains deferred;
- all dynamic behavior remains synthetic and local.

## 6. Patch implemented

Patch classification: light UI patch, blocker-level before Phase 4N screenshot capture.

Implemented:

- academic manuscript-style CSS utilities;
- global no-rounded/no-shadow guardrail;
- full-width dynamic sandbox layout;
- APA-style scenario tracker table;
- APA-style synthetic input control table;
- APA-style dynamic comparison table;
- academic disclosure footnotes;
- non-card validation/disclosure panel;
- non-card probabilistic overlay table;
- non-card influence-map explanatory layout;
- updated left rail to Phase 4 dynamic sandbox language;
- added Phase 4M.1 academic UI QA script.

## 7. QA after patch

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

Build note:

- npm run build was attempted but could not run in this workspace because node_modules is not installed and next is unavailable.
- Local user environment should run npm ci before npm run build.

## 8. Acceptance criteria

Phase 4M.1 is complete because:

- the screenshot concerns were triaged;
- scenario tracker readability was addressed;
- academic manuscript-style UI direction was implemented for the active dynamic sandbox path;
- reviewer-safe disclosures remain present;
- q_t/A_t/rho_t separation remains preserved;
- no production behavior was introduced;
- all local Phase 4 QA checks passed.

Status: ready for renewed local review. Proceed to Phase 4N only after reviewing the patched build screenshots.
