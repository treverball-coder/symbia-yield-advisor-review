"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
function assertCheck(condition, message) {
    if (!condition)
        throw new Error(message);
}
function read(path) {
    return (0, node_fs_1.readFileSync)(path, "utf8");
}
const css = read("app/globals.css");
const home = read("app/page.tsx");
const localSandbox = read("components/sandbox/LocalScenarioSandbox.tsx");
const yieldCurve = read("components/economics/YieldCurve.tsx");
const leftRail = read("components/shell/LeftRail.tsx");
const topStageRail = read("components/shell/TopStageRail.tsx");
const comparison = read("components/sandbox/DynamicScenarioComparisonTable.tsx");
const timeline = read("components/economics/RetainedTimelineClient.tsx");
assertCheck(!(0, node_fs_1.existsSync)("app/api"), "No app/api directory may exist.");
assertCheck(css.includes("--accent-blue: #4f63ff") && css.includes("--radius-card: 16px") && css.includes("--section-gap: 56px"), "Workbench visual tokens must be present.");
assertCheck(css.includes(".workbench-card") && css.includes(".state-strip") && css.includes(".chart-packet") && css.includes(".packet-table"), "Reusable workbench classes must be present.");
assertCheck(home.includes("page-hero") && !home.includes("md:text-6xl"), "Logic Explorer hero must be app-entry scale, not landing-page scale.");
assertCheck(localSandbox.includes("StateContextStrip") && localSandbox.includes("What changed / why it changed"), "Scenario Yield must include state strip and prominent change explanation.");
assertCheck(yieldCurve.includes("chart-packet__header") && yieldCurve.includes("Download chart CSV"), "Yield curve must use technical packet container and download control.");
assertCheck(comparison.includes("packet-table"), "Dynamic comparison table must use dense packet table styling.");
assertCheck(timeline.includes("StateContextStrip"), "Retained Timeline must include persistent state context.");
assertCheck(leftRail.includes("bg-sy-surface2") && leftRail.includes("border-[#4F63FF]"), "Sidebar active state must be strengthened without dark styling.");
assertCheck(topStageRail.includes("activeStageForPath"), "Top pathway rail should support restrained active-stage highlighting.");
assertCheck(!localSandbox.includes("production recommendation logic enabled"), "No production recommendation language may be introduced.");
console.log("Phase 4M.4 workbench density and Framer polish check: pass");
