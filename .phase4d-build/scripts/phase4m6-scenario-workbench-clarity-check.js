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
const reviewerPacket = read("components/reviewer-packet/ReviewerPacketView.tsx");
const dynamicComparison = read("lib/sandbox/dynamicComparison.ts");
const home = read("app/page.tsx");
assertCheck(!(0, node_fs_1.existsSync)("app/api"), "No app/api directory may exist.");
assertCheck(topStage.includes('pathname === "/"') && topStage.includes('"Preventable"') && topStage.includes('"Retained"') && topStage.includes('"Contract"'), "Top pathway route highlight defaults must be explicit.");
assertCheck(topStage.includes("symbia-active-stage"), "Top pathway must support Pathway Map selected-stage updates.");
assertCheck(home.includes("before upstream prevention becomes economically workable"), "Logic Explorer must communicate conditions for prevention economics to work.");
assertCheck(localSandbox.includes('DetailsSection title="Select and edit scenarios"') && localSandbox.includes('DetailsSection title="Outcome curves"') && localSandbox.includes('DetailsSection title="Why output changed"'), "Scenario Yield ordered containers must be present.");
assertCheck(!localSandbox.includes('<DetailsSection title="Select and edit scenarios" label={`${state.selected_scenario_ids.length}/6 selected`} open'), "Scenario Yield containers should be collapsed by default.");
assertCheck(localSandbox.includes("StateContextStrip") && localSandbox.includes("Final retained") && localSandbox.includes("Discounted ROI"), "Scenario Yield must keep compact state/output summary visible.");
assertCheck(curve.includes("w-full overflow-visible") && !curve.includes("min-w-[760px]"), "Charts must render full width without fixed-width horizontal overflow.");
assertCheck(curve.includes("#4F63FF") && curve.includes("Active scenario uses the blue line"), "Chart active scenario color discipline must be preserved.");
assertCheck(!comparison.includes("Eligibility</th>") && comparison.includes("<th>Validation</th>") && comparison.includes("Fragility legend"), "Comparison table must remove eligibility, move validation forward, and include fragility legend.");
assertCheck(dynamicComparison.includes("breakeven_year_label") && dynamicComparison.includes("primary_driver_label"), "Comparison rows must expose breakeven and primary driver for external readability.");
assertCheck(!dynamicComparison.includes("Phase 4H"), "Dynamic comparison interpretation must not use internal phase language.");
assertCheck(!validation.includes("Blocking</th>") && validation.includes("Safeguard") && (validation.includes("Protective gate active") || validation.includes("Protective safeguard active")), "Validation table must replace blocking language with safeguard language.");
assertCheck(localSandbox.includes("Prevention economics is only credible if the pathway remains separated"), "Pathway preserved explanation must be strengthened.");
assertCheck(reviewerPacket.indexOf("Includes") < reviewerPacket.indexOf("Pathway summary"), "Reviewer packet should present includes/excludes before pathway summary.");
console.log("phase4m6: scenario workbench clarity and external-audience readiness check passed");
