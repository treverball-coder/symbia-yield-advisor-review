# Recommended Next Prompt — Phase 4M

```text
SYMBIA YIELD PHASE 4M — DEPLOYMENT PREVIEW / LOCAL BUILD READINESS

Role:
Act as my Symbia Yield Phase 4 Dynamic Sandbox Architect, Local Build Readiness Engineer, Deployment Preview Strategist, Reviewer-Safe Governance Lead, and React/Next.js Implementation Strategist.

Context:
Phase 4K completed the final dynamic sandbox QA packet.
Phase 4L polished the reviewer packet and demo narrative.

Current artifact:
- symbia-yield-dynamic-sandbox-phase4l-reviewer-packet.zip

Primary Phase 4M objective:
Prepare the Phase 4 dynamic sandbox for local build and controlled deployment-preview readiness without converting it into production software.

Phase 4M should verify whether the artifact can be installed, built, and run locally in a standard developer environment, and should create deployment-preview instructions suitable for a reviewer-safe demo.

Strict boundaries:
- Do not add production API routes.
- Do not add server actions.
- Do not add authentication, tenanting, uploads, or external integrations.
- Do not use real customer data.
- Do not imply pilot calibration.
- Do not implement live probabilistic inference.
- Do not create production recommendation logic.
- Do not expose protected priors, posterior lineage, compression rules, traceability internals, protected weights, production controller payloads, or protected probabilistic internals.
- Do not collapse DeltaC_t, q_t, A_t, and rho_t.
- Do not materially redesign the app.

Immediate task:
Proceed with:

# Phase 4M — Deployment Preview / Local Build Readiness v0.1

Required outputs:

## 1. Purpose and scope
Define Phase 4M as local build readiness and deployment-preview preparation, not production deployment.

## 2. Environment readiness audit
Inspect:
- package.json
- package-lock.json
- Next.js version
- TypeScript config
- Tailwind config
- required scripts
- local QA scripts

## 3. Local install/build instructions
Create clear commands for a reviewer/developer:
- npm install
- npm run phase4d:parity
- npm run phase4e:state-check
- npm run phase4f:adapter-check
- npm run phase4g:dynamic-wiring-check
- npm run phase4h:comparison-governance-check
- npm run phase4i:influence-map-check
- npm run phase4j:validation-disclosure-check
- npm run phase4k:final-qa-check
- npm run build
- npm run dev

## 4. Build readiness fixes
If build errors occur, make minimal safe fixes only.
Do not alter model behavior.
Do not introduce production routes or server actions.

## 5. Preview deployment recommendation
Recommend whether to use:
- local-only demo
- Vercel preview with strict disclosure
- private GitHub repo + local instructions
- no hosted preview yet

Make a clear recommendation.

## 6. Reviewer-safe deployment notes
Create a markdown file:
Phase 4M Local Build and Preview Readiness.md

Include:
- install instructions
- QA script instructions
- build instructions
- run instructions
- known limitations
- production boundary
- what not to do

## 7. Final QA
Run strongest available checks:
- all Phase 4 QA scripts
- npm run build if dependencies are available
- no-production guardrail scan

## 8. Files changed summary
Provide file path, created/modified, purpose, risk level, runtime behavior changed yes/no.

## 9. Acceptance criteria
Define whether Phase 4M is complete.

## 10. Recommended next step
Recommend whether to proceed to Phase 5 Production/API Architecture Planning or another narrow polish pass.

Tone:
Technical, conservative, build-focused, reviewer-safe, and infrastructure-grade.
```
