import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  createInitialScenarioSandboxState,
  resetScenarioToDefault,
  toggleScenarioSelection,
  updateScenarioInputs
} from "../lib/sandbox/scenarioState";
import { FORBIDDEN_KEYS_EXACT, FORBIDDEN_KEY_PATTERNS, FORBIDDEN_VALUE_PATTERNS, SAFE_DISCLOSURE_GUARDRAIL_VALUES } from "../lib/constants/forbidden-fields";
import type { ScenarioDefaultsFile } from "../lib/sandbox/schemaTypes";

const root = process.cwd();
const scenarioDefaultsPath = join(root, "data", "sandbox", "scenarioDefaults.json");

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
      const safeDisclosureKey = path.endsWith("disclosure_status") && Object.prototype.hasOwnProperty.call(SAFE_DISCLOSURE_GUARDRAIL_VALUES, key);
      if (!safeDisclosureKey && (FORBIDDEN_KEYS_EXACT as readonly string[]).includes(normalizedKey)) {
        issues.push({ severity: "error", path: keyPath, message: `Forbidden key detected: ${key}` });
      }
      if (!safeDisclosureKey) {
        FORBIDDEN_KEY_PATTERNS.forEach((pattern) => {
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

function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(message);
}

function main(): void {
  const defaultsFile = readJson<ScenarioDefaultsFile>(scenarioDefaultsPath);
  let state = createInitialScenarioSandboxState(defaultsFile);

  assert(state.selected_scenario_ids.length <= 6, "Initial scenario count exceeds six.");
  assert(state.baseline_scenario_id === "baseline", "Baseline scenario should remain baseline.");
  assert(Boolean(state.scenarios_by_id[state.active_scenario_id]?.output), "Active scenario output missing.");

  state = updateScenarioInputs(state, defaultsFile, "high_risk_only", { uplift: 0.2 });
  assert(state.scenarios_by_id.high_risk_only.edited_from_default, "Edited scenario did not flag as edited.");
  assert(state.scenarios_by_id.high_risk_only.validation_status.overall_status !== "fail", "Edited scenario failed validation unexpectedly.");

  state = resetScenarioToDefault(state, defaultsFile, "high_risk_only");
  assert(!state.scenarios_by_id.high_risk_only.edited_from_default, "Reset scenario still marked as edited.");

  state = toggleScenarioSelection(state, "full_panel");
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
