# Symbia Yield Phase 3B Step 7A — Static Demo Scaffold

## Implementation note

This scaffold implements the Step 7A foundation only: App Router route structure, static reviewer-safe JSON, validation helpers, AppShell, DemoBanner, NavigationShell, DisclosureFooter, and disclosure-first page placeholders.

It intentionally does not implement full feature components such as PathwayMap, ScenarioComparisonTable, YieldCurve, UncertaintyPanel, SensitivityExplanationPanel, AssumptionTraceDrawer, or ReviewerPacketView.

## Setup assumptions

Install dependencies and run locally:

```bash
npm install
npm run dev
```

Static build:

```bash
npm run build
```

The project is configured for static export compatibility using `output: "export"` in `next.config.mjs`.

## Disclosure checklist

- [x] All planned routes scaffolded
- [x] Local reviewer-safe JSON included
- [x] Validation scaffold included
- [x] AppShell renders global banner/navigation/footer
- [x] No API routes created
- [x] No server actions created
- [x] No live recalculation implemented
- [x] No protected internal fields intentionally included
- [x] No real customer data included
- [x] Every page communicates synthetic reviewer-safe non-production status

## Out of scope for Step 7A

- Production API
- Backend/server folders
- Server actions
- Live recalculation
- Real customer data
- Authentication/tenanting/uploads
- Protected internal view
- Full model graph
- Full feature components
- Production controller payload
- Pilot-calibrated outputs
- Recommendation engine
