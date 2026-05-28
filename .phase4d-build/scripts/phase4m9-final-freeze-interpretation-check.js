"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
function read(path) { return (0, node_fs_1.readFileSync)(path, "utf8"); }
function assertCheck(condition, message) { if (!condition)
    throw new Error(message); }
const globals = read("app/globals.css");
const scenarioPage = read("app/scenario-comparison/page.tsx");
const sandbox = read("components/sandbox/LocalScenarioSandbox.tsx");
const timeline = read("components/economics/RetainedTimelineClient.tsx");
const validationLimits = read("components/validation/ValidationLimitsPanel.tsx");
const reviewerPacket = read("components/reviewer-packet/ReviewerPacketView.tsx");
const reviewerPacketPage = read("app/reviewer-packet/page.tsx");
const uncertaintyPage = read("app/uncertainty-sensitivity/page.tsx");
const footer = read("components/shell/BuildStatusStrip.tsx");
const leftRail = read("components/shell/LeftRail.tsx");
const dynamicDisclosure = read("components/sandbox/DynamicDisclosureStrip.tsx");
const disclosureFooter = read("components/shell/DisclosureFooter.tsx");
const deferred = read("components/validation/DeferredItemsPanel.tsx");
const standardBoundary = "Demo sandbox only · local calculation · no live customer data · not pilot-calibrated.";
assertCheck(!(0, node_fs_1.existsSync)("app/api"), "No app/api directory may exist.");
assertCheck(sandbox.includes("Interpretation: positive retained dollars do not necessarily mean the scenario clears cost or ROI thresholds"), "Scenario Yield must include explicit KPI interpretation.");
assertCheck(sandbox.includes("Positive cumulative retained economics."), "Final retained KPI helper must clarify positive cumulative retained economics.");
assertCheck(sandbox.includes("Below 1.0×; retained economics do not clear program cost."), "Discounted ROI KPI helper must clarify sub-1.0 ROI interpretation.");
assertCheck(sandbox.includes("Cumulative retained economics do not exceed program cost over the demo horizon."), "Breakeven KPI helper must clarify Not reached.");
assertCheck(sandbox.includes('<DetailsSection title="Highlighted outputs" label="local calculation" open>'), "Highlighted outputs must be expanded by default.");
assertCheck(sandbox.includes('<DetailsSection title="Outcome curves" label="selected scenarios" open>'), "Outcome curves must be expanded by default.");
assertCheck(!sandbox.includes('<DetailsSection title="Select and edit scenarios" label={`${state.selected_scenario_ids.length}/6 selected`} open>'), "Select/edit scenarios must remain collapsed by default.");
assertCheck(!sandbox.includes('<DetailsSection title="Input controls" label={activeScenario.edited_from_default ? "edited" : "default"} open>'), "Input controls must remain collapsed by default.");
assertCheck(scenarioPage.includes("fail to clear retained-value and ROI conditions"), "Scenario Yield subtitle must retain retained-value and ROI condition language.");
assertCheck(globals.includes("Final freeze typography QA") && globals.includes("tracking is reserved for small uppercase labels only") && globals.includes("letter-spacing: normal"), "Final typography safeguards must be present.");
assertCheck(timeline.includes("Values reflect the selected scenario from Scenario Yield. This page does not perform a separate model calculation."), "Retained Timeline must clarify selected-scenario source and no separate calculation.");
assertCheck(timeline.includes("Below 1.0×; retained economics do not clear program cost."), "Retained Timeline must carry consistent ROI interpretation.");
assertCheck(validationLimits.includes("deterministic local calculation with qualitative uncertainty overlays") && validationLimits.includes("Probabilistic runtime, posterior updating, and pilot-calibrated confidence are deferred"), "Validation Limits must preserve deterministic/probabilistic boundary language.");
assertCheck(uncertaintyPage.includes('activeScenario="Example: Scenario A"') && uncertaintyPage.includes("Qualitative uncertainty overlay"), "Static uncertainty page must be clearly labeled as an example.");
assertCheck(reviewerPacket.includes("Packet example:") && reviewerPacket.includes("Intended use: review pathway logic, assumptions, limits, and scenario interpretation"), "Reviewer Packet must identify static packet example and intended use.");
assertCheck(reviewerPacketPage.includes("pilot-calibrated evidence"), "Reviewer Packet page must avoid pilot-validation wording.");
for (const [name, content] of [["footer", footer], ["left rail", leftRail], ["dynamic disclosure", dynamicDisclosure], ["disclosure footer", disclosureFooter], ["scenario sandbox", sandbox]]) {
    assertCheck(content.includes(standardBoundary), `${name} must use standardized demo boundary language.`);
}
for (const [name, content] of [["reviewer packet page", reviewerPacketPage], ["reviewer packet", reviewerPacket], ["validation limits", validationLimits], ["deferred", deferred]]) {
    assertCheck(!content.includes("pilot validation") && !content.includes("pilot deployment") && !content.includes("production readiness"), `${name} must avoid inconsistent maturity language.`);
}
assertCheck(!deferred.includes("Phase 3"), "Deferred items panel must not show phase language.");
console.log("phase4m9: final freeze interpretation check passed");
