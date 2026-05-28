## Overall assessment

The design direction is strong, but the **Framer-polished MVK is currently drifting too close to a landing-page aesthetic** in the opening/Logic Explorer view. That is acceptable for the first “what is this?” page, but not for the working pages. The MVK should feel like a **technical workbench with an introductory layer**, not a product homepage embedded inside an app.

The best current direction is:

**Landing page = category explanation**
**MVK = inspectable prevention economics workbench**
**Framer polish = visual discipline, not more marketing spaciousness**

## Comparison: landing page vs current MVK vs Framer variant

### 1. Symbia landing page visual language

Working well:

* Black/white restraint.
* Large, confident typography.
* Sparse visual system.
* Very quiet borders.
* Minimal accent color.
* Infrastructure-grade tone.

Risk:

* The landing page is intentionally spacious and editorial. If copied too literally into the MVK, the sandbox feels passive instead of usable.

### 2. Current MVK Dynamic Sandbox

Working well:

* Left sidebar makes it feel like a tool/workbench.
* Top pathway label gives strong orientation.
* Stage pathway language is clear and ownable.
* Disclosure/footer language reinforces reviewer safety.
* Scenario Yield page is moving toward real interactivity.

Weaknesses:

* Some pages are still too vertically loose.
* Scenario controls and outputs need stronger grouping.
* “What changed / why it changed” is not prominent enough.
* Charts/tables feel under-integrated relative to the rest of the design.
* Some content blocks feel like separate essays rather than coordinated workbench modules.

### 3. Framer-polished MVK variant

Working well:

* Hero typography is much more premium.
* Stage cards are cleaner and more visually legible.
* Rounded card treatment feels more modern.
* Page feels aligned with Symbia’s public brand.

Main risk:

* It currently feels too much like a **second landing page**. The giant hero, large top whitespace, pill buttons, and spacious pathway preview make the app feel less like a dynamic sandbox and more like a marketing explainer.

## Highest-priority corrections

### Must fix

#### 1. Reduce landing-page feel in the MVK home/Logic Explorer

The Framer hero is visually strong, but too large for an app entry state.

Recommended Framer edits:

* Hero max-width: **920–1040px**
* H1 size: reduce from apparent ~64–72px to **48–56px desktop**
* Hero section top padding: **96–120px**, not oversized vertical centering
* Gap from hero buttons to pathway preview: **72px max**
* Body paragraph width: **620–720px**
* Keep the big headline only on **Logic Explorer / entry page**, not repeated elsewhere.

React/CSS note:

```css
.page-hero {
  max-width: 1040px;
  padding-top: 96px;
  margin-left: auto;
  margin-right: auto;
}

.page-hero h1 {
  font-size: clamp(44px, 5vw, 56px);
  line-height: 0.98;
  letter-spacing: -0.04em;
}
```

#### 2. Tighten workbench page density

Scenario Yield and Retained Timeline should not use landing-page spacing. They need packet/workbench density.

Recommended spacing:

* Page max-width: **1120–1240px**
* Section gap: **48–64px**
* Card grid gap: **16–24px**
* Inside cards: **16–20px padding**
* Chart block padding: **20–24px**
* Table row height: **40–48px**
* Section labels: keep uppercase, but reduce vertical isolation.

Use this rule:

**Educational pages can breathe. Interactive pages should compress.**

#### 3. Standardize cards

The Framer stage cards are good, but they are slightly too soft/consumer-SaaS.

Recommended card pattern:

* Border: `1px solid #E5E7EB`
* Radius: **14–18px**, not overly pill-like
* Active border: blue only, not heavy
* Active card background: very light blue tint or white with blue border
* Avoid large rounded pills for serious technical workbench modules.

Suggested token set:

```css
--card-border: #E5E7EB;
--card-border-strong: #D1D5DB;
--accent-blue: #4F63FF;
--text-primary: #0A0A0A;
--text-secondary: #4B5563;
--text-muted: #7C8491;
--surface: #FFFFFF;
--surface-subtle: #F8FAFC;
--radius-card: 16px;
--radius-control: 8px;
--section-gap: 56px;
--panel-gap: 24px;
```

#### 4. Add stronger statefulness

The MVK needs to constantly tell the reviewer:
“What am I looking at, what is selected, what changed, and what is safe to conclude?”

Add a compact persistent state strip near the top of interactive pages:

```text
Active scenario: Rising + High | Metric: Annual retained economics | Validation: Pass | Boundary: Demo only
```

This should appear on:

* Scenario Yield
* Retained Timeline
* Review/Packet sections

Not necessary on pure education pages.

#### 5. Make “why output changed” more visible

In the Scenario Yield page, this should not be buried below charts/tables. It is central to trust.

Recommended layout:

* After input controls and highlighted outputs, add a compact **Change Explanation Panel**.
* Use 3–5 rows:

  * Input changed
  * Pathway stage affected
  * Directional effect
  * Sensitivity / fragility note
  * Boundary note

This is one of the most important reviewer-trust elements.

## Should fix

### 1. Sidebar should become slightly more workbench-like

Current sidebar is good. Preserve it.

Recommended refinements:

* Slightly stronger active state.
* Use consistent 2-digit numbering.
* Avoid too much collapsed mystery under Review/Packet.
* Add subtle section separators.
* Keep bottom disclaimer, but make it less visually intrusive.

Do not make the sidebar glossy or dark.

### 2. Top pathway label should remain

The top-right pathway line is excellent:

**Preventable → Action → Attribution → Contract → Retained**

Preserve it. It is one of the strongest pieces of product identity.

Refinement:

* Slightly reduce letter spacing if it becomes too wide.
* Keep it as a global orientation device.
* Consider highlighting the active stage on relevant pages.

### 3. Chart sections need a reusable “technical packet” container

Current charts are clear, but they need a stronger institutional/report feel.

Recommended chart block pattern:

* Header row: title, metric selector, download button.
* Subheader: one-sentence interpretation.
* Chart area.
* Notes below in smaller type.
* Optional right-side “interpretation” mini-panel.

This makes charts feel like review artifacts, not dashboard widgets.

### 4. Tables should be denser and more packet-like

For scenario comparison tables:

* Reduce row height.
* Use lighter grid lines.
* Make scenario names and key metric columns stronger.
* Avoid excessive prose inside cells.
* Use footnotes below the table rather than long in-table explanations.

## Optional polish

### 1. Use blue more sparingly

The blue accent should mean:

* selected
* active
* inspectable
* currently focused

Do not use blue as decoration.

### 2. Add small “mode” labels

Examples:

* Education layer
* Explanation layer
* Scenario layer
* Review layer
* Packet layer

This helps reviewers understand why page density changes across the app.

### 3. Use micro-legends for boundaries

For example:

```text
Synthetic only · Local calculation · No live customer data · Protected mechanics excluded
```

This should be consistently placed and not repeated too aggressively in the content body.

## Do not change

* Do not remove the left sidebar.
* Do not abandon the black/white/minimal system.
* Do not make it look like a SaaS analytics dashboard.
* Do not add color-coded financial dashboard styling.
* Do not over-expose protected mechanics just to look technical.
* Do not make every page as spacious as the landing page.
* Do not make the MVK feel like intervention/coaching software.

## Rubric scores

| Area                             |    Score | Assessment                                                                                           |
| -------------------------------- | -------: | ---------------------------------------------------------------------------------------------------- |
| Brand alignment                  |  4.5 / 5 | Very strong; Framer version aligns well with Symbia’s public identity.                               |
| Infrastructure credibility       |    4 / 5 | Strong, but must avoid landing-page softness.                                                        |
| Workbench usability              |  3.5 / 5 | Improving; needs denser interactive patterns.                                                        |
| Reviewer trust                   |    4 / 5 | Strong disclaimers and logic pathway; “why changed” needs more prominence.                           |
| Information hierarchy            | 3.75 / 5 | Good headings; interactive pages need clearer grouping.                                              |
| Density balance                  |    3 / 5 | Main weakness. Too sparse in places, especially Framer/home and some scenario sections.              |
| IP-safe transparency             |  4.5 / 5 | Strong boundary language.                                                                            |
| Framer-to-React implementability |    4 / 5 | Implementable if converted into tokens, layout primitives, and reusable card/chart/table components. |

## Priority ranking

### Must fix

1. Reduce hero scale and landing-page feel inside the MVK.
2. Tighten Scenario Yield and Retained Timeline density.
3. Standardize card, chart, and table tokens.
4. Add persistent scenario/state context.
5. Elevate “what changed / why it changed.”

### Should fix

1. Strengthen sidebar active state.
2. Make chart containers more packet-like.
3. Compress tables and reduce prose density.
4. Use consistent page-mode labels.

### Optional polish

1. Subtle active-stage highlighting in top pathway.
2. More disciplined blue accent usage.
3. Small reviewer-safe disclosure badges.

### Do not change

1. Left-nav workbench structure.
2. Minimal black/white identity.
3. Stage-pathway conceptual language.
4. Synthetic-demo safety language.
5. Separation between education, scenario, review, and packet layers.
