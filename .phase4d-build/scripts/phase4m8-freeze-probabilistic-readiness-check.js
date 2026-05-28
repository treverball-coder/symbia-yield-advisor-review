"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
function read(path) { return (0, node_fs_1.readFileSync)(path, "utf8"); }
function assertCheck(condition, message) { if (!condition)
    throw new Error(message); }
const globals = read("app/globals.css");
const scenarioPage = read("app/scenario-comparison/page.tsx");
const localSandbox = read("components/sandbox/LocalScenarioSandbox.tsx");
const timeline = read("components/economics/RetainedTimelineClient.tsx");
const validationLimits = read("components/validation/ValidationLimitsPanel.tsx");
const reviewerPacket = read("components/reviewer-packet/ReviewerPacketView.tsx");
const topStage = read("components/shell/TopStageRail.tsx");
const comparison = read("components/sandbox/DynamicScenarioComparisonTable.tsx");
const assumptionLedger = read("components/assumptions/DynamicAssumptionLedger.tsx");
const report = read("Phase 4M.8 Freeze Candidate and Probabilistic Readiness Patch Report.md");
assertCheck(!(0, node_fs_1.existsSync)("app/api"), "No app/api directory may exist.");
assertCheck(globals.includes("Freeze-candidate typography QA") && globals.includes("Final freeze typography QA") && globals.includes("word-spacing: normal") && globals.includes("font-kerning: normal"), "Typography QA rules must be present.");
assertCheck(scenarioPage.includes("fail to clear retained-value and ROI conditions"), "Scenario Yield subtitle must clarify retained-value and ROI conditions without undefined threshold language.");
assertCheck(!scenarioPage.includes("fall below the retained-value threshold"), "Scenario Yield must not use undefined retained-value threshold language.");
assertCheck(localSandbox.includes("positive retained dollars do not necessarily mean the scenario clears cost or ROI thresholds"), "Scenario Yield must explain retained dollars versus ROI/breakeven clearance.");
assertCheck(localSandbox.includes("Cumulative retained economics do not exceed program cost over the demo horizon"), "Breakeven helper must clarify Not reached.");
assertCheck(timeline.includes("Cumulative retained economics do not exceed program cost"), "Retained Timeline must use consistent breakeven clarification.");
assertCheck(validationLimits.includes("Current sandbox state: deterministic local calculation with qualitative uncertainty overlays") && validationLimits.includes("Probabilistic runtime, posterior updating, and pilot-calibrated confidence are deferred"), "Validation Limits must state deterministic/probabilistic boundary.");
assertCheck(reviewerPacket.includes("Intended use: review pathway logic, assumptions, limits, and scenario interpretation"), "Reviewer Packet must include intended-use clarification.");
assertCheck(topStage.includes('pathname === "/"') && topStage.includes('"Preventable"') && topStage.includes('"Retained"') && topStage.includes('"Contract"'), "Top pathway highlight behavior must remain explicit.");
assertCheck(comparison.includes("Fragility legend") && !comparison.includes("Eligibility</th>"), "Comparison table must remain operator-facing and eligibility-free.");
assertCheck(assumptionLedger.includes("all default") && assumptionLedger.includes("edited"), "Assumption Ledger must continue to distinguish default versus edited assumptions.");
assertCheck(report.includes("Ready to freeze before probabilistic runtime implementation"), "Patch report must state freeze readiness.");
console.log("phase4m8: freeze candidate and probabilistic-readiness check passed");
