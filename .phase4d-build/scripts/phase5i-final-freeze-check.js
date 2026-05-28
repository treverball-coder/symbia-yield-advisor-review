"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const scenarioDefaults_json_1 = __importDefault(require("../data/sandbox/scenarioDefaults.json"));
const deterministicEngine_1 = require("../lib/sandbox/deterministicEngine");
const probabilisticUiAdapter_1 = require("../lib/sandbox/probabilisticUiAdapter");
const scanForbiddenFields_1 = require("../lib/validation/scanForbiddenFields");
const ROOT = process.cwd();
const INTERNAL_DOCS_DIR = (0, node_path_1.join)(ROOT, "docs", "internal");
const scenarioDefaults = scenarioDefaults_json_1.default;
const REQUIRED_FREEZE_DOCS = [
    "Phase 5 Probabilistic Runtime Freeze Memo v0.1.md",
    "Phase 5 Probabilistic Runtime Freeze Manifest v0.1.md",
    "Phase 5 Probabilistic Runtime Freeze Checklist v0.1.md"
];
const REQUIRED_REVIEWER_DOCS = [
    "docs/reviewer/Phase 5 Probabilistic Runtime Reviewer Packet v0.1.md",
    "docs/reviewer/Phase 5 Probabilistic Runtime Disclosure Notes v0.1.md",
    "docs/reviewer/Phase 5 Probabilistic Runtime Interpretation Guide v0.1.md",
    "docs/reviewer/Phase 5 Probabilistic Runtime QA Summary v0.1.md"
];
const REQUIRED_SCRIPTS = [
    "phase4d:parity",
    "phase5b:scaffold-check",
    "phase5c:runtime-check",
    "phase5d:propagation-check",
    "phase5e:economic-summary-check",
    "phase5f:qa-harness",
    "phase5g:ui-integration-check",
    "phase5h:reviewer-packet-check",
    "phase5i:final-freeze-check"
];
const REQUIRED_FREEZE_TERMS = [
    "Symbia Yield Phase 5I Final Probabilistic Runtime Freeze v0.1.zip",
    "q_t ≠ A_t ≠ rho_t",
    "DeltaC_t → q_t → A_t → rho_t → retained economics / ROI",
    "synthetic-only",
    "not pilot-calibrated",
    "No real customer data",
    "No production recommendation",
    "Protected mechanics excluded",
    "deterministic outputs remain distinct from probabilistic outputs",
    "local-only",
    "non-production",
    "Phase 6A — Advisor / Internal Review Readiness Planning"
];
const REQUIRED_UI_DISCLOSURE_LABELS = [
    "Local deterministic calculation",
    "Synthetic probabilistic range",
    "Not pilot-calibrated",
    "No real customer data",
    "No production recommendation",
    "Protected mechanics excluded"
];
const PROHIBITED_POSITIVE_LANGUAGE = [
    /\b(is|are|was|were)\s+recommended\b/i,
    /\brecommended\s+(scenario|option|investment|deployment|path|choice)\b/i,
    /\bbest\s+(scenario|option|investment|deployment|path|choice)\b/i,
    /\bapproved\s+(scenario|option|investment|deployment|path|choice)\b/i,
    /investment[-_\s]+ready/i,
    /\bvalidated\s+savings\b/i,
    /\bcertified\s+savings\b/i,
    /actuarially[-_\s]+certified/i,
    /\bguaranteed\s+savings\b/i,
    /production[-_\s]+ready/i,
    /deployment\s+recommendation/i,
    /production\s+recommendation\s+logic\s+enabled/i,
    /pilot[-_\s]+calibrated\s+(model|estimate|result|output)/i
];
function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}
function walkFiles(dir) {
    if (!(0, node_fs_1.existsSync)(dir))
        return [];
    return (0, node_fs_1.readdirSync)(dir).flatMap((entry) => {
        const fullPath = (0, node_path_1.join)(dir, entry);
        const stat = (0, node_fs_1.statSync)(fullPath);
        if (stat.isDirectory())
            return walkFiles(fullPath);
        return [fullPath];
    });
}
function readRootRelative(path) {
    const filePath = (0, node_path_1.join)(ROOT, path);
    assert((0, node_fs_1.existsSync)(filePath), `Required file missing: ${path}`);
    return (0, node_fs_1.readFileSync)(filePath, "utf8");
}
function readFreezeDocs() {
    assert((0, node_fs_1.existsSync)(INTERNAL_DOCS_DIR), "docs/internal directory missing.");
    return REQUIRED_FREEZE_DOCS.map((fileName) => {
        const filePath = (0, node_path_1.join)(INTERNAL_DOCS_DIR, fileName);
        assert((0, node_fs_1.existsSync)(filePath), `Freeze doc missing: ${fileName}`);
        return (0, node_fs_1.readFileSync)(filePath, "utf8");
    }).join("\n\n--- FREEZE DOC BREAK ---\n\n");
}
function assertPackageScripts() {
    const packageJson = JSON.parse(readRootRelative("package.json"));
    REQUIRED_SCRIPTS.forEach((script) => {
        assert(typeof packageJson.scripts?.[script] === "string", `Required package script missing: ${script}`);
    });
    const tsconfig = readRootRelative("tsconfig.phase4d.json");
    assert(tsconfig.includes("scripts/phase5i-final-freeze-check.ts"), "Phase 5I script missing from TypeScript check scope.");
}
function assertRequiredFiles() {
    REQUIRED_REVIEWER_DOCS.forEach((path) => assert((0, node_fs_1.existsSync)((0, node_path_1.join)(ROOT, path)), `Reviewer doc missing: ${path}`));
    [
        "app/page.tsx",
        "components/sandbox/LocalScenarioSandbox.tsx",
        "hooks/useLocalScenarioRecalculation.ts",
        "lib/sandbox/deterministicEngine.ts",
        "lib/sandbox/parityHarness.ts",
        "lib/sandbox/probabilisticUiAdapter.ts",
        "lib/sandbox/probabilisticEngine.ts",
        "lib/sandbox/probabilisticStagePropagation.ts",
        "lib/sandbox/probabilisticEconomicSummaries.ts",
        "lib/sandbox/probabilisticDisclosure.ts",
        "lib/sandbox/probabilisticComparison.ts",
        "lib/sandbox/seededRandom.ts",
        "lib/sandbox/syntheticDistributions.ts",
        "data/sandbox/scenarioDefaults.json",
        "data/sandbox/parityFixtures.json",
        "data/sandbox/probabilisticDefaults.json",
        "data/sandbox/probabilisticParityFixtures.json",
        "data/sandbox/probabilisticRegressionFixtures.json",
        "scripts/phase5f-full-runtime-qa-harness.ts",
        "scripts/phase5g-ui-integration-check.ts",
        "scripts/phase5h-reviewer-packet-check.ts"
    ].forEach((path) => assert((0, node_fs_1.existsSync)((0, node_path_1.join)(ROOT, path)), `Freeze manifest required file missing: ${path}`));
}
function assertFreezeDocContent() {
    const docs = readFreezeDocs();
    REQUIRED_FREEZE_TERMS.forEach((term) => {
        assert(docs.includes(term), `Required freeze doc term missing: ${term}`);
    });
    REQUIRED_SCRIPTS.forEach((script) => {
        assert(docs.includes(script), `Required QA script reference missing from freeze docs: ${script}`);
    });
    const normalized = docs
        .replace(/No production recommendation/g, "")
        .replace(/production recommendation logic/g, "")
        .replace(/does not provide production API behavior, production controller outputs, deployment approval, actuarial certification, or guaranteed savings/g, "")
        .replace(/does not provide production API behavior/g, "")
        .replace(/does not feed backward/g, "")
        .replace(/does not create production recommendation logic/g, "")
        .replace(/does not use real customer data/g, "")
        .replace(/does not expose protected priors/g, "")
        .replace(/does not approve or rank scenarios for deployment/g, "")
        .replace(/actuarial certification/g, "")
        .replace(/guaranteed savings/g, "")
        .replace(/not pilot-calibrated confidence intervals/g, "")
        .replace(/not pilot-calibrated/g, "")
        .replace(/not a production system/g, "");
    const positiveIssues = PROHIBITED_POSITIVE_LANGUAGE
        .filter((pattern) => pattern.test(normalized))
        .map((pattern) => String(pattern));
    assert(positiveIssues.length === 0, `Positive prohibited freeze-doc language detected: ${positiveIssues.join("; ")}`);
    const protectedImplementationPatterns = [
        /prior_id\s*[:=]/i,
        /posterior_source_id\s*[:=]/i,
        /compression_rule_id\s*[:=]/i,
        /traceability_reference\s*[:=]/i,
        /protected_weight\s*[:=]/i,
        /factor_draws\s*[:=]/i,
        /factor_means\s*[:=]/i,
        /ranking_weight\s*[:=]/i,
        /coefficient\s*[:=]/i,
        /ROI\s*=/i,
        /retained\s*=/i,
        /https?:\/\//i,
        /\/api\//i
    ];
    const protectedIssues = protectedImplementationPatterns
        .filter((pattern) => pattern.test(docs))
        .map((pattern) => String(pattern));
    assert(protectedIssues.length === 0, `Protected implementation detail detected in freeze docs: ${protectedIssues.join("; ")}`);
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
function assertRuntimeAndUiBoundary() {
    const deterministicInput = buildDeterministicInput(0);
    const deterministicOutput = (0, deterministicEngine_1.computeForScenario)(deterministicInput, false);
    const uiOutput = (0, probabilisticUiAdapter_1.buildProbabilisticUiAdapterOutput)(deterministicInput, deterministicOutput);
    assert(uiOutput.deterministic_probabilistic_distinction_preserved === true, "Deterministic/probabilistic distinction failed.");
    assert(uiOutput.retained_economics_roi_downstream_of_rho_t === true, "Retained economics / ROI downstream-of-rho_t guard failed.");
    assert(uiOutput.protected_internals_excluded_from_ui === true, "Protected internals UI exclusion failed.");
    assert(uiOutput.runtime_output.disclosure_status.synthetic_demo_only === true, "Synthetic-only runtime disclosure failed.");
    assert(uiOutput.runtime_output.disclosure_status.not_pilot_calibrated === true, "Not-pilot-calibrated runtime disclosure failed.");
    assert(uiOutput.runtime_output.disclosure_status.real_customer_data_allowed === false, "Real customer data boundary failed.");
    assert(uiOutput.runtime_output.disclosure_status.no_production_api === true, "No-production-API disclosure failed.");
    assert(uiOutput.runtime_output.disclosure_status.no_production_recommendation === true, "No-production-recommendation disclosure failed.");
    assert(uiOutput.runtime_output.disclosure_status.protected_mechanics_excluded === true, "Protected mechanics exclusion failed.");
    REQUIRED_UI_DISCLOSURE_LABELS.forEach((label) => {
        assert(uiOutput.disclosure_labels.includes(label), `Required UI disclosure label missing: ${label}`);
    });
    const coreOrder = uiOutput.stage_uncertainty_propagation.pathway_order.join(" → ");
    assert(coreOrder === "DeltaC_t → q_t → A_t → rho_t", `UI core pathway order drifted: ${coreOrder}`);
    const forbiddenIssues = (0, scanForbiddenFields_1.scanForbiddenFields)(uiOutput).filter((issue) => issue.severity === "error");
    assert(forbiddenIssues.length === 0, `Forbidden field scan failed for final freeze UI output: ${JSON.stringify(forbiddenIssues, null, 2)}`);
}
function assertCollapsedDefaultBehavior() {
    const sourcePath = (0, node_path_1.join)(ROOT, "components", "sandbox", "LocalScenarioSandbox.tsx");
    const source = (0, node_fs_1.readFileSync)(sourcePath, "utf8");
    ["Synthetic probabilistic range", "Stage uncertainty propagation", "Synthetic uncertainty posture"].forEach((title) => {
        const collapsedPattern = new RegExp(`<DetailsSection title=\\"${title}\\" label=\\"collapsed\\">`);
        assert(collapsedPattern.test(source), `Collapsed-by-default probabilistic container missing or altered: ${title}`);
        const forcedOpenPattern = new RegExp(`title=\\"${title}\\"[^>]*open=`);
        assert(!forcedOpenPattern.test(source), `Probabilistic container must not be forced open: ${title}`);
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
    assert(apiRouteFiles.length === 0, `API route files introduced: ${apiRouteFiles.join(", ")}`);
    assert(serverActionFiles.length === 0, `Server action files introduced: ${serverActionFiles.join(", ")}`);
}
function main() {
    assertRequiredFiles();
    assertPackageScripts();
    assertFreezeDocContent();
    assertRuntimeAndUiBoundary();
    assertCollapsedDefaultBehavior();
    scanNoApiRoutesOrServerActions();
    console.log("Phase 5I final freeze check passed: freeze docs present, deterministic/probabilistic boundary intact, q/A/rho invariant documented, reviewer-safe disclosures present, collapsed UI preserved, and no API/server-action surfaces introduced.");
}
main();
