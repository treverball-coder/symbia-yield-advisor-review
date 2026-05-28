"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const deterministicEngine_1 = require("../lib/sandbox/deterministicEngine");
const parityHarness_1 = require("../lib/sandbox/parityHarness");
const validation_1 = require("../lib/sandbox/validation");
const forbidden_fields_1 = require("../lib/constants/forbidden-fields");
const root = process.cwd();
const scenarioDefaultsPath = (0, node_path_1.join)(root, "data", "sandbox", "scenarioDefaults.json");
const parityFixturesPath = (0, node_path_1.join)(root, "data", "sandbox", "parityFixtures.json");
const sandboxMetadataPath = (0, node_path_1.join)(root, "data", "sandbox", "sandboxMetadata.json");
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
            if (forbidden_fields_1.FORBIDDEN_KEYS_EXACT.includes(normalizedKey)) {
                issues.push({ severity: "error", path: keyPath, message: `Forbidden key detected: ${key}` });
            }
            forbidden_fields_1.FORBIDDEN_KEY_PATTERNS.forEach((pattern) => {
                if (pattern.test(key)) {
                    issues.push({ severity: "error", path: keyPath, message: `Forbidden key pattern detected: ${String(pattern)}` });
                }
            });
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
function main() {
    const scenarioDefaultsFile = readJson(scenarioDefaultsPath);
    const parityFixtureFile = readJson(parityFixturesPath);
    const scenarioDefaults = scenarioDefaultsFile.scenarios.map((scenario) => ({
        ...scenario.inputs,
        years: scenarioDefaultsFile.base_inputs.years,
        tiers: scenarioDefaultsFile.base_inputs.tiers,
        uplift_multipliers: scenarioDefaultsFile.base_inputs.uplift_multipliers,
        calculation_mode: "deterministic_local_synthetic"
    }));
    const parityFixtures = parityFixtureFile.fixtures;
    const sandboxMetadata = readJson(sandboxMetadataPath);
    const scenarioCountValidation = (0, validation_1.validateScenarioCount)(scenarioDefaults.map((scenario) => scenario.scenario_id));
    const fixtureByScenario = new Map(parityFixtures.map((fixture) => [fixture.scenario_id, fixture]));
    const rows = scenarioDefaults.map((scenario) => {
        const output = (0, deterministicEngine_1.computeForScenario)(scenario, false);
        const fixture = fixtureByScenario.get(scenario.scenario_id);
        if (!fixture) {
            return {
                scenario_id: scenario.scenario_id,
                scenario_label: scenario.scenario_label,
                validation_status: output.validation_status.overall_status,
                parity_status: "fail",
                max_abs_diff: Number.POSITIVE_INFINITY,
                message: "Missing parity fixture."
            };
        }
        const parity = (0, parityHarness_1.compareOutputToFixture)(output, fixture);
        const maxAbsDiff = Math.max(...parity.rows.map((row) => row.abs_diff), 0);
        return {
            scenario_id: scenario.scenario_id,
            scenario_label: scenario.scenario_label,
            validation_status: output.validation_status.overall_status,
            parity_status: parity.status,
            max_abs_diff: maxAbsDiff,
            message: parity.status === "pass" ? "Fixture parity passed." : "Fixture parity requires review."
        };
    });
    const forbiddenScanIssues = scanForbiddenFieldsLocal({ scenarioDefaults, parityFixtures, sandboxMetadata });
    const forbiddenScanStatus = forbiddenScanIssues.length > 0 ? "fail" : "pass";
    console.log("Symbia Yield Phase 4D parity/import check");
    console.log("Mode: local deterministic synthetic sandbox");
    console.log("Visible UI changed: no");
    console.log("");
    console.table(rows);
    console.log("Scenario count validation:", scenarioCountValidation.overall_status);
    console.log("Forbidden-field scan:", forbiddenScanStatus);
    const failed = rows.some((row) => row.validation_status === "fail" || row.parity_status !== "pass");
    const guardrailFailed = scenarioCountValidation.overall_status === "fail" || forbiddenScanStatus === "fail";
    if (failed || guardrailFailed) {
        process.exitCode = 1;
    }
}
main();
