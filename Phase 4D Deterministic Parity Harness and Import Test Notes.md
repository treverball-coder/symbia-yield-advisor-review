# Phase 4D Deterministic Parity Harness and Minimal Sandbox Import Test Notes

Status: implemented
Visible UI changed: no
Production API routes added: no
Server actions added: no
Probabilistic overlay added: no
Real customer data added: no

## Purpose

Phase 4D integrates the Phase 4C deterministic TypeScript engine files into the Step 7I.1 Next.js project structure and adds a minimal local parity/import script.

## Files added

- `scripts/phase4d-parity-check.ts`
- `tsconfig.phase4d.json`
- `lib/sandbox/*`
- `data/sandbox/*`

## Files modified

- `package.json` adds `phase4d:parity`
- `lib/constants/forbidden-fields.ts` extended from Phase 4C

## Run command

```bash
npm run phase4d:parity
```

## Boundary

This remains a local deterministic synthetic sandbox test. It does not wire the engine into visible UI controls and does not introduce production execution behavior.
