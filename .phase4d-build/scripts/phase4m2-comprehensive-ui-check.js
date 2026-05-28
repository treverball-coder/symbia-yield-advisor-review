"use strict";
/// <reference path="./phase4d-node-shims.d.ts" />
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const scenarioState_1 = require("../lib/sandbox/scenarioState");
const curveSeries_1 = require("../lib/sandbox/curveSeries");
const root = process.cwd();
function read(path) { return (0, node_fs_1.readFileSync)((0, node_path_1.join)(root, path), "utf8"); }
function readJson(path) { return JSON.parse(read(path)); }
function assert(condition, message) { if (!condition)
    throw new Error(message); }
function main() {
    const css = read("app/globals.css");
    const localSandbox = read("components/sandbox/LocalScenarioSandbox.tsx");
    const inputEditor = read("components/sandbox/ScenarioInputEditor.tsx");
    const scenarioProvider = read("components/sandbox/ScenarioSandboxProvider.tsx");
    const yieldCurve = read("components/economics/YieldCurve.tsx");
    const retainedTimeline = read("components/economics/RetainedTimelineClient.tsx");
    const assumptionLedger = read("components/assumptions/DynamicAssumptionLedger.tsx");
    const pathwayMap = read("components/pathway/PathwayMap.tsx");
    const nodeDetail = read("components/pathway/NodeDetailDrawer.tsx");
    const validationLimits = read("components/validation/ValidationLimitsPanel.tsx");
    const defaults = readJson("data/sandbox/scenarioDefaults.json");
    assert(css.includes("--sy-bg: #ffffff"), "Global background must be pure white.");
    assert(css.includes("hybrid infrastructure-research UI"), "Phase 4M.3 hybrid UI note missing.");
    assert(inputEditor.includes("Population size evaluated") && inputEditor.includes("population_n"), "Population-size editing must be included.");
    assert(localSandbox.includes("buildSelectedCurveSeries"), "Scenario Yield must use selected-scenario curve series.");
    assert(localSandbox.includes("annual_rho_t"), "Scenario Yield default curve metric should support Annual rho_t.");
    assert(yieldCurve.includes("CurveSeries") && yieldCurve.includes("Download chart CSV"), "YieldCurve must support multi-scenario selected series and chart export.");
    assert(retainedTimeline.includes("useScenarioSandbox"), "Retained Timeline must use shared scenario state.");
    assert(assumptionLedger.includes("DynamicAssumptionLedger"), "Dynamic assumption ledger must exist.");
    assert(scenarioProvider.includes("ScenarioSandboxProvider"), "Global scenario sandbox provider must exist.");
    assert(pathwayMap.includes("Technical review") && nodeDetail.includes("Directional interpretation"), "Pathway Map toggle/detail copy must be meaningful.");
    assert(validationLimits.includes("Active in this sandbox") && validationLimits.includes("Deferred"), "Validation Limits must use maturity/boundary layout.");
    assert(!(0, node_fs_1.existsSync)((0, node_path_1.join)(root, "app", "api")), "No app/api directory may exist.");
    const state = (0, scenarioState_1.createInitialScenarioSandboxState)(defaults);
    const annualSeries = (0, curveSeries_1.buildSelectedCurveSeries)(state, "annual_rho_t");
    assert(annualSeries.length === state.selected_scenario_ids.length, "Annual curve should include all selected scenarios.");
    const highRisk = annualSeries.find((series) => series.scenario_id === "high_risk_only");
    assert(Boolean(highRisk), "High Risk Only curve missing.");
    assert((highRisk?.points[2]?.value ?? 0) > (highRisk?.points[0]?.value ?? 0), "Annual rho_t curve should show the expected early rise from Year 1 to Year 3.");
    const edited = (0, scenarioState_1.updateScenarioInputs)(state, defaults, "high_risk_only", { population_n: 20000 });
    const editedOutput = edited.scenarios_by_id.high_risk_only.output;
    assert(editedOutput?.summary.discounted_cumulative_rho_t_final !== state.scenarios_by_id.high_risk_only.output?.summary.discounted_cumulative_rho_t_final, "Population-size edit must change scale-sensitive retained economics.");
    console.log("Symbia Yield Phase 4M.2 comprehensive UI/content/curve-alignment check");
    console.log("Hybrid infrastructure-research refinement: pass");
    console.log("Global scenario state provider: pass");
    console.log("Population-size input control: pass");
    console.log("Selected-scenario multi-curve support: pass");
    console.log("Annual rho_t curve alignment: pass");
    console.log("Retained Timeline shared state: pass");
    console.log("Assumption ledger repurpose: pass");
    console.log("Pathway Map toggle/detail hardening: pass");
    console.log("Validation Limits maturity layout: pass");
    console.log("No production API surface: pass");
    console.log("Final status: pass");
}
main();
