"use strict";
/// <reference path="./phase4d-node-shims.d.ts" />
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
function assert(condition, message) { if (!condition)
    throw new Error(message); }
function read(path) { return (0, node_fs_1.readFileSync)(path, "utf8"); }
function main() {
    const scenarioControl = read("components/sandbox/ScenarioControlPanel.tsx");
    const scenarioInput = read("components/sandbox/ScenarioInputEditor.tsx");
    const localSandbox = read("components/sandbox/LocalScenarioSandbox.tsx");
    const comparison = read("components/sandbox/DynamicScenarioComparisonTable.tsx");
    const css = read("app/globals.css");
    assert(scenarioControl.includes("control-shell"), "Scenario tracker must use compact interactive control formatting.");
    assert(scenarioInput.includes("control-value-input"), "Scenario input editor must support editable numeric controls.");
    assert(localSandbox.includes("Demo sandbox only · local calculation · no live customer data · not pilot-calibrated") || localSandbox.includes("DynamicDisclosureStrip"), "Local sandbox must preserve disclosure boundary language.");
    assert(comparison.includes("not a production recommendation"), "Comparison table must preserve non-recommendation language.");
    assert(css.includes("academic-section"), "Academic section CSS class missing.");
    assert(css.includes("hybrid infrastructure-research UI"), "Phase 4M.3 hybrid UI note missing.");
    assert(localSandbox.includes("Gross preventable opportunity → action emergence → attribution-visible effect → retained / realized economics → ROI"), "Plain-language pathway statement missing.");
    console.log("Symbia Yield Phase 4M.1/M.3 UI continuity check");
    console.log("Compact scenario tracker: pass");
    console.log("Editable numeric inputs: pass");
    console.log("Disclosure boundary preservation: pass");
    console.log("Non-recommendation boundary: pass");
    console.log("Plain-language pathway statement: pass");
    console.log("Final status: pass");
}
main();
