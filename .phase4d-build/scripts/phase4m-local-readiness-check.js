"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const scenarioState_1 = require("../lib/sandbox/scenarioState");
const schemaTypes_1 = require("../lib/sandbox/schemaTypes");
const scanForbiddenFields_1 = require("../lib/validation/scanForbiddenFields");
const root = process.cwd();
function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}
function readText(relativePath) {
    return (0, node_fs_1.readFileSync)((0, node_path_1.join)(root, relativePath), "utf8");
}
function readJson(relativePath) {
    return JSON.parse(readText(relativePath));
}
function listFilesRecursive(relativePath) {
    const absolutePath = (0, node_path_1.join)(root, relativePath);
    if (!(0, node_fs_1.existsSync)(absolutePath))
        return [];
    const out = [];
    for (const entry of (0, node_fs_1.readdirSync)(absolutePath)) {
        const childRelative = `${relativePath}/${entry}`;
        const childAbsolute = (0, node_path_1.join)(root, childRelative);
        const stat = (0, node_fs_1.statSync)(childAbsolute);
        if (stat.isDirectory()) {
            out.push(...listFilesRecursive(childRelative));
        }
        else {
            out.push(childRelative);
        }
    }
    return out;
}
function assertPackageScripts() {
    const pkg = readJson("package.json");
    const requiredScripts = [
        "dev",
        "build",
        "phase4d:parity",
        "phase4e:state-check",
        "phase4f:adapter-check",
        "phase4g:dynamic-wiring-check",
        "phase4h:comparison-governance-check",
        "phase4i:influence-map-check",
        "phase4j:validation-disclosure-check",
        "phase4k:final-qa-check"
    ];
    requiredScripts.forEach((scriptName) => {
        assert(Boolean(pkg.scripts?.[scriptName]), `Required package script missing: ${scriptName}`);
    });
    assert(Boolean(pkg.dependencies?.next), "Next dependency missing.");
    assert(Boolean(pkg.dependencies?.react), "React dependency missing.");
    assert(Boolean(pkg.dependencies?.["react-dom"]), "React DOM dependency missing.");
    assert(Boolean(pkg.devDependencies?.typescript), "TypeScript dev dependency missing.");
}
function assertReviewerDocs() {
    const requiredDocs = [
        "README Reviewer Guide.md",
        "Phase 4L Demo Narrative.md",
        "Technical Reviewer Guide.md",
        "Operator Walkthrough Script.md",
        "Investor Advisor Framing Notes.md",
        "Reviewer FAQ.md",
        "Limitations and Deferred Items.md",
        "Recommended Reviewer Packet Structure.md",
        "Phase 4K Final Dynamic Sandbox QA Packet.md",
        "Phase 4M Deployment Preview Prompt.md"
    ];
    requiredDocs.forEach((doc) => {
        assert((0, node_fs_1.existsSync)((0, node_path_1.join)(root, doc)), `Required root reviewer document missing: ${doc}`);
        const mirror = (0, node_path_1.join)(root, "docs", "reviewer-packet", doc);
        if ((0, node_fs_1.existsSync)((0, node_path_1.join)(root, "docs", "reviewer-packet"))) {
            assert((0, node_fs_1.existsSync)(mirror), `Required docs/reviewer-packet mirror missing: ${doc}`);
        }
    });
}
function assertNoProductionSurface() {
    const prohibitedPaths = [
        "app/api",
        "app/actions.ts",
        "middleware.ts",
        "lib/auth",
        "lib/uploads",
        "lib/tenanting",
        "pages/api"
    ];
    prohibitedPaths.forEach((relativePath) => {
        assert(!(0, node_fs_1.existsSync)((0, node_path_1.join)(root, relativePath)), `Production surface must not exist: ${relativePath}`);
    });
    const sourceFiles = [
        ...listFilesRecursive("app"),
        ...listFilesRecursive("components"),
        ...listFilesRecursive("hooks"),
        ...listFilesRecursive("lib")
    ].filter((file) => /\.(ts|tsx|js|jsx)$/.test(file) && !file.endsWith("lib/constants/forbidden-fields.ts"));
    const sourceText = sourceFiles.map(readText).join("\n");
    assert(!/["']use server["']/.test(sourceText), "Server action directive detected.");
    assert(!/upload handler|multer|formidable/i.test(sourceText), "Upload handling surface detected.");
    assert(!/tenant_id|customer_id|patient_id|member_id|claim_id|provider_npi/i.test(sourceText), "Real-data identifier field detected in runtime source.");
}
function assertDisclosureLabels() {
    const disclosureSource = readText("components/sandbox/DynamicDisclosureStrip.tsx");
    const docsSource = [
        readText("README Reviewer Guide.md"),
        readText("Limitations and Deferred Items.md"),
        readText("Phase 4M Deployment Preview Prompt.md")
    ].join("\n");
    const combined = `${disclosureSource}\n${docsSource}`;
    const labels = [
        "Synthetic sandbox",
        "Reviewer-safe",
        "Local calculation only",
        "No live customer data",
        "No production API",
        "Not pilot-calibrated",
        "Not a production recommendation",
        "Protected mechanics excluded",
        "Probabilistic overlay only",
        "Production architecture deferred"
    ];
    labels.forEach((label) => {
        assert(combined.includes(label), `Required disclosure label missing: ${label}`);
    });
}
function assertSandboxIntegrity() {
    const defaults = readJson("data/sandbox/scenarioDefaults.json");
    const summaries = readJson("data/sandbox/syntheticProbabilisticSummaries.json");
    const state = (0, scenarioState_1.createInitialScenarioSandboxState)(defaults);
    assert(defaults.scenarios.length <= schemaTypes_1.MAX_SCENARIOS, "Scenario defaults exceed max scenario limit.");
    assert(defaults.sandbox_metadata.max_scenarios === schemaTypes_1.MAX_SCENARIOS, "Sandbox metadata max_scenarios must equal MAX_SCENARIOS.");
    assert(state.selected_scenario_ids.length <= schemaTypes_1.MAX_SCENARIOS, "Initial selected scenarios exceed max scenario limit.");
    const payloadScan = (0, scanForbiddenFields_1.scanForbiddenFields)({ defaults, summaries }).filter((issue) => issue.severity === "error");
    assert(payloadScan.length === 0, `Reviewer-safe sandbox payload has forbidden-field errors: ${payloadScan.length}`);
    const injectionIssues = (0, scanForbiddenFields_1.scanForbiddenFields)({
        api_route: "/api/production",
        server_action: true,
        posterior_source_id: "unsafe",
        compression_rule_id: "unsafe",
        production_controller_payload: true,
        patient_id: "unsafe"
    }).filter((issue) => issue.severity === "error");
    assert(injectionIssues.length >= 5, "Forbidden-field injection should detect API/server/protected/real-data terms.");
    const baseline = state.scenarios_by_id[state.baseline_scenario_id]?.output;
    assert(Boolean(baseline), "Baseline deterministic output missing.");
    const checkIds = baseline?.validation_status.checks.map((check) => check.check_id) ?? [];
    ["q_t_chain", "A_t_chain", "rho_t_chain"].forEach((checkId) => {
        assert(checkIds.includes(checkId), `q/A/rho separation validation check missing: ${checkId}`);
    });
    assert(baseline?.annual_outputs.every((row) => Number.isFinite(row.DeltaC_t) && Number.isFinite(row.q_t) && Number.isFinite(row.A_t) && Number.isFinite(row.rho_t)), "DeltaC_t/q_t/A_t/rho_t outputs must remain finite.");
}
function assertNoUnsafeRecommendationLanguage() {
    const uiFiles = [
        ...listFilesRecursive("components"),
        ...listFilesRecursive("app")
    ].filter((file) => /\.(tsx|ts)$/.test(file));
    const uiText = uiFiles.map(readText).join("\n");
    const unsafe = /best investment|recommended investment|investment recommendation|production-ready model|should fund this|must fund this/i.test(uiText);
    assert(!unsafe, "Unsafe recommendation or production-readiness language detected in UI source.");
}
function main() {
    assertPackageScripts();
    assertReviewerDocs();
    assertNoProductionSurface();
    assertDisclosureLabels();
    assertSandboxIntegrity();
    assertNoUnsafeRecommendationLanguage();
    console.log("Symbia Yield Phase 4M local readiness check");
    console.log("Package scripts: pass");
    console.log("Reviewer packet documents: pass");
    console.log("No API/server-action/auth/upload/tenanting surface: pass");
    console.log("Disclosure labels: pass");
    console.log("Scenario limit <= 6: pass");
    console.log("Forbidden-field injection detection: pass");
    console.log("q_t / A_t / rho_t separation: pass");
    console.log("Preview readiness boundary: pass");
    console.log("Final status: pass");
}
main();
