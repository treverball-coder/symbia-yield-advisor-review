"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.safeDivide = safeDivide;
exports.computeSeries = computeSeries;
exports.summarizeOutput = summarizeOutput;
exports.computeForScenario = computeForScenario;
const schemaTypes_1 = require("./schemaTypes");
const validation_1 = require("./validation");
function safeDivide(numerator, denominator) {
    if (!Number.isFinite(numerator) || !Number.isFinite(denominator))
        return 0;
    if (Math.abs(denominator) <= schemaTypes_1.EPSILON)
        return 0;
    return numerator / denominator;
}
function assertAlignedVectors(input) {
    const expectedLength = input.years.length;
    if (input.uplift_multipliers.length !== expectedLength) {
        throw new Error("uplift_multipliers length must match years length.");
    }
    if (input.time_horizon_years !== expectedLength) {
        throw new Error("time_horizon_years must match years length.");
    }
}
function getCoverage(input, tierName) {
    if (tierName !== "Low" && tierName !== "Rising" && tierName !== "High")
        return 0;
    return input.coverage[tierName] ?? 0;
}
function computeTreatedPopulation(input) {
    return input.tiers.reduce((total, tier) => {
        const popTier = input.population_n * tier.share;
        return total + popTier * getCoverage(input, tier.tier);
    }, 0);
}
function computeSeries(input) {
    assertAlignedVectors(input);
    const treatedPopulation = computeTreatedPopulation(input);
    const annualProgramCost = treatedPopulation * input.program_cost_pmpy;
    let cumulativeRhoT = 0;
    let cumulativeProgramCost = 0;
    let discountedCumulativeRhoT = 0;
    let discountedCumulativeProgramCost = 0;
    return input.years.map((year, index) => {
        const effectiveUplift = input.uplift * input.uplift_multipliers[index];
        const DeltaC_t = input.tiers.reduce((total, tier) => {
            const popTier = input.population_n * tier.share;
            const tierCoverage = getCoverage(input, tier.tier);
            const baselineAnnualCost = popTier * tier.pmpm_base * 12;
            const effectivePcf = tier.pcf * Math.pow(effectiveUplift, tier.elasticity);
            return total + baselineAnnualCost * tierCoverage * effectivePcf;
        }, 0);
        const q_t = DeltaC_t * input.q_t_scalar;
        const A_t = q_t * input.A_t_scalar;
        const rho_t = A_t * input.rho_t_scalar;
        const annual_roi = safeDivide(rho_t, annualProgramCost);
        cumulativeRhoT += rho_t;
        cumulativeProgramCost += annualProgramCost;
        const cumulative_roi = safeDivide(cumulativeRhoT, cumulativeProgramCost);
        const discountFactor = 1 / Math.pow(1 + input.discount_rate, year - 1);
        const discounted_rho_t = rho_t * discountFactor;
        const discounted_program_cost = annualProgramCost * discountFactor;
        discountedCumulativeRhoT += discounted_rho_t;
        discountedCumulativeProgramCost += discounted_program_cost;
        const discounted_cumulative_roi = safeDivide(discountedCumulativeRhoT, discountedCumulativeProgramCost);
        return {
            year,
            DeltaC_t,
            q_t,
            A_t,
            rho_t,
            annual_program_cost: annualProgramCost,
            annual_roi,
            cumulative_rho_t: cumulativeRhoT,
            cumulative_program_cost: cumulativeProgramCost,
            cumulative_roi,
            discounted_rho_t,
            discounted_program_cost,
            discounted_cumulative_rho_t: discountedCumulativeRhoT,
            discounted_cumulative_program_cost: discountedCumulativeProgramCost,
            discounted_cumulative_roi
        };
    });
}
function summarizeOutput(annualOutputs) {
    if (annualOutputs.length === 0) {
        return {
            year_1_rho_t: 0,
            year_10_rho_t: 0,
            cumulative_rho_t_final: 0,
            cumulative_roi_final: 0,
            discounted_cumulative_rho_t_final: 0,
            discounted_cumulative_roi_final: 0,
            breakeven_year_label: "Not available"
        };
    }
    const first = annualOutputs[0];
    const final = annualOutputs[annualOutputs.length - 1];
    const hasProgramCost = annualOutputs.some((row) => row.annual_program_cost > schemaTypes_1.EPSILON);
    const breakevenRow = annualOutputs.find((row) => row.cumulative_program_cost > schemaTypes_1.EPSILON && row.cumulative_rho_t >= row.cumulative_program_cost);
    let breakeven_year_label = "Not reached";
    if (!hasProgramCost)
        breakeven_year_label = "Not applicable";
    if (breakevenRow)
        breakeven_year_label = `Year ${breakevenRow.year}`;
    return {
        year_1_rho_t: first.rho_t,
        year_10_rho_t: final.rho_t,
        cumulative_rho_t_final: final.cumulative_rho_t,
        cumulative_roi_final: final.cumulative_roi,
        discounted_cumulative_rho_t_final: final.discounted_cumulative_rho_t,
        discounted_cumulative_roi_final: final.discounted_cumulative_roi,
        breakeven_year_label
    };
}
function computeForScenario(input, editedFromDefault = false) {
    const inputValidation = (0, validation_1.validateEngineInput)(input);
    if (inputValidation.overall_status === "fail") {
        return {
            scenario_id: input.scenario_id,
            scenario_label: input.scenario_label,
            annual_outputs: [],
            summary: summarizeOutput([]),
            validation_status: inputValidation,
            scenario_metadata: {
                edited_from_default: editedFromDefault,
                calculation_mode: "deterministic_local_synthetic",
                source_reference: "excel_python_mvk_parity",
                local_only: true,
                synthetic_only: true
            }
        };
    }
    const annual_outputs = computeSeries(input);
    const outputValidation = (0, validation_1.validateEngineOutput)(input, annual_outputs);
    const validation_status = {
        overall_status: inputValidation.overall_status === "warning" || outputValidation.overall_status === "warning"
            ? "warning"
            : outputValidation.overall_status,
        checks: [...inputValidation.checks, ...outputValidation.checks],
        errors: [...inputValidation.errors, ...outputValidation.errors],
        warnings: [...inputValidation.warnings, ...outputValidation.warnings]
    };
    return {
        scenario_id: input.scenario_id,
        scenario_label: input.scenario_label,
        annual_outputs,
        summary: summarizeOutput(annual_outputs),
        validation_status,
        scenario_metadata: {
            edited_from_default: editedFromDefault,
            calculation_mode: "deterministic_local_synthetic",
            source_reference: "excel_python_mvk_parity",
            local_only: true,
            synthetic_only: true
        }
    };
}
