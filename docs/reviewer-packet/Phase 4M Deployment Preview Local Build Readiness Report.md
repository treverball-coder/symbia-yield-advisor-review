# Phase 4M Deployment Preview / Local Build Readiness Report v0.1

**Status:** Preview-ready for local reviewer/demo use, subject to local dependency installation.  
**Scope:** Local build and optional preview deployment readiness only.  
**Not in scope:** production deployment, pilot deployment, production API architecture, customer-data workflow, security-reviewed release, or production model execution.

---

## 1. Executive summary

Phase 4M confirms that the Symbia Yield dynamic sandbox is packaged coherently for local install, local QA execution, local preview, and optional reviewer-facing preview deployment.

The artifact remains:

- synthetic
- reviewer-safe
- local/demo oriented
- non-production
- not pilot-calibrated
- not a production recommendation engine
- not a live probabilistic inference engine

The strongest available local QA sequence passed in this workspace. A full Next.js build was attempted but could not run because `node_modules` is not installed and the `next` binary is unavailable in the execution environment. The package includes `package-lock.json`, dependency definitions, and clear local install instructions so the build can be run locally after `npm ci`.

---

## 2. Project structure inspection

### Root structure

Key root-level assets include:

- `app/`
- `components/`
- `data/`
- `docs/reviewer-packet/`
- `hooks/`
- `lib/`
- `scripts/`
- `package.json`
- `package-lock.json`
- `tsconfig.json`
- `tsconfig.phase4d.json`
- `next.config.mjs`
- `tailwind.config.ts`
- `postcss.config.mjs`
- Phase 4 QA reports and reviewer-packet markdown files

### App pages

- `app/page.tsx`
- `app/how-yield-works/page.tsx`
- `app/pathway-map/page.tsx`
- `app/scenario-comparison/page.tsx`
- `app/yield-curve/page.tsx`
- `app/uncertainty-sensitivity/page.tsx`
- `app/assumption-trace/page.tsx`
- `app/validation-limits/page.tsx`
- `app/reviewer-packet/page.tsx`

### Sandbox modules

- `lib/sandbox/deterministicEngine.ts`
- `lib/sandbox/validation.ts`
- `lib/sandbox/parityHarness.ts`
- `lib/sandbox/scenarioState.ts`
- `lib/sandbox/probabilisticAdapter.ts`
- `lib/sandbox/dynamicComparison.ts`
- `lib/sandbox/influenceMapState.ts`
- `lib/sandbox/validationSummary.ts`
- `lib/sandbox/disclosureGuards.ts`
- `lib/sandbox/outputFormatters.ts`
- `lib/sandbox/schemaTypes.ts`

### Sandbox data

- `data/sandbox/scenarioDefaults.json`
- `data/sandbox/parityFixtures.json`
- `data/sandbox/sandboxMetadata.json`
- `data/sandbox/syntheticProbabilisticSummaries.json`

### Reviewer packet

The reviewer packet exists in root-level markdown files and is mirrored in `docs/reviewer-packet/`.

### QA scripts

- `scripts/phase4d-parity-check.ts`
- `scripts/phase4e-state-check.ts`
- `scripts/phase4f-probabilistic-adapter-check.ts`
- `scripts/phase4g-dynamic-wiring-check.ts`
- `scripts/phase4h-comparison-governance-check.ts`
- `scripts/phase4i-influence-map-check.ts`
- `scripts/phase4j-validation-disclosure-check.ts`
- `scripts/phase4k-final-qa-check.ts`
- `scripts/phase4m-local-readiness-check.ts`

---

## 3. Dependency and install readiness

### Package manager

Recommended package manager: `npm`.

Reason: `package-lock.json` is present.

### Node version assumption

Recommended local Node version: Node 20+ or Node 22 LTS-compatible environment.

Workspace check used:

```bash
node -v
# v22.16.0
npm -v
# 10.9.2
```

### Key dependencies

Runtime dependencies:

- `next`
- `react`
- `react-dom`

Dev dependencies:

- `typescript`
- `@types/node`
- `@types/react`
- `@types/react-dom`
- `tailwindcss`
- `postcss`
- `autoprefixer`
- `eslint`
- `eslint-config-next`

### Install command

```bash
npm ci
```

### Local dev command

```bash
npm run dev
```

### Build command

```bash
npm run build
```

### QA command sequence

```bash
npm run phase4d:parity
npm run phase4e:state-check
npm run phase4f:adapter-check
npm run phase4g:dynamic-wiring-check
npm run phase4h:comparison-governance-check
npm run phase4i:influence-map-check
npm run phase4j:validation-disclosure-check
npm run phase4k:final-qa-check
npm run phase4m:local-readiness-check
```

---

## 4. Local build readiness

### Checks completed in this workspace

The following passed:

```bash
npm run phase4d:parity
npm run phase4e:state-check
npm run phase4f:adapter-check
npm run phase4g:dynamic-wiring-check
npm run phase4h:comparison-governance-check
npm run phase4i:influence-map-check
npm run phase4j:validation-disclosure-check
npm run phase4k:final-qa-check
npm run phase4m:local-readiness-check
```

### Full Next.js build status

Attempted:

```bash
npm run build
```

Result:

```text
sh: 1: next: not found
```

Interpretation: full Next.js build was not available in this workspace because dependencies are not installed. This is not a sandbox logic failure. Run `npm ci` locally, then run `npm run build`.

---

## 5. Local preview instructions

### Step 1 — Unzip

```bash
unzip symbia-yield-dynamic-sandbox-phase4m-preview-ready.zip
cd symbia-yield-dynamic-sandbox-phase4m-preview-ready
```

If the ZIP extracts into a nested directory, `cd` into the extracted app root containing `package.json`.

### Step 2 — Install dependencies

```bash
npm ci
```

### Step 3 — Run QA scripts

```bash
npm run phase4d:parity
npm run phase4e:state-check
npm run phase4f:adapter-check
npm run phase4g:dynamic-wiring-check
npm run phase4h:comparison-governance-check
npm run phase4i:influence-map-check
npm run phase4j:validation-disclosure-check
npm run phase4k:final-qa-check
npm run phase4m:local-readiness-check
```

### Step 4 — Run local development server

```bash
npm run dev
```

### Step 5 — Open local preview

Open:

```text
http://localhost:3000
```

Recommended dynamic sandbox page:

```text
http://localhost:3000/scenario-comparison
```

### Step 6 — Reviewer demo sequence

1. Open with the disclosure boundary.
2. Navigate to Scenario Comparison.
3. Select scenarios.
4. Edit one approved synthetic assumption.
5. Show local retained economics update.
6. Show dynamic yield curve update.
7. Show conservative scenario comparison order.
8. Show uncertainty/fragility overlay.
9. Show influence-map highlighting.
10. Show validation/disclosure status panel.
11. Close with deferred Phase 5 production/API architecture.

---

## 6. Optional Vercel preview guidance

The app appears suitable for **preview-only deployment assessment** after local dependency install and successful `npm run build`.

Preview-only deployment steps:

```bash
npm ci
npm run build
```

Then deploy to Vercel preview from the repository or upload package.

Required preview disclaimers:

- Synthetic sandbox
- Reviewer-safe
- Local/demo preview only
- No live customer data
- No production API
- Not pilot-calibrated
- Not a production recommendation
- Protected mechanics excluded
- Probabilistic overlay only
- Production architecture deferred

Preview deployment must not be represented as production software, pilot readiness, customer onboarding, or production model execution.

---

## 7. Build/runtime risk audit

| Risk | Status | Notes |
|---|---:|---|
| Missing dependencies | Known | Run `npm ci` locally. |
| TypeScript sandbox compile | Passed through QA scripts | Uses `tsconfig.phase4d.json`. |
| Full Next.js build | Not completed in workspace | `next` unavailable until dependencies installed. |
| Client/server boundary issues | Low/unknown until full build | No server actions or API routes detected. |
| JSON imports | Low | QA scripts load sandbox JSON successfully. |
| Chart rendering | Low/unknown until browser preview | Dynamic yield curve should be checked visually. |
| Hydration issues | Low/unknown until browser preview | Run `npm run dev` locally. |
| Path alias issues | Low/unknown until full build | QA compile includes path alias config. |
| Package scripts | Pass | Phase 4M script verifies presence. |
| Static assets | Low | No new required external assets added in Phase 4M. |
| Forbidden-field false positives | Managed | Safe disclosure containers accounted for. |
| Disclosure visibility | Pass | Required labels represented. |

---

## 8. No-production boundary audit

Verified by Phase 4M local readiness check:

- no `app/api` directory
- no `pages/api` directory
- no route handlers added
- no server actions detected
- no uploads
- no auth/tenanting surface
- no real-data identifiers in runtime source
- no external integrations added
- no production recommendation language detected
- no protected probabilistic internals exposed
- no production controller payloads added

---

## 9. Reviewer packet integrity check

Included and mirrored in `docs/reviewer-packet/`:

- `README Reviewer Guide.md`
- `Phase 4L Demo Narrative.md`
- `Technical Reviewer Guide.md`
- `Operator Walkthrough Script.md`
- `Investor Advisor Framing Notes.md`
- `Reviewer FAQ.md`
- `Limitations and Deferred Items.md`
- `Recommended Reviewer Packet Structure.md`
- `Phase 4K Final Dynamic Sandbox QA Packet.md`
- `Phase 4M Deployment Preview Prompt.md`

This Phase 4M report should also be treated as part of the reviewer/deployment readiness packet.

---

## 10. Preview disclaimer hardening

Required disclosure labels are represented:

- Synthetic sandbox
- Reviewer-safe
- Local calculation only
- No live customer data
- No production API
- Not pilot-calibrated
- Not a production recommendation
- Protected mechanics excluded
- Probabilistic overlay only
- Production architecture deferred

No runtime behavior was changed for Phase 4M.

---

## 11. Final local verification sequence

Run locally after `npm ci`:

```bash
npm run phase4d:parity
npm run phase4e:state-check
npm run phase4f:adapter-check
npm run phase4g:dynamic-wiring-check
npm run phase4h:comparison-governance-check
npm run phase4i:influence-map-check
npm run phase4j:validation-disclosure-check
npm run phase4k:final-qa-check
npm run phase4m:local-readiness-check
npm run build
npm run dev
```

---

## 12. Known limitations

- Synthetic-only
- Local/demo preview only
- Deterministic recalculation only
- Probabilistic overlay only
- No live Bayesian inference
- No pilot calibration
- No real customer data
- No production API
- No persistence
- No authentication or tenanting
- No production controller payloads
- No deployment/security/legal review completed
- Full Next.js build must be run after dependency installation in a local environment

---

## 13. Acceptance criteria

Phase 4M acceptance criteria are met because:

- local build/preview instructions are clear
- package scripts are coherent
- all Phase 4 QA scripts passed in this workspace
- no production behavior was introduced
- no protected internals were exposed
- reviewer packet is included
- disclosure boundaries are preserved
- q_t / A_t / rho_t separation is preserved
- final preview-ready ZIP can be produced

Remaining local action: run `npm ci` and `npm run build` in a dependency-installed environment.

---

## 14. Final status

**Phase 4M status:** complete as deployment-preview/local-build-readiness packaging.

Recommended next workstream:

**Phase 4N — Demo Screenshot Capture and Reviewer Walkthrough Assets**

Rationale: before Phase 5 production/API architecture, capture a polished reviewer walkthrough with screenshots, demo sequence, and talking points. This gives advisors, reviewers, and design partners a cleaner artifact without prematurely shifting into production architecture.
