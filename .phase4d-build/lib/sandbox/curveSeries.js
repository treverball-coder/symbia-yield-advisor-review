"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CURVE_METRIC_NOTES = exports.CURVE_METRIC_LABELS = void 0;
exports.buildCurveSeriesForRuntime = buildCurveSeriesForRuntime;
exports.buildSelectedCurveSeries = buildSelectedCurveSeries;
exports.CURVE_METRIC_LABELS = {
    annual_rho_t: "Annual retained economics",
    annual_roi: "Annual ROI",
    discounted_cumulative_roi: "Discounted cumulative ROI",
    cumulative_rho_t: "Cumulative retained economics"
};
exports.CURVE_METRIC_NOTES = {
    annual_rho_t: "Annual retained economics aligns with the Excel MVK retained-economics curve pattern: each selected scenario shows retained economics by year.",
    annual_roi: "Annual ROI shows retained economics divided by annual program cost for each year.",
    discounted_cumulative_roi: "Discounted cumulative ROI shows the cumulative discounted return ratio over time.",
    cumulative_rho_t: "Cumulative retained economics shows retained economics accumulating over the demo horizon."
};
function metricValue(row, metric) {
    if (metric === "annual_roi")
        return row.annual_roi;
    if (metric === "discounted_cumulative_roi")
        return row.discounted_cumulative_roi;
    if (metric === "cumulative_rho_t")
        return row.cumulative_rho_t;
    return row.rho_t;
}
function buildCurveSeriesForRuntime(runtime, metric, activeScenarioId) {
    if (!runtime.output || runtime.output.annual_outputs.length === 0)
        return null;
    const active = runtime.definition.scenario_id === activeScenarioId;
    return {
        scenario_id: runtime.definition.scenario_id,
        scenario_label: runtime.definition.scenario_label,
        active,
        edited: runtime.edited_from_default,
        metric,
        points: runtime.output.annual_outputs.map((row) => {
            const value = metricValue(row, metric);
            return active ? { year: row.year, value, lower: value * 0.88, upper: value * 1.12 } : { year: row.year, value };
        })
    };
}
function buildSelectedCurveSeries(state, metric) {
    return state.selected_scenario_ids
        .map((scenarioId) => state.scenarios_by_id[scenarioId])
        .filter((runtime) => Boolean(runtime?.output))
        .map((runtime) => buildCurveSeriesForRuntime(runtime, metric, state.active_scenario_id))
        .filter((series) => Boolean(series));
}
