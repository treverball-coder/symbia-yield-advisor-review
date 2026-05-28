"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const deterministicEngine_1 = require("../lib/sandbox/deterministicEngine");
const probabilisticAdapter_1 = require("../lib/sandbox/probabilisticAdapter");
const scenarioState_1 = require("../lib/sandbox/scenarioState");
const root = process.cwd();
const scenarioDefaultsPath = (0, node_path_1.join)(root, "data", "sandbox", "scenarioDefaults.json");
const summariesPath = (0, node_path_1.join)(root, "data", "sandbox", "syntheticProbabilisticSummaries.json");
function readJson(path) {
    return JSON.parse((0, node_fs_1.readFileSync)(path, "utf8"));
}
function main() {
    const defaultsFile = readJson(scenarioDefaultsPath);
    const summariesFile = readJson(summariesPath);
    const allowedScenarioIds = defaultsFile.scenarios.map((scenario) => scenario.scenario_id);
    const fileValidation = (0, probabilisticAdapter_1.validateProbabilisticSummaryFile)(summariesFile, allowedScenarioIds);
    const rows = defaultsFile.scenarios.map((scenario) => {
        const engineInput = (0, scenarioState_1.buildEngineInputFromEditableInputs)(defaultsFile, scenario.inputs);
        const deterministicOutput = (0, deterministicEngine_1.computeForScenario)(engineInput, false);
        const overlay = (0, probabilisticAdapter_1.buildProbabilisticAdapterOutput)(deterministicOutput, summariesFile, allowedScenarioIds);
        return {
            scenario_id: scenario.scenario_id,
            scenario_label: scenario.scenario_label,
            deterministic_status: deterministicOutput.validation_status.overall_status,
            overlay_status: overlay.validation_status.overall_status,
            protected_field_scan: overlay.validation_status.protected_field_scan_status,
            scenario_alignment: overlay.validation_status.scenario_alignment_status,
            disclosure: overlay.disclosure_flags.reviewer_safe && overlay.disclosure_flags.synthetic_probabilistic_overlay_only ? "pass" : "fail"
        };
    });
    console.log("Symbia Yield Phase 4F probabilistic adapter check");
    console.log("Mode: reviewer-safe synthetic probabilistic overlay only");
    console.log("");
    console.table(rows);
    console.log("Summary file validation:", fileValidation.overall_status);
    console.log("Protected-field scan:", fileValidation.protected_field_scan_status);
    console.log("Scenario alignment:", fileValidation.scenario_alignment_status);
    const failed = fileValidation.overall_status === "fail" ||
        fileValidation.protected_field_scan_status === "fail" ||
        fileValidation.scenario_alignment_status === "fail" ||
        rows.some((row) => row.deterministic_status === "fail" || row.overlay_status === "fail" || row.protected_field_scan === "fail" || row.scenario_alignment === "fail" || row.disclosure === "fail");
    if (failed)
        process.exitCode = 1;
}
main();
