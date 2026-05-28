"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const scenarioState_1 = require("../lib/sandbox/scenarioState");
const forbidden_fields_1 = require("../lib/constants/forbidden-fields");
const root = process.cwd();
const scenarioDefaultsPath = (0, node_path_1.join)(root, "data", "sandbox", "scenarioDefaults.json");
function scanForbiddenFieldsLocal(value, path = "root") {
    const issues = [];
    if (Array.isArray(value)) {
        value.forEach((item, index) => issues.push(...scanForbiddenFieldsLocal(item, `${path}[${index}]`)));
        return issues;
    }
    if (value && typeof value === "object") {
        Object.entries(value).forEach(([key, nested]) => {
            const keyPath = `${path}.${key}`;
            const normalizedKey = key.toLowerCase();
            const safeDisclosureKey = path.endsWith("disclosure_status") && Object.prototype.hasOwnProperty.call(forbidden_fields_1.SAFE_DISCLOSURE_GUARDRAIL_VALUES, key);
            if (!safeDisclosureKey && forbidden_fields_1.FORBIDDEN_KEYS_EXACT.includes(normalizedKey)) {
                issues.push({ severity: "error", path: keyPath, message: `Forbidden key detected: ${key}` });
            }
            if (!safeDisclosureKey) {
                forbidden_fields_1.FORBIDDEN_KEY_PATTERNS.forEach((pattern) => {
                    if (pattern.test(key)) {
                        issues.push({ severity: "error", path: keyPath, message: `Forbidden key pattern detected: ${String(pattern)}` });
                    }
                });
            }
            issues.push(...scanForbiddenFieldsLocal(nested, keyPath));
        });
        return issues;
    }
    if (typeof value === "string") {
        forbidden_fields_1.FORBIDDEN_VALUE_PATTERNS.forEach((pattern) => {
            if (pattern.test(value)) {
                issues.push({ severity: "error", path, message: `Forbidden value pattern detected: ${String(pattern)}` });
            }
        });
    }
    return issues;
}
function readJson(path) {
    return JSON.parse((0, node_fs_1.readFileSync)(path, "utf8"));
}
function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}
function main() {
    const defaultsFile = readJson(scenarioDefaultsPath);
    let state = (0, scenarioState_1.createInitialScenarioSandboxState)(defaultsFile);
    assert(state.selected_scenario_ids.length <= 6, "Initial scenario count exceeds six.");
    assert(state.baseline_scenario_id === "baseline", "Baseline scenario should remain baseline.");
    assert(Boolean(state.scenarios_by_id[state.active_scenario_id]?.output), "Active scenario output missing.");
    state = (0, scenarioState_1.updateScenarioInputs)(state, defaultsFile, "high_risk_only", { uplift: 0.2 });
    assert(state.scenarios_by_id.high_risk_only.edited_from_default, "Edited scenario did not flag as edited.");
    assert(state.scenarios_by_id.high_risk_only.validation_status.overall_status !== "fail", "Edited scenario failed validation unexpectedly.");
    state = (0, scenarioState_1.resetScenarioToDefault)(state, defaultsFile, "high_risk_only");
    assert(!state.scenarios_by_id.high_risk_only.edited_from_default, "Reset scenario still marked as edited.");
    state = (0, scenarioState_1.toggleScenarioSelection)(state, "full_panel");
    assert(state.selected_scenario_ids.includes("baseline"), "Baseline must remain selected.");
    assert(state.selected_scenario_ids.length <= 6, "Scenario toggle exceeded six selections.");
    const scanIssues = scanForbiddenFieldsLocal({ scenarioDefaults: defaultsFile, sandboxState: state });
    assert(scanIssues.length === 0, `Forbidden-field scan failed with ${scanIssues.length} issue(s).`);
    console.log("Symbia Yield Phase 4E scenario-state check");
    console.log("Scenario count:", state.selected_scenario_ids.length);
    console.log("Active scenario:", state.active_scenario_id);
    console.log("Baseline scenario:", state.baseline_scenario_id);
    console.log("Forbidden-field scan: pass");
    console.log("State edit/reset/recalculation: pass");
}
main();
