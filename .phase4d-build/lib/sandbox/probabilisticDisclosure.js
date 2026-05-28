"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PROBABILISTIC_DISCLOSURE_STATUS = void 0;
exports.buildProbabilisticDisclosureStatus = buildProbabilisticDisclosureStatus;
exports.disclosureStatusIsReviewerSafe = disclosureStatusIsReviewerSafe;
exports.PROBABILISTIC_DISCLOSURE_STATUS = {
    disclosure_level: "reviewer_safe",
    calculation_mode: "local_synthetic_probabilistic",
    synthetic_demo_only: true,
    local_only: true,
    scaffold_only: true,
    full_monte_carlo_runtime: false,
    not_pilot_calibrated: true,
    real_customer_data_allowed: false,
    live_customer_data_allowed: false,
    no_production_api: true,
    no_production_recommendation: true,
    protected_mechanics_excluded: true,
    live_update_from_observed_evidence: false,
    production_controller_outputs_excluded: true,
    protected_internals_allowed: false
};
function buildProbabilisticDisclosureStatus(options = {}) {
    const seededRuntime = options.seeded_runtime === true;
    return {
        ...exports.PROBABILISTIC_DISCLOSURE_STATUS,
        scaffold_only: !seededRuntime,
        full_monte_carlo_runtime: seededRuntime
    };
}
function disclosureStatusIsReviewerSafe(status) {
    const runtimeFlagsAreConsistent = (status.scaffold_only === true && status.full_monte_carlo_runtime === false) ||
        (status.scaffold_only === false && status.full_monte_carlo_runtime === true);
    return (status.disclosure_level === "reviewer_safe" &&
        status.calculation_mode === "local_synthetic_probabilistic" &&
        status.synthetic_demo_only === true &&
        status.local_only === true &&
        runtimeFlagsAreConsistent &&
        status.not_pilot_calibrated === true &&
        status.real_customer_data_allowed === false &&
        status.live_customer_data_allowed === false &&
        status.no_production_api === true &&
        status.no_production_recommendation === true &&
        status.protected_mechanics_excluded === true &&
        status.live_update_from_observed_evidence === false &&
        status.production_controller_outputs_excluded === true &&
        status.protected_internals_allowed === false);
}
