"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const ROOT = process.cwd();
const REVIEWER_DOCS_DIR = (0, node_path_1.join)(ROOT, "docs", "reviewer");
const REQUIRED_FILES = [
    "Phase 5 Probabilistic Runtime Reviewer Packet v0.1.md",
    "Phase 5 Probabilistic Runtime Disclosure Notes v0.1.md",
    "Phase 5 Probabilistic Runtime Interpretation Guide v0.1.md",
    "Phase 5 Probabilistic Runtime QA Summary v0.1.md"
];
const REQUIRED_DISCLOSURE_LABELS = [
    "Local deterministic calculation",
    "Synthetic probabilistic range",
    "Not pilot-calibrated",
    "No real customer data",
    "No production recommendation",
    "Protected mechanics excluded",
    "Not actuarial certification",
    "Not guaranteed savings",
    "Not production controller payload"
];
const REQUIRED_CONCEPTS = [
    "The probabilistic ranges are local synthetic runtime outputs intended to demonstrate uncertainty propagation. They are not pilot-calibrated confidence intervals.",
    "The deterministic point estimate remains the control calculation. Probabilistic p50 values do not replace deterministic parity outputs.",
    "q_t, A_t, and rho_t remain separate objects: action emergence, attribution-visible effect, and contract-realized economics are not interchangeable.",
    "q_t ≠ A_t ≠ rho_t",
    "DeltaC_t → q_t → A_t → rho_t",
    "retained economics and ROI are downstream of rho_t",
    "real customer data",
    "claims",
    "rosters",
    "PHI",
    "pilot calibration",
    "live posterior updating",
    "production API",
    "production controller payload",
    "production recommendation logic",
    "actuarial certification",
    "guaranteed savings",
    "protected mechanics exposure"
];
const REQUIRED_QA_COMMANDS = [
    "phase4d:parity",
    "phase5b:scaffold-check",
    "phase5c:runtime-check",
    "phase5d:propagation-check",
    "phase5e:economic-summary-check",
    "phase5f:qa-harness",
    "phase5g:ui-integration-check"
];
const FORBIDDEN_POSITIVE_LANGUAGE = [
    /\b(is|are|as|was|were)\s+recommended\b/i,
    /\brecommended\s+(scenario|option|investment|deployment|path|choice)\b/i,
    /\bbest\s+(scenario|option|investment|deployment|path|choice)\b/i,
    /\bapproved\s+(scenario|option|investment|deployment|path|choice)\b/i,
    /\binvestment[-_\s]+ready\b/i,
    /\bvalidated\s+savings\b/i,
    /\bvalidated\s+recommendation\b/i,
    /\bcertified\s+savings\b/i,
    /\bactuarially[-_\s]+certified\b/i,
    /\bguaranteed\s+savings\b/i,
    /\bproduction[-_\s]+ready\b/i,
    /\bpilot[-_\s]+calibrated\s+(result|estimate|output|model)\b/i,
    /\bdeployment\s+recommendation\b/i
];
function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}
function readReviewerFile(fileName) {
    const filePath = (0, node_path_1.join)(REVIEWER_DOCS_DIR, fileName);
    assert((0, node_fs_1.existsSync)(filePath), `Reviewer packet file missing: ${fileName}`);
    return (0, node_fs_1.readFileSync)(filePath, "utf8");
}
function combinedReviewerDocs() {
    return REQUIRED_FILES.map(readReviewerFile).join("\n\n--- FILE BREAK ---\n\n");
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
function assertRequiredReviewerContent() {
    const docs = combinedReviewerDocs();
    REQUIRED_DISCLOSURE_LABELS.forEach((label) => {
        assert(docs.includes(label), `Required disclosure label missing from reviewer packet: ${label}`);
    });
    REQUIRED_CONCEPTS.forEach((concept) => {
        assert(docs.includes(concept), `Required reviewer packet concept missing: ${concept}`);
    });
    REQUIRED_QA_COMMANDS.forEach((command) => {
        assert(docs.includes(command), `Required QA command missing from reviewer packet: ${command}`);
    });
    assert(docs.includes("does not recommend, approve, certify, or rank scenarios for production deployment"), "Interpretive-only comparison boundary missing.");
    assert(docs.includes("The runtime is local, synthetic, and non-production"), "Local synthetic non-production boundary missing.");
    assert(docs.includes("not a production system"), "Non-production system boundary missing.");
}
function assertNoPositiveProhibitedLanguage() {
    const docs = combinedReviewerDocs();
    const normalized = docs
        .replace(/No production recommendation/g, "")
        .replace(/production recommendation logic/g, "")
        .replace(/does not recommend, approve, certify, or rank/g, "")
        .replace(/not pilot-calibrated confidence intervals/g, "")
        .replace(/not a production system/g, "")
        .replace(/does not create production readiness/g, "")
        .replace(/Not guaranteed savings/g, "")
        .replace(/guaranteed savings/g, "")
        .replace(/Not actuarial certification/g, "")
        .replace(/actuarial certification/g, "")
        .replace(/Not production controller payload/g, "")
        .replace(/production controller payload/g, "");
    const issues = FORBIDDEN_POSITIVE_LANGUAGE
        .filter((pattern) => pattern.test(normalized))
        .map((pattern) => String(pattern));
    assert(issues.length === 0, `Positive prohibited reviewer-packet language detected: ${issues.join("; ")}`);
}
function assertNoProtectedDetails() {
    const docs = combinedReviewerDocs();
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
        /SUM\s*\(/i,
        /https?:\/\//i,
        /\/api\//i
    ];
    const issues = protectedImplementationPatterns
        .filter((pattern) => pattern.test(docs))
        .map((pattern) => String(pattern));
    assert(issues.length === 0, `Protected implementation detail pattern detected in reviewer docs: ${issues.join("; ")}`);
}
function assertDefaultCollapsedBehaviorUnchanged() {
    const sourcePath = (0, node_path_1.join)(ROOT, "components", "sandbox", "LocalScenarioSandbox.tsx");
    if (!(0, node_fs_1.existsSync)(sourcePath))
        return;
    const source = (0, node_fs_1.readFileSync)(sourcePath, "utf8");
    ["Synthetic probabilistic range", "Stage uncertainty propagation", "Synthetic uncertainty posture"].forEach((title) => {
        const pattern = new RegExp(`<DetailsSection title=\\"${title}\\" label=\\"collapsed\\">`);
        assert(pattern.test(source), `Collapsed-by-default probabilistic container missing or altered: ${title}`);
    });
}
function main() {
    assert((0, node_fs_1.existsSync)(REVIEWER_DOCS_DIR), "docs/reviewer directory missing.");
    assertRequiredReviewerContent();
    assertNoPositiveProhibitedLanguage();
    assertNoProtectedDetails();
    assertDefaultCollapsedBehaviorUnchanged();
    scanNoApiRoutesOrServerActions();
    console.log("Phase 5H reviewer packet check passed: reviewer docs present, synthetic-only disclosures present, q/A/rho separation described, no protected details, no positive recommendation language, and no API/server-action surfaces.");
}
main();
