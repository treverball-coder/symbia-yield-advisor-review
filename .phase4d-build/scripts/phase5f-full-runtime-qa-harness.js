"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const scenarioDefaults_json_1 = __importDefault(require("../data/sandbox/scenarioDefaults.json"));
const probabilisticRegressionFixtures_json_1 = __importDefault(require("../data/sandbox/probabilisticRegressionFixtures.json"));
const deterministicEngine_1 = require("../lib/sandbox/deterministicEngine");
const probabilisticComparison_1 = require("../lib/sandbox/probabilisticComparison");
const probabilisticEngine_1 = require("../lib/sandbox/probabilisticEngine");
const probabilisticEconomicValidation_1 = require("../lib/sandbox/probabilisticEconomicValidation");
const probabilisticInputAdapter_1 = require("../lib/sandbox/probabilisticInputAdapter");
const probabilisticPropagationValidation_1 = require("../lib/sandbox/probabilisticPropagationValidation");
const probabilisticStagePropagation_1 = require("../lib/sandbox/probabilisticStagePropagation");
const probabilisticValidation_1 = require("../lib/sandbox/probabilisticValidation");
const runtimeFingerprint_1 = require("../lib/sandbox/runtimeFingerprint");
const scanForbiddenFields_1 = require("../lib/validation/scanForbiddenFields");
const scenarioDefaults = scenarioDefaults_json_1.default;
const regressionFixtures = probabilisticRegressionFixtures_json_1.default;
const ROOT = process.cwd();
const EPSILON = 1e-9;
const EXPECTED_STAGE_ORDER = ["DeltaC_t", "q_t", "A_t", "rho_t", "retained_economics", "ROI"];
const CORE_STAGE_ORDER = ["DeltaC_t", "q_t", "A_t", "rho_t"];
const UNSAFE_OUTPUT_LANGUAGE_PATTERNS = [
    /validated\s+recommendation/i,
    /\brecommended\b/i,
    /\bbest\b/i,
    /\bapproved\b/i,
    /investment[-_\s]+ready/i,
    /actuarially[-_\s]+certified/i,
    /guaranteed[-_\s]+savings/i,
    /pilot[-_\s]+calibrated\s+(confidence|interval|result|estimate)/i,
    /production[-_\s]+controller[-_\s]+payload/i,
    /production[-_\s]+api/i,
    /real[-_\s]+customer[-_\s]+data\s+(allowed|used|enabled)/i,
    /uses\s+PHI/i,
    /claims\s+ingestion/i,
    /posterior\s+lineage/i,
    /protected\s+weight/i,
    /compression\s+rule/i,
    /traceability\s+internal/i
];
const ALLOWED_GUARDRAIL_TEXT_PATTERNS = [
    /no_production_recommendation/i,
    /no_production_api/i,
    /not_pilot_calibrated/i,
    /no_real_customer_data/i,
    /protected_mechanics_excluded/i,
    /synthetic_demo_only/i,
    /local_synthetic_probabilistic/i,
    /synthetic_interval_context_only/i,
    /reviewer_safe/i,
    /phase5e_downstream_of_rho_t/i,
    /phase5d_seeded_synthetic_stage_propagated/i,
    /interval_heuristic_from_phase5d_stage_summaries/i,
    /lower uncertainty/i,
    /moderate uncertainty/i,
    /elevated uncertainty/i,
    /high uncertainty/i
];
function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}
function finite(value) {
    return Number.isFinite(value) && !Number.isNaN(value);
}
function stableRuntimeSummary(value) {
    return JSON.stringify(value);
}
function buildDeterministicInput(scenarioIndex) {
    const scenario = scenarioDefaults.scenarios[scenarioIndex];
    return {
        ...scenario.inputs,
        years: scenarioDefaults.base_inputs.years,
        tiers: scenarioDefaults.base_inputs.tiers,
        uplift_multipliers: scenarioDefaults.base_inputs.uplift_multipliers,
        calculation_mode: "deterministic_local_synthetic"
    };
}
function walkFiles(dir) {
    if (!(0, node_fs_1.existsSync)(dir))
        return [];
    const entries = (0, node_fs_1.readdirSync)(dir);
    return entries.flatMap((entry) => {
        const fullPath = (0, node_path_1.join)(dir, entry);
        const stat = (0, node_fs_1.statSync)(fullPath);
        if (stat.isDirectory())
            return walkFiles(fullPath);
        return [fullPath];
    });
}
function scanNoApiRoutesOrServerActions() {
    const files = walkFiles(ROOT).filter((path) => !path.includes("node_modules") &&
        !path.includes(".next") &&
        !path.includes(".phase4d-build") &&
        !path.includes(".git"));
    const apiRouteFiles = files.filter((path) => {
        const rel = (0, node_path_1.relative)(ROOT, path).replace(/\\/g, "/");
        return rel.startsWith("app/api/") || rel.endsWith("/route.ts") || rel.endsWith("/route.tsx");
    });
    const serverActionFiles = files.filter((path) => {
        if (!/\.(ts|tsx|js|jsx)$/.test(path))
            return false;
        const text = (0, node_fs_1.readFileSync)(path, "utf8");
        const singleQuoteDirective = "'use " + "server'";
        const doubleQuoteDirective = '"use ' + 'server"';
        return text.includes(singleQuoteDirective) || text.includes(doubleQuoteDirective);
    });
    return { apiRouteFiles, serverActionFiles };
}
function scanUnsafeOutputLanguage(value, path = "root") {
    const issues = [];
    if (Array.isArray(value)) {
        value.forEach((item, index) => {
            issues.push(...scanUnsafeOutputLanguage(item, `${path}[${index}]`));
        });
        return issues;
    }
    if (value !== null && typeof value === "object") {
        Object.entries(value).forEach(([key, nestedValue]) => {
            const keyPath = `${path}.${key}`;
            issues.push(...scanUnsafeOutputLanguage(nestedValue, keyPath));
        });
        return issues;
    }
    if (typeof value !== "string")
        return issues;
    if (ALLOWED_GUARDRAIL_TEXT_PATTERNS.some((pattern) => pattern.test(value)))
        return issues;
    UNSAFE_OUTPUT_LANGUAGE_PATTERNS.forEach((pattern) => {
        if (pattern.test(value)) {
            issues.push({ path, value, pattern: String(pattern) });
        }
    });
    return issues;
}
function sameArray(a, b) {
    return a.length === b.length && a.every((value, index) => value === b[index]);
}
function assertDisclosureBoundary(output) {
    assert(output.disclosure_status.calculation_mode === "local_synthetic_probabilistic", `${output.scenario_id} calculation mode boundary failed.`);
    assert(output.disclosure_status.synthetic_demo_only === true, `${output.scenario_id} synthetic demo disclosure missing.`);
    assert(output.disclosure_status.local_only === true, `${output.scenario_id} local-only disclosure missing.`);
    assert(output.disclosure_status.not_pilot_calibrated === true, `${output.scenario_id} pilot-calibration boundary missing.`);
    assert(output.disclosure_status.real_customer_data_allowed === false, `${output.scenario_id} real customer data boundary failed.`);
    assert(output.disclosure_status.live_customer_data_allowed === false, `${output.scenario_id} live customer data boundary failed.`);
    assert(output.disclosure_status.no_production_api === true, `${output.scenario_id} production API boundary missing.`);
    assert(output.disclosure_status.no_production_recommendation === true, `${output.scenario_id} production recommendation boundary missing.`);
    assert(output.disclosure_status.protected_mechanics_excluded === true, `${output.scenario_id} protected mechanics exclusion missing.`);
    assert(output.disclosure_status.live_update_from_observed_evidence === false, `${output.scenario_id} live posterior update boundary failed.`);
    assert(output.disclosure_status.production_controller_outputs_excluded === true, `${output.scenario_id} production controller exclusion missing.`);
    assert(output.disclosure_status.protected_internals_allowed === false, `${output.scenario_id} protected internal boundary failed.`);
}
function assertStageOrderAndSeparation(output) {
    assert(sameArray(output.distribution_summary.stage_order, EXPECTED_STAGE_ORDER), `${output.scenario_id} stage order drifted.`);
    assert(output.distribution_summary.q_a_rho_separation_preserved === true, `${output.scenario_id} q/A/rho separation flag failed.`);
    assert(output.distribution_summary.stage_propagation_status === "phase5d_seeded_synthetic_stage_propagated", `${output.scenario_id} Phase 5D propagation status missing.`);
    assert(output.distribution_summary.pathway_propagation_scope === "DeltaC_q_A_rho", `${output.scenario_id} pathway propagation scope mismatch.`);
    scenarioDefaults.base_inputs.years.forEach((year) => {
        const stages = output.distribution_summary.annual_stage_summaries.filter((stage) => stage.year === year);
        assert(stages.length === EXPECTED_STAGE_ORDER.length, `${output.scenario_id} year ${year} stage count mismatch.`);
        EXPECTED_STAGE_ORDER.forEach((stageId, index) => {
            const stage = stages.find((candidate) => candidate.stage_id === stageId);
            if (stage === undefined)
                throw new Error(`${output.scenario_id} year ${year} missing ${stageId}.`);
            assert(stage.pathway_position === index + 1, `${output.scenario_id} year ${year} ${stageId} pathway position mismatch.`);
            assert(stage.finite === true, `${output.scenario_id} year ${year} ${stageId} finite flag failed.`);
            assert(stage.ordered === true, `${output.scenario_id} year ${year} ${stageId} interval ordering failed.`);
            assert(stage.bounded === true, `${output.scenario_id} year ${year} ${stageId} bounded flag failed.`);
            assert([stage.p05, stage.p50, stage.p95, stage.interval_width].every(finite), `${output.scenario_id} year ${year} ${stageId} non-finite interval.`);
            assert(stage.p05 <= stage.p50 && stage.p50 <= stage.p95, `${output.scenario_id} year ${year} ${stageId} p05/p50/p95 order failed.`);
        });
        CORE_STAGE_ORDER.forEach((stageId) => {
            const stage = stages.find((candidate) => candidate.stage_id === stageId);
            if (stage === undefined)
                throw new Error(`${output.scenario_id} year ${year} missing core stage ${stageId}.`);
            const serialized = JSON.stringify(stage).toLowerCase();
            if (stageId === "q_t") {
                assert(!serialized.includes("attribution"), `${output.scenario_id} year ${year} q_t contains attribution contamination.`);
                assert(!serialized.includes("realization"), `${output.scenario_id} year ${year} q_t contains realization contamination.`);
            }
            if (stageId === "A_t") {
                assert(!serialized.includes("realization"), `${output.scenario_id} year ${year} A_t contains realization contamination.`);
            }
            if (stageId === "rho_t") {
                assert(!serialized.includes("action-emergence"), `${output.scenario_id} year ${year} rho_t contains upstream action-emergence contamination.`);
            }
        });
    });
}
function assertEconomicSummary(output) {
    const economicSummary = output.distribution_summary.economic_summary;
    if (economicSummary === undefined)
        throw new Error(`${output.scenario_id} economic summary missing.`);
    assert(output.distribution_summary.economic_summary_status === "phase5e_downstream_of_rho_t", `${output.scenario_id} Phase 5E status missing.`);
    assert(economicSummary.economic_summary_status === "phase5e_downstream_of_rho_t", `${output.scenario_id} economic summary status mismatch.`);
    assert(economicSummary.rho_t_upstream_of_economics === true, `${output.scenario_id} rho_t must remain upstream of economics.`);
    assert(economicSummary.economics_do_not_back_propagate === true, `${output.scenario_id} economics back-propagation guard failed.`);
    assert(economicSummary.deterministic_values_not_overwritten === true, `${output.scenario_id} deterministic values overwritten flag failed.`);
    assert(economicSummary.synthetic_demo_only === true, `${output.scenario_id} economic summary synthetic label failed.`);
    assert(economicSummary.disclosure_level === "reviewer_safe", `${output.scenario_id} economic summary disclosure failed.`);
    const economicValidation = (0, probabilisticEconomicValidation_1.validateProbabilisticEconomicSummary)(economicSummary);
    assert(economicValidation.overall_status === "pass", `${output.scenario_id} Phase 5E economic validation failed.`);
    assert(economicValidation.protected_field_scan_status === "pass", `${output.scenario_id} economic protected-field scan failed.`);
    economicSummary.annual_summaries.forEach((annual) => {
        assert(annual.rho_t_source_stage_present === true, `${output.scenario_id} year ${annual.year} retained economics missing rho_t source stage.`);
        [annual.annual_retained_economics, annual.cumulative_retained_economics, annual.annual_roi, annual.cumulative_roi].forEach((interval) => {
            assert([interval.p05, interval.p50, interval.p95, interval.interval_width, interval.deterministic_control_value].every(finite), `${output.scenario_id} year ${annual.year} non-finite economic interval.`);
            assert(interval.p05 <= interval.p50 && interval.p50 <= interval.p95 && interval.ordered === true, `${output.scenario_id} year ${annual.year} economic interval order failed.`);
            assert(interval.synthetic_demo_only === true && interval.disclosure_level === "reviewer_safe", `${output.scenario_id} year ${annual.year} economic interval synthetic disclosure failed.`);
        });
    });
    assert(economicSummary.threshold_probabilities.probability_of_positive_retained_economics >= 0, `${output.scenario_id} positive retained probability below zero.`);
    assert(economicSummary.threshold_probabilities.probability_of_positive_retained_economics <= 1, `${output.scenario_id} positive retained probability above one.`);
    assert(economicSummary.threshold_probabilities.probability_of_clearing_program_cost_threshold >= 0, `${output.scenario_id} cost threshold probability below zero.`);
    assert(economicSummary.threshold_probabilities.probability_of_clearing_program_cost_threshold <= 1, `${output.scenario_id} cost threshold probability above one.`);
    assert(economicSummary.threshold_probabilities.synthetic_probability_only === true, `${output.scenario_id} synthetic threshold probability label missing.`);
}
assert(regressionFixtures.synthetic_regression_only === true, "Regression fixture must be synthetic regression only.");
assert(regressionFixtures.not_actuarial_truth === true, "Regression fixture must reject actuarial-truth interpretation.");
assert(regressionFixtures.calculation_mode === "local_synthetic_probabilistic", "Regression fixture calculation mode mismatch.");
assert(regressionFixtures.draw_count >= 100 && regressionFixtures.draw_count <= 5000, "Regression fixture draw count outside bounded QA range.");
assert(sameArray(regressionFixtures.expected_stage_order, EXPECTED_STAGE_ORDER), "Regression fixture expected stage order mismatch.");
assert(sameArray(regressionFixtures.expected_core_pathway_order, CORE_STAGE_ORDER), "Regression fixture core pathway order mismatch.");
const expectedScenarioIds = scenarioDefaults.scenarios.map((scenario) => scenario.scenario_id).sort();
const fixtureScenarioIds = regressionFixtures.scenarios.map((scenario) => scenario.scenario_id).sort();
assert(sameArray(expectedScenarioIds, fixtureScenarioIds), "Regression fixture scenario IDs do not match scenario defaults.");
const deterministicInputs = scenarioDefaults.scenarios.map((_scenario, index) => buildDeterministicInput(index));
const deterministicOutputs = deterministicInputs.map((input) => (0, deterministicEngine_1.computeForScenario)(input, false));
const probabilisticInputs = deterministicInputs.map((input) => (0, probabilisticInputAdapter_1.buildProbabilisticEngineInput)(input, {
    seeded_runtime: true,
    seed: regressionFixtures.seed_values.primary_seed,
    draw_count: regressionFixtures.draw_count
}));
const sameSeedOutputsA = probabilisticInputs.map((input, index) => (0, probabilisticEngine_1.runSeededSyntheticMonteCarloRuntime)(input, deterministicOutputs[index]));
const sameSeedOutputsB = probabilisticInputs.map((input, index) => (0, probabilisticEngine_1.runSeededSyntheticMonteCarloRuntime)(input, deterministicOutputs[index]));
const differentSeedInputs = deterministicInputs.map((input) => (0, probabilisticInputAdapter_1.buildProbabilisticEngineInput)(input, {
    seeded_runtime: true,
    seed: regressionFixtures.seed_values.alternate_seed,
    draw_count: regressionFixtures.draw_count
}));
const differentSeedOutputs = differentSeedInputs.map((input, index) => (0, probabilisticEngine_1.runSeededSyntheticMonteCarloRuntime)(input, deterministicOutputs[index]));
const comparisonOutput = (0, probabilisticComparison_1.buildProbabilisticComparisonOutput)(sameSeedOutputsA);
probabilisticInputs.forEach((input) => {
    const validation = (0, probabilisticValidation_1.validateProbabilisticEngineInput)(input);
    assert(validation.overall_status === "pass", `${input.scenario_id} probabilistic input validation failed.`);
    assert(input.run_config.seed === regressionFixtures.seed_values.primary_seed, `${input.scenario_id} seed mismatch.`);
    assert(input.run_config.draw_count === regressionFixtures.draw_count, `${input.scenario_id} draw count mismatch.`);
    assert(input.run_config.scaffold_only === false, `${input.scenario_id} must be runtime input, not scaffold input.`);
});
sameSeedOutputsA.forEach((output, index) => {
    const deterministicOutput = deterministicOutputs[index];
    const sameSeedOutput = sameSeedOutputsB[index];
    const differentSeedOutput = differentSeedOutputs[index];
    const inputValidation = (0, probabilisticValidation_1.validateProbabilisticEngineInput)(probabilisticInputs[index]);
    const outputValidation = (0, probabilisticValidation_1.validateProbabilisticEngineOutput)(output);
    const propagationOutput = (0, probabilisticStagePropagation_1.propagateSeededSyntheticStages)(probabilisticInputs[index], deterministicOutput);
    const propagationValidation = (0, probabilisticPropagationValidation_1.validateStagePropagationOutput)(propagationOutput);
    assert(inputValidation.overall_status === "pass", `${output.scenario_id} input validation failed.`);
    assert(outputValidation.overall_status === "pass", `${output.scenario_id} output validation failed.`);
    assert(propagationValidation.overall_status === "pass", `${output.scenario_id} stage propagation validation failed.`);
    assert(output.validation_status.overall_status === "pass", `${output.scenario_id} runtime validation failed.`);
    assert(output.validation_status.protected_field_scan_status === "pass", `${output.scenario_id} runtime protected-field scan failed.`);
    assert(output.validation_status.stage_separation_status === "pass", `${output.scenario_id} runtime stage separation failed.`);
    assert(output.validation_status.disclosure_status === "pass", `${output.scenario_id} runtime disclosure status failed.`);
    assert(output.validation_status.runtime_boundary_status === "pass", `${output.scenario_id} runtime boundary failed.`);
    assert(output.runtime_metadata.engine_version === "phase5c_seeded_synthetic_monte_carlo_v0_1", `${output.scenario_id} runtime engine version mismatch.`);
    assert(output.runtime_metadata.calculation_mode === "local_synthetic_probabilistic", `${output.scenario_id} runtime calculation mode mismatch.`);
    assert(output.runtime_metadata.local_only === true, `${output.scenario_id} local-only runtime flag failed.`);
    assert(output.runtime_metadata.synthetic_only === true, `${output.scenario_id} synthetic-only runtime flag failed.`);
    assert(output.runtime_metadata.scaffold_only === false, `${output.scenario_id} runtime must not present as scaffold-only.`);
    assert(output.runtime_metadata.full_monte_carlo_runtime === true, `${output.scenario_id} full local synthetic runtime flag failed.`);
    assert(output.deterministic_control_summary.discounted_cumulative_roi_final === deterministicOutput.summary.discounted_cumulative_roi_final, `${output.scenario_id} deterministic control summary was overwritten.`);
    assert(output.deterministic_control_summary.discounted_cumulative_rho_t_final === deterministicOutput.summary.discounted_cumulative_rho_t_final, `${output.scenario_id} deterministic retained economics summary was overwritten.`);
    assert(output.distribution_summary.deterministic_values_not_overwritten === true, `${output.scenario_id} deterministic/probabilistic distinction flag failed.`);
    assert((0, runtimeFingerprint_1.runtimeFingerprint)((0, runtimeFingerprint_1.deterministicControlShape)(deterministicOutput)) === (0, runtimeFingerprint_1.runtimeFingerprint)((0, runtimeFingerprint_1.deterministicControlShape)(deterministicOutput)), `${output.scenario_id} deterministic control fingerprint failed self-consistency.`);
    assert((0, runtimeFingerprint_1.runtimeFingerprint)((0, runtimeFingerprint_1.probabilisticRuntimeShape)(output)) === (0, runtimeFingerprint_1.runtimeFingerprint)((0, runtimeFingerprint_1.probabilisticRuntimeShape)(sameSeedOutput)), `${output.scenario_id} same-seed runtime shape fingerprint mismatch.`);
    assert(stableRuntimeSummary(output.distribution_summary) === stableRuntimeSummary(sameSeedOutput.distribution_summary), `${output.scenario_id} same seed did not reproduce identical distribution summary.`);
    const hasNonzeroDeterministicSignal = Math.abs(deterministicOutput.summary.discounted_cumulative_roi_final) > EPSILON;
    if (hasNonzeroDeterministicSignal) {
        assert(stableRuntimeSummary(output.distribution_summary.roi_summary) !== stableRuntimeSummary(differentSeedOutput.distribution_summary.roi_summary), `${output.scenario_id} different seed did not change ROI summary.`);
    }
    assertDisclosureBoundary(output);
    assertStageOrderAndSeparation(output);
    assertEconomicSummary(output);
});
comparisonOutput.comparison_rows.forEach((row) => {
    assert(row.comparison_language === "synthetic_interval_context_only", `${row.scenario_id} comparison language drifted.`);
    assert(row.probabilistic_roi_p05 <= row.probabilistic_roi_p50 && row.probabilistic_roi_p50 <= row.probabilistic_roi_p95, `${row.scenario_id} comparison ROI interval order failed.`);
    assert(row.uncertainty_posture === "lower" || row.uncertainty_posture === "moderate" || row.uncertainty_posture === "elevated" || row.uncertainty_posture === "high", `${row.scenario_id} uncertainty posture invalid.`);
    if (row.retained_economics_p05 !== undefined && row.retained_economics_p50 !== undefined && row.retained_economics_p95 !== undefined) {
        assert(row.retained_economics_p05 <= row.retained_economics_p50 && row.retained_economics_p50 <= row.retained_economics_p95, `${row.scenario_id} comparison retained economics interval order failed.`);
    }
    if (row.probability_of_positive_retained_economics !== undefined) {
        assert(row.probability_of_positive_retained_economics >= 0 && row.probability_of_positive_retained_economics <= 1, `${row.scenario_id} positive retained comparison probability out of range.`);
    }
    if (row.probability_of_clearing_program_cost_threshold !== undefined) {
        assert(row.probability_of_clearing_program_cost_threshold >= 0 && row.probability_of_clearing_program_cost_threshold <= 1, `${row.scenario_id} cost-threshold comparison probability out of range.`);
    }
});
const forbiddenIssues = [
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(probabilisticInputs),
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(sameSeedOutputsA),
    ...(0, scanForbiddenFields_1.scanForbiddenFields)(comparisonOutput)
].filter((issue) => issue.severity === "error");
assert(forbiddenIssues.length === 0, `${forbiddenIssues.length} forbidden-field issue(s) detected in Phase 5F runtime output.`);
const unsafeLanguageIssues = [
    ...scanUnsafeOutputLanguage(sameSeedOutputsA),
    ...scanUnsafeOutputLanguage(comparisonOutput)
];
assert(unsafeLanguageIssues.length === 0, `${unsafeLanguageIssues.length} unsafe production/recommendation language issue(s) detected.`);
const routeScan = scanNoApiRoutesOrServerActions();
assert(routeScan.apiRouteFiles.length === 0, `API route or route-handler files detected: ${routeScan.apiRouteFiles.join(", ")}`);
assert(routeScan.serverActionFiles.length === 0, `Server-action files detected: ${routeScan.serverActionFiles.join(", ")}`);
console.log("Symbia Yield Phase 5F deterministic/probabilistic QA harness");
console.log("Mode: consolidated local synthetic runtime regression harness");
console.log(`Regression fixture: ${regressionFixtures.fixture_version}`);
console.table(sameSeedOutputsA.map((output, index) => ({
    scenario_id: output.scenario_id,
    scenario_label: output.scenario_label,
    deterministic_fingerprint: (0, runtimeFingerprint_1.runtimeFingerprint)((0, runtimeFingerprint_1.deterministicControlShape)(deterministicOutputs[index])),
    probabilistic_shape_fingerprint: (0, runtimeFingerprint_1.runtimeFingerprint)((0, runtimeFingerprint_1.probabilisticRuntimeShape)(output)),
    validation_status: output.validation_status.overall_status,
    protected_field_scan_status: output.validation_status.protected_field_scan_status,
    stage_separation_status: output.validation_status.stage_separation_status,
    economic_summary_status: output.distribution_summary.economic_summary_status,
    seed: output.runtime_metadata.seed,
    draw_count: output.runtime_metadata.draw_count,
    roi_p05: output.distribution_summary.roi_summary.final_year_p05,
    roi_p50: output.distribution_summary.roi_summary.final_year_p50,
    roi_p95: output.distribution_summary.roi_summary.final_year_p95,
    retained_p50: output.distribution_summary.economic_summary?.final_summary.cumulative_retained_economics.p50 ?? 0
})));
console.log("Deterministic parity boundary: pass");
console.log("Same-seed reproducibility: pass");
console.log("Different-seed variation: pass where deterministic signal is nonzero");
console.log("q_t/A_t/rho_t separation: pass");
console.log("Pathway ordering: pass");
console.log("Retained economics / ROI downstream-only check: pass");
console.log("Synthetic-only disclosure boundary: pass");
console.log("Protected-field scan: pass");
console.log("No production/recommendation language scan: pass");
console.log("API/server-action surface scan: pass");
console.log("Phase 5F QA harness: pass");
