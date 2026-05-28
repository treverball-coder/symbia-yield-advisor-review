import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

const root = process.cwd();
const files = [
  "app/globals.css",
  "components/sandbox/LocalScenarioSandbox.tsx",
  "components/sandbox/ScenarioInputEditor.tsx",
  "components/economics/YieldCurve.tsx",
  "components/shell/BuildStatusStrip.tsx",
  "components/sandbox/ProbabilisticOverlayPanel.tsx",
  "components/assumptions/DynamicAssumptionLedger.tsx",
  "components/validation/ValidationLimitsPanel.tsx",
  "components/reviewer-packet/ReviewerPacketView.tsx"
];

for (const file of files) assert(existsSync(join(root, file)), `${file} missing`);

const globals = readFileSync(join(root, "app/globals.css"), "utf8");
const localSandbox = readFileSync(join(root, "components/sandbox/LocalScenarioSandbox.tsx"), "utf8");
const inputEditor = readFileSync(join(root, "components/sandbox/ScenarioInputEditor.tsx"), "utf8");
const curve = readFileSync(join(root, "components/economics/YieldCurve.tsx"), "utf8");
const footer = readFileSync(join(root, "components/shell/BuildStatusStrip.tsx"), "utf8");
const packet = readFileSync(join(root, "components/reviewer-packet/ReviewerPacketView.tsx"), "utf8");

assert(globals.includes("de-academicized workbench") || globals.includes("Final freeze typography QA"), "de-academicized workbench/global token marker missing");
assert(globals.includes("input-control-grid"), "three-column input-control grid class missing");
assert(globals.includes("status-badge"), "status badge token missing");
assert(!footer.includes("sticky bottom-0"), "footer remains fixed/sticky and may overlap content");
assert(localSandbox.includes("StateContextStrip"), "state strip missing from scenario workbench");
assert(!localSandbox.includes("<DynamicDisclosureStrip"), "duplicative dynamic disclosure strip remains in Scenario Yield");
assert(inputEditor.includes("Scenario definition"), "scenario definition input group missing");
assert(inputEditor.includes("Pathway filters"), "pathway filters input group missing");
assert(inputEditor.includes("Coverage"), "coverage input group missing");
assert(curve.includes("#4F63FF"), "active chart blue styling missing");
assert(curve.includes("Active scenario uses the blue line"), "chart microcopy for active blue line missing");
assert(packet.includes("packet-table"), "reviewer packet scenario summary not tightened to packet table");

console.log("phase4m5: de-academicized workbench check passed");
