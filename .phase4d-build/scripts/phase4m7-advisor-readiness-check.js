"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
function read(path) { return (0, node_fs_1.readFileSync)(path, "utf8"); }
function assertCheck(condition, message) { if (!condition)
    throw new Error(message); }
const topStage = read("components/shell/TopStageRail.tsx");
const localSandbox = read("components/sandbox/LocalScenarioSandbox.tsx");
const comparison = read("components/sandbox/DynamicScenarioComparisonTable.tsx");
const validation = read("components/sandbox/ValidationDisclosureStatusPanel.tsx");
const curve = read("components/economics/YieldCurve.tsx");
const assumptionLedger = read("components/assumptions/DynamicAssumptionLedger.tsx");
const validationLimits = read("components/validation/ValidationLimitsPanel.tsx");
const reviewerPacket = read("components/reviewer-packet/ReviewerPacketView.tsx");
const scenarioPage = read("app/scenario-comparison/page.tsx");
const homePage = read("app/page.tsx");
const report = read("Phase 4M.7 Final QA and Advisor Readiness Freeze Candidate Report.md");
assertCheck(!(0, node_fs_1.existsSync)("app/api"), "No app/api directory may exist.");
assertCheck(topStage.includes('pathname === "/"') && topStage.includes('"Preventable"') && topStage.includes('"Retained"') && topStage.includes('"Contract"'), "Top pathway highlight defaults must remain explicit.");
assertCheck(topStage.includes("symbia-active-stage"), "Top pathway must support selected-stage updates from Pathway Map.");
assertCheck(homePage.includes("what must survive action, attribution, contract, and retained-value filters"), "Logic Explorer must preserve the core advisor-facing message.");
assertCheck(scenarioPage.includes("fail to clear retained-value and ROI conditions"), "Scenario Yield should use external-facing retained-value and ROI condition language.");
assertCheck(localSandbox.includes('DetailsSection title="Select and edit scenarios"') && localSandbox.includes('DetailsSection title="Pathway preserved"'), "Scenario Yield ordered containers must remain present.");
assertCheck(!localSandbox.includes('open={true}') && !localSandbox.includes('open = true'), "Major Scenario Yield sections should not be forced open by default.");
assertCheck(localSandbox.includes("Prevention economics is only credible if the pathway remains separated"), "Pathway preserved explanation must remain explicit.");
assertCheck(curve.includes("#4F63FF") && curve.includes("Active scenario uses the blue line"), "Chart active-scenario color discipline must remain intact.");
assertCheck(curve.includes("w-full overflow-visible"), "Charts must remain responsive/full width.");
assertCheck(!comparison.includes("Eligibility</th>") && comparison.includes("<th>Validation</th>") && comparison.includes("Fragility legend"), "Comparison table must remain operator-facing and include fragility legend.");
assertCheck(!comparison.includes("Phase 4H") && !comparison.includes("current phase") && !comparison.includes("implementation"), "Comparison table copy must not include internal build/phase language.");
assertCheck(!validation.includes("Blocking</th>") && validation.includes("Safeguard") && validation.includes("protective gate"), "Validation/disclosure table must use safeguard language.");
assertCheck(!validationLimits.includes("fail closed") && validationLimits.includes("These limits are intentional"), "Validation Limits must frame safeguards as intentional boundaries.");
assertCheck(assumptionLedger.includes("all default") && assumptionLedger.includes("edited"), "Assumption Ledger must distinguish current/default/edit status clearly.");
assertCheck(reviewerPacket.includes("controlled summary") && reviewerPacket.includes("not audit export"), "Reviewer Packet must preserve controlled-summary / not-audit-export posture.");
assertCheck(report.includes("Ready for controlled advisor review") || report.includes("Ready to freeze before probabilistic runtime implementation"), "Advisor-readiness report must state final readiness status.");
console.log("phase4m7: final QA and advisor-readiness check passed");
