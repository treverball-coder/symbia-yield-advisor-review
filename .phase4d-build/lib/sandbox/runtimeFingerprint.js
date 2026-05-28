"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runtimeFingerprint = runtimeFingerprint;
exports.deterministicControlShape = deterministicControlShape;
exports.probabilisticRuntimeShape = probabilisticRuntimeShape;
function stableStringify(value) {
    if (Array.isArray(value))
        return `[${value.map((item) => stableStringify(item)).join(",")}]`;
    if (value !== null && typeof value === "object") {
        const record = value;
        return `{${Object.keys(record)
            .sort()
            .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
            .join(",")}}`;
    }
    return JSON.stringify(value);
}
function fnv1a32(text) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i += 1) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
}
function runtimeFingerprint(value) {
    return fnv1a32(stableStringify(value));
}
function deterministicControlShape(output) {
    return {
        scenario_id: output.scenario_id,
        scenario_label: output.scenario_label,
        annual_output_count: output.annual_outputs.length,
        annual_output_years: output.annual_outputs.map((row) => row.year),
        summary_keys: Object.keys(output.summary).sort(),
        validation_status: output.validation_status.overall_status,
        calculation_mode: output.scenario_metadata.calculation_mode,
        local_only: output.scenario_metadata.local_only,
        synthetic_only: output.scenario_metadata.synthetic_only
    };
}
function probabilisticRuntimeShape(output) {
    return {
        scenario_id: output.scenario_id,
        scenario_label: output.scenario_label,
        engine_version: output.runtime_metadata.engine_version,
        seed: output.runtime_metadata.seed,
        draw_count: output.runtime_metadata.draw_count,
        calculation_mode: output.runtime_metadata.calculation_mode,
        stage_order: output.distribution_summary.stage_order,
        stage_count: output.distribution_summary.annual_stage_summaries.length,
        economic_summary_status: output.distribution_summary.economic_summary_status,
        stage_propagation_status: output.distribution_summary.stage_propagation_status,
        deterministic_values_not_overwritten: output.distribution_summary.deterministic_values_not_overwritten,
        q_a_rho_separation_preserved: output.distribution_summary.q_a_rho_separation_preserved,
        synthetic_demo_only: output.distribution_summary.synthetic_demo_only,
        disclosure_level: output.disclosure_status.disclosure_level
    };
}
