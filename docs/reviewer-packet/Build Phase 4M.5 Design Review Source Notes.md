## Overall verdict

4M.4 is a meaningful improvement, but it is **not yet the optimal design direction**.

It now looks cleaner, more structured, and more reviewer-safe, but it still carries too much of a **hybrid academic-paper + landing-page + workbench** feel. The strongest next move is not more polish; it is **de-academicizing the UI and making the sandbox feel more like a controlled infrastructure workbench**.

The target should be:

**Infrastructure workbench with reviewer-safe technical notes**
not
**academic explainer wrapped in a landing-page shell**

If the academic elements did not already exist, I would **not** recommend adding them as a primary design language. I would keep the intellectual seriousness, notation discipline, and disclosure rigor, but render them through **product/workbench UI patterns**, not paper/report styling.

---

# 1. Global design assessment

## What is working

The 4M.4 patch successfully improved:

* left-nav orientation
* page-mode labeling
* pathway continuity
* scenario/state context
* reviewer-safe boundary language
* visual consistency across sections
* clearer distinction between Explorer, Review, and Packet areas

The top pathway indicator remains one of the strongest identity elements:

**Preventable → Action → Attribution → Contract → Retained**

Keep it.

## What now feels off

The main issue is that the sandbox still feels like three visual systems at once:

| Current layer              | Problem                                                                 |
| -------------------------- | ----------------------------------------------------------------------- |
| Landing-page hero language | Works on Logic Explorer, but should not dominate workbench pages        |
| Academic/report styling    | Tables, notes, italics, and dense explanatory prose feel too paper-like |
| Workbench UI               | Strongest direction, but not yet dominant enough                        |

The next patch should make the workbench system dominant.

## Highest-priority global fix

Remove default academic/browser styling everywhere:

* no serif table text
* no academic footnote typography as primary UI
* no heavy black table rules unless intentionally used
* no italic notes as the default disclosure style
* no centered accordion titles

Use a consistent sans-serif technical UI style across notes, tables, captions, and disclosures.

---

# 2. Direct answers to your concerns

## Should the UI retain the pseudo-academic / infrastructure / landing-page balance?

**No, not as currently balanced.**

The optimal balance should be:

| Mode                                | Recommended share |
| ----------------------------------- | ----------------: |
| Infrastructure workbench            |            60–70% |
| Reviewer-safe technical packet      |            20–30% |
| Landing-page / category explanation |           10% max |
| Academic-paper feel                 |              0–5% |

The MVK should feel like a **serious instrument**, not a paper and not a pitch page.

Use academic rigor, but not academic styling.

---

## Logic Explorer: should Stage 1 use blue border/text?

**Yes, but subtly.**

I would recommend:

* Stage 1 card: light blue border or blue-accented border
* “Preventable opportunity” title: blue only if the card is the active/current stage
* Body text: black/dark gray
* Background: white or very pale blue tint
* Avoid full black fill on the Logic Explorer stage card

Use black for primary CTA buttons, not for passive stage cards on the entry page.

Recommended active stage style:

```css
.stage-card.is-active {
  border-color: #4F63FF;
  box-shadow: 0 0 0 1px rgba(79, 99, 255, 0.12);
  background: #FFFFFF;
}

.stage-card.is-active .stage-title {
  color: #4F63FF;
}
```

## Logic Explorer: are the stage card sizes/shapes optimal?

**Not quite.**

The current cards are too boxy and a little too empty. They look like placeholder blocks rather than refined infrastructure UI.

Recommended:

* Card radius: **12–16px**
* Height: **112–128px**
* Width: equal columns, but not oversized
* Gap between cards: **12–16px**
* Stage label: small uppercase
* Stage title: 16–18px, semibold
* Optional 1-line description only if space allows

The current sharp rectangular cards should be softened slightly.

## Logic Explorer: is the spacing optimal?

**Close, but still too spacious.**

The hero is acceptable for the entry page, but the gap from hero to pathway preview can tighten.

Recommended:

* Top content start: good
* Hero paragraph: good
* CTA gap: good
* Gap from CTA row to Pathway Preview: reduce by ~20–30%
* Gap between Pathway Preview heading and stage cards: reduce slightly

---

# 3. Scenario Yield assessment

This is the most important page and the one most in need of the next patch.

## Main issue

Scenario Yield is trying to do too much at once:

* scenario tracker
* state strip
* KPI cards
* input controls
* edit explanation
* output cards
* charts
* comparison tables
* uncertainty
* pathway explanation
* validation

The content is directionally right, but the hierarchy is overloaded. Some subsections repeat status/context that could be removed or compressed.

## Accordion headers

Your instinct is correct.

The current accordion section titles should **not be centered**.

Recommended accordion header structure:

```text
▸ Select and edit scenarios                         6 selected
▸ Input controls                                    edited · population 10,000
▸ Highlighted outputs                               local deterministic output
```

But the right-side text should only remain if it adds real value.

In most cases, I would remove the far-right helper text or convert it into a small muted badge.

Recommended:

* Left-align all accordion titles.
* Put triangle + title together.
* Use right-side metadata only when it materially helps orientation.
* Do not center accordion text.
* Avoid long labels on the right.

## Scenario Yield content reduction

I recommend cutting or consolidating roughly **20–30% of the visible explanatory content** on this page.

Keep:

* scenario tracker
* input controls
* key outputs
* “what changed / why it changed”
* retained economics charts
* scenario comparison
* uncertainty/fragility
* validation

Reduce:

* repeated boundary notes
* repeated “local deterministic output” labels
* right-aligned accordion helper phrases
* academic prose explaining every subsection
* duplicated active scenario/metric/validation/boundary blocks

## State strip and KPI cards are partially redundant

Current page has both:

1. A top state strip
2. Four larger status cards repeating similar information

That is too much.

Recommended:

* Keep the compact state strip.
* Remove or reduce the larger duplicate status cards.
* Reuse the saved space for controls and outputs.

Better structure:

1. Page title/subtitle
2. Compact state strip
3. Scenario setup module
4. Input controls
5. Key outputs
6. What changed / why it changed
7. Charts
8. Comparison + uncertainty + validation

## Input controls: should they move to 3 columns?

**Yes, on desktop.**

A 3-column layout is better for this page.

Recommended grouping:

| Column              | Inputs                                                               |
| ------------------- | -------------------------------------------------------------------- |
| Scenario definition | population, intervention effect, program cost                        |
| Pathway filters     | action emergence, attribution-visible share, contract-realized share |
| Coverage            | low, rising, high                                                    |

This will reduce vertical consumption and allow users to see more outputs while adjusting assumptions.

Use responsive behavior:

```css
.input-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(240px, 1fr));
  gap: 16px 20px;
}
```

On narrower screens, collapse to 2 columns, then 1.

## Charts: should blue be added?

**Yes. This is now a high-priority fix.**

The current grayscale charts are credible but harder to interpret than needed. Since outputs are the primary value of the sandbox, chart readability matters.

Use blue strategically:

* Active/selected scenario: Symbia blue
* Baseline: black or dark gray
* Other scenarios: muted grays with dash patterns
* Uncertainty band: pale blue fill
* Avoid rainbow colors

Recommended chart rule:

**One active blue line. Everything else muted.**

This preserves the infrastructure-grade tone while making the primary outcome much easier to follow.

---

# 4. Page-by-page recommendations

## Logic Explorer

### Keep

* Large confident entry headline
* Three CTAs
* Pathway preview
* Minimal page composition

### Change

* Slightly reduce hero/pathway vertical gap
* Add subtle blue active styling to Stage 1
* Round stage cards slightly
* Add more refined card density
* Avoid black-filled stage cards here

### Do not change

* Do not turn this into a dashboard.
* Do not add charts here.
* Do not over-explain the kernel.

---

## How Yield Works

This page is mostly successful.

### Keep

* Education-layer positioning
* Five-stage explanation
* Concise conceptual framing

### Change

* De-academicize the note at the bottom
* Make footnote/caption sans-serif and more UI-like
* Slightly reduce vertical gap between text and stage cards

### Do not change

* Do not make this page interactive-heavy.
* It should remain a simple primer.

---

## Pathway Map

This is one of the strongest sections.

### Keep

* Operator / Technical review toggle
* Stage-level explanation
* Selected-stage panel
* Top pathway active-stage highlight

### Change

* Technical review table should be styled like a compact UI reference table, not an academic table.
* Right-side technical panel should not be obstructed by footer.
* Footer should never overlap page content.
* Consider blue-bordered active stage instead of full black fill if the black feels too heavy.

### Important fix

The fixed bottom disclosure/footer appears to overlap content on longer pages. This must be corrected globally.

Recommended:

* Either move the footer into normal document flow
* or add enough bottom padding to all pages
* or keep boundary text in the sidebar/state strip instead of fixed over content

---

## Scenario Yield

This should be the main 4M.5 focus.

### Must change

* Left-align accordion titles.
* Remove most right-aligned accordion helper text.
* Reduce duplicate status cards.
* Move controls into 3 columns.
* Add blue active-scenario chart styling.
* Reduce redundant explanatory prose.
* Make “what changed / why it changed” concise and prominent.
* Make the page feel like an operating console, not an academic appendix.

### Recommended new layout

```text
Page title
Short subtitle
State strip

Scenario setup
  Scenario tracker

Input controls
  3-column grouped controls

Highlighted outputs
  2-row compact KPI grid

What changed / why it changed
  compact explanation panel

Retained economics over time
  chart packet

Scenario comparison
  dense table

Uncertainty and fragility
  compact stage-fragility display

Validation and disclosure
  compact safety status
```

---

## Retained Timeline

This page is one of the better 4M.4 outcomes.

### Keep

* Compact state strip
* Purpose panel
* Metric cards
* Large chart packet
* Clear explanation that this is time-horizon interpretation, not another control page

### Change

* Add active scenario blue line
* Use pale blue active uncertainty band
* Consider adding a small right-side “How to read this” interpretation panel
* Reduce any redundant disclosure text

### Do not change

* Do not add more controls.
* This page should remain interpretation-focused.

---

## Uncertainty

The page is currently too sparse and text-forward.

### Recommended improvement

Add a visual **stage fragility strip**:

```text
Action emergence        moderate
Attribution visibility  high fragility
Contract realization    moderate
Retained value          sensitive
```

Use restrained badges or horizontal bars.

This would make uncertainty more comprehensible without pretending to be fully quantitative.

### Keep

* Qualitative-only boundary
* Sensitivity/fragiity distinction
* Safe driver categories

### Change

* Make the uncertainty explanation more visual
* Reduce abstract prose
* Tie uncertainty to the five-stage pathway

---

## Assumption Ledger

The content is useful, but the styling is too academic.

### Keep

* Current/default/status table
* Locked vs excluded distinction
* Active scenario explanation

### Change

* Make table fully sans-serif
* Use lighter table rules
* Use badges for edited/default
* Highlight edited rows subtly
* Add compact state strip for consistency
* Reduce thick black rule styling

Recommended:

* `edited` = small blue badge
* `default` = gray badge
* edited rows = very subtle blue-tinted row background

---

## Validation Limits

This page is important and strategically correct.

### Keep

* Current state
* Active vs deferred distinction
* “How to interpret this page”
* Strong boundary language

### Change

* Convert Active / Deferred lists into two clean cards
* Add status badges
* Reduce academic list styling
* Keep it concise and confidence-building

This page should feel like a **safety boundary card**, not a policy memo.

---

## Reviewer Packet

Good concept, but too card-heavy and vertically long.

### Keep

* “Controlled summary / not audit export”
* Scenario summary
* Assumption trace summary
* Pathway summary
* Includes / Excludes

### Change

* Make scenario summary more compact, likely table/list hybrid
* Reduce stacked card repetition
* Add a stronger top “packet status” module
* Ensure footer does not overlap content
* Use a packet/report feel, but not academic paper styling

Recommended packet framing:

```text
Reviewer-safe demo packet
Status: controlled summary
Boundary: not audit export
Scenario: active scenario
Validation: boundary set
Data: local reviewer-safe JSON
```

Then the rest should be compact.

---

# 5. Recommended next patch sequence

I recommend **one major next patch**, followed by one smaller chart-specific polish patch if needed.

## Phase 4M.5 — De-academicize + Workbench Hierarchy Patch

Primary goals:

1. Remove academic/browser-default styling.
2. Make Scenario Yield more operational and less redundant.
3. Fix accordion alignment.
4. Convert inputs to 3-column layout.
5. Add active blue chart emphasis.
6. Fix footer/content overlap.
7. Tighten global density.

This should be the next patch.

## Phase 4M.6 — Chart + Reviewer Packet Polish Patch

Only after 4M.5.

Primary goals:

1. Improve chart legends and active scenario emphasis.
2. Improve uncertainty visualizations.
3. Tighten Reviewer Packet into a cleaner export-like artifact.
4. Refine Assumption Ledger and Validation Limits.

---

---

# 6. Final recommendation

The 4M.4 patch moved in the right direction structurally, but the next optimal move is **not more content**.

The next optimal move is:

**less academic styling, less redundancy, more workbench density, stronger active-state clarity, and better chart legibility.**

The highest-value improvements are:

1. Fix footer overlap.
2. De-academicize typography/tables/notes.
3. Simplify Scenario Yield.
4. Left-align accordion headers.
5. Move controls to 3 columns.
6. Add blue active-scenario chart emphasis.
7. Tighten Reviewer Packet and Review pages.
