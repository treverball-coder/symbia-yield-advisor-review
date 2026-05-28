"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const schemaTypes_1 = require("../lib/sandbox/schemaTypes");
function assertCheck(condition, message) {
    if (!condition)
        throw new Error(message);
}
function read(path) {
    return (0, node_fs_1.readFileSync)(path, "utf8");
}
const leftRail = read("components/shell/LeftRail.tsx");
const topStage = read("components/shell/TopStageRail.tsx");
const footer = read("components/shell/BuildStatusStrip.tsx");
const scenarioPage = read("components/sandbox/LocalScenarioSandbox.tsx");
const inputEditor = read("components/sandbox/ScenarioInputEditor.tsx");
const yieldCurve = read("components/economics/YieldCurve.tsx");
const pathway = read("components/pathway/NodeDetailDrawer.tsx");
assertCheck(schemaTypes_1.MAX_SCENARIOS === 6, "Scenario cap must remain six.");
assertCheck(!(0, node_fs_1.existsSync)("app/api"), "No app/api directory may exist.");
assertCheck(leftRail.includes('defaultOpen: false') && leftRail.includes('Dynamic Sandbox') && !leftRail.includes('Phase 4 dynamic sandbox'), "Left rail must be simplified and remove Phase 4 label.");
assertCheck(!topStage.includes("SY · Yield Explorer") && !topStage.includes("border-b"), "Top header must remove label and bottom border.");
assertCheck(footer.includes("Demo sandbox only") && !footer.includes("border-t"), "Footer must preserve boundary language without a distracting border or content overlap.");
assertCheck(scenarioPage.includes("Input controls") && scenarioPage.includes("Retained economics over time") && scenarioPage.includes("Dynamic local comparison"), "Scenario workbench sections must exist.");
assertCheck(inputEditor.includes("control-value-input") && inputEditor.includes("people receiving the intervention") && inputEditor.includes("Population size evaluated"), "Input controls must include numeric inputs, coverage count context, and population size.");
assertCheck(yieldCurve.includes("<title>") && yieldCurve.includes("Download chart CSV") && yieldCurve.includes("shaded band"), "Yield curve must include point callouts, CSV export, and active uncertainty band note.");
assertCheck(pathway.includes("coverage (% of a risk tier") && pathway.includes("uplift from the specified intervention") && pathway.includes("This sandbox uses a simplified shared-savings-like contract frame"), "Pathway language must define coverage, uplift, and contract frame.");
assertCheck(!scenarioPage.includes("NotationLegend"), "Scenario Yield should not show notation table.");
console.log("Phase 4M.3 interactive comprehension check: pass");
