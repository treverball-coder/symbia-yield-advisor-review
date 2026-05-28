"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.compareOutputToFixture = compareOutputToFixture;
const schemaTypes_1 = require("./schemaTypes");
const ANNUAL_FIELDS = [
    "DeltaC_t",
    "q_t",
    "A_t",
    "rho_t",
    "annual_program_cost",
    "annual_roi",
    "cumulative_rho_t",
    "cumulative_program_cost",
    "cumulative_roi",
    "discounted_rho_t",
    "discounted_program_cost",
    "discounted_cumulative_rho_t",
    "discounted_cumulative_program_cost",
    "discounted_cumulative_roi"
];
const SUMMARY_FIELDS = [
    "year_1_rho_t",
    "year_10_rho_t",
    "cumulative_rho_t_final",
    "cumulative_roi_final",
    "discounted_cumulative_rho_t_final",
    "discounted_cumulative_roi_final"
];
function compareNumber(scenarioId, field, actual, expected, tolerance, year) {
    const abs_diff = Math.abs(actual - expected);
    return {
        scenario_id: scenarioId,
        field,
        year,
        actual,
        expected,
        abs_diff,
        status: abs_diff <= tolerance ? "pass" : "review"
    };
}
function compareOutputToFixture(output, fixture, tolerance = schemaTypes_1.PARITY_TOLERANCE) {
    const rows = [];
    output.annual_outputs.forEach((actualRow, index) => {
        const expectedRow = fixture.expected.annual_outputs[index];
        if (!expectedRow)
            return;
        ANNUAL_FIELDS.forEach((field) => {
            rows.push(compareNumber(output.scenario_id, field, actualRow[field], expectedRow[field], tolerance, actualRow.year));
        });
    });
    SUMMARY_FIELDS.forEach((field) => {
        rows.push(compareNumber(output.scenario_id, field, output.summary[field], fixture.expected.summary[field], tolerance));
    });
    return {
        scenario_id: output.scenario_id,
        tolerance,
        status: rows.every((row) => row.status === "pass") ? "pass" : "review",
        rows
    };
}
