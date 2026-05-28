import { readFileSync } from "node:fs";
import { join } from "node:path";

import { computeForScenario } from "../lib/sandbox/deterministicEngine";
import { compareOutputToFixture } from "../lib/sandbox/parityHarness";
import { validateScenarioCount } from "../lib/sandbox/validation";
import { FORBIDDEN_KEYS_EXACT, FORBIDDEN_KEY_PATTERNS, FORBIDDEN_VALUE_PATTERNS } from "../lib/constants/forbidden-fields";
import type { DeterministicEngineInput, ParityFixture, ScenarioDefaultsFile } from "../lib/sandbox/schemaTypes";

const root = process.cwd();
const scenarioDefaultsPath = join(root, "data", "sandbox", "scenarioDefaults.json");
const parityFixturesPath = join(root, "data", "sandbox", "parityFixtures.json");
const sandboxMetadataPath = join(root, "data", "sandbox", "sandboxMetadata.json");


type LocalScanIssue = { severity: "error"; path: string; message: string };

function scanForbiddenFieldsLocal(value: unknown, path = "root"): LocalScanIssue[] {
  const issues: LocalScanIssue[] = [];
  if (Array.isArray(value)) {
    value.forEach((item, index) => issues.push(...scanForbiddenFieldsLocal(item, `${path}[${index}]`)));
    return issues;
  }
  if (value && typeof value === "object") {
    Object.entries(value as Record<string, unknown>).forEach(([key, nested]) => {
      const keyPath = `${path}.${key}`;
      const normalizedKey = key.toLowerCase();
      if ((FORBIDDEN_KEYS_EXACT as readonly string[]).includes(normalizedKey)) {
        issues.push({ severity: "error", path: keyPath, message: `Forbidden key detected: ${key}` });
      }
      FORBIDDEN_KEY_PATTERNS.forEach((pattern) => {
        if (pattern.test(key)) {
          issues.push({ severity: "error", path: keyPath, message: `Forbidden key pattern detected: ${String(pattern)}` });
        }
      });
      issues.push(...scanForbiddenFieldsLocal(nested, keyPath));
    });
    return issues;
  }
  if (typeof value === "string") {
    FORBIDDEN_VALUE_PATTERNS.forEach((pattern) => {
      if (pattern.test(value)) {
        issues.push({ severity: "error", path, message: `Forbidden value pattern detected: ${String(pattern)}` });
      }
    });
  }
  return issues;
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

function main(): void {
  const scenarioDefaultsFile = readJson<ScenarioDefaultsFile>(scenarioDefaultsPath);
  const parityFixtureFile = readJson<{ tolerance: number; source: string; fixtures: ParityFixture[] }>(parityFixturesPath);
  const scenarioDefaults: DeterministicEngineInput[] = scenarioDefaultsFile.scenarios.map((scenario) => ({
    ...scenario.inputs,
    years: scenarioDefaultsFile.base_inputs.years,
    tiers: scenarioDefaultsFile.base_inputs.tiers,
    uplift_multipliers: scenarioDefaultsFile.base_inputs.uplift_multipliers,
    calculation_mode: "deterministic_local_synthetic"
  }));
  const parityFixtures = parityFixtureFile.fixtures;
  const sandboxMetadata = readJson<Record<string, unknown>>(sandboxMetadataPath);

  const scenarioCountValidation = validateScenarioCount(
    scenarioDefaults.map((scenario) => scenario.scenario_id)
  );

  const fixtureByScenario = new Map(
    parityFixtures.map((fixture) => [fixture.scenario_id, fixture])
  );

  const rows = scenarioDefaults.map((scenario) => {
    const output = computeForScenario(scenario, false);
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

    const parity = compareOutputToFixture(output, fixture);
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
