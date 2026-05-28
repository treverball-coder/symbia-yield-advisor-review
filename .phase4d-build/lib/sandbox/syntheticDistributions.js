"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.finiteNumber = finiteNumber;
exports.clamp = clamp;
exports.boundsAroundBase = boundsAroundBase;
exports.quantile = quantile;
exports.percentileSummary = percentileSummary;
exports.drawBoundedTriangular = drawBoundedTriangular;
exports.drawBoundedNormalLike = drawBoundedNormalLike;
exports.drawBoundedBetaSurrogate = drawBoundedBetaSurrogate;
exports.drawBoundedSyntheticValue = drawBoundedSyntheticValue;
function finiteNumber(value) {
    return Number.isFinite(value) && !Number.isNaN(value);
}
function clamp(value, min, max) {
    const lower = Math.min(min, max);
    const upper = Math.max(min, max);
    if (!finiteNumber(value))
        return lower;
    return Math.min(Math.max(value, lower), upper);
}
function boundsAroundBase(baseValue, range) {
    if (!finiteNumber(baseValue) || range.enabled === false) {
        return { lower: baseValue, upper: baseValue };
    }
    const low = baseValue * range.lower_multiplier;
    const high = baseValue * range.upper_multiplier;
    return {
        lower: Math.min(low, high),
        upper: Math.max(low, high)
    };
}
function quantile(values, percentile) {
    const finiteValues = values.filter(finiteNumber).slice().sort((a, b) => a - b);
    if (finiteValues.length === 0)
        return 0;
    const boundedPercentile = clamp(percentile, 0, 1);
    const index = (finiteValues.length - 1) * boundedPercentile;
    const lowerIndex = Math.floor(index);
    const upperIndex = Math.ceil(index);
    if (lowerIndex === upperIndex)
        return finiteValues[lowerIndex];
    const weight = index - lowerIndex;
    return finiteValues[lowerIndex] * (1 - weight) + finiteValues[upperIndex] * weight;
}
function percentileSummary(values, lowerPercentile = 0.05, upperPercentile = 0.95, declaredBounds) {
    const finiteValues = values.filter(finiteNumber);
    const p05 = quantile(finiteValues, lowerPercentile);
    const p50 = quantile(finiteValues, 0.5);
    const p95 = quantile(finiteValues, upperPercentile);
    const mean = finiteValues.length > 0 ? finiteValues.reduce((sum, value) => sum + value, 0) / finiteValues.length : 0;
    const observedMin = finiteValues.length > 0 ? Math.min(...finiteValues) : 0;
    const observedMax = finiteValues.length > 0 ? Math.max(...finiteValues) : 0;
    const lowerBound = declaredBounds?.lower ?? observedMin;
    const upperBound = declaredBounds?.upper ?? observedMax;
    return {
        p05,
        p50,
        p95,
        mean,
        interval_width: p95 - p05,
        min_observed: observedMin,
        max_observed: observedMax,
        lower_bound: lowerBound,
        upper_bound: upperBound,
        finite: [p05, p50, p95, mean, observedMin, observedMax, lowerBound, upperBound].every(finiteNumber),
        ordered: p05 <= p50 && p50 <= p95
    };
}
function drawBoundedTriangular(random, min, mode, max) {
    const lower = Math.min(min, max);
    const upper = Math.max(min, max);
    if (lower === upper)
        return lower;
    const boundedMode = clamp(mode, lower, upper);
    const u = random.next();
    const c = (boundedMode - lower) / (upper - lower);
    if (u < c) {
        return lower + Math.sqrt(u * (upper - lower) * (boundedMode - lower));
    }
    return upper - Math.sqrt((1 - u) * (upper - lower) * (upper - boundedMode));
}
function drawBoundedNormalLike(random, min, center, max) {
    const lower = Math.min(min, max);
    const upper = Math.max(min, max);
    if (lower === upper)
        return lower;
    const u1 = Math.max(random.next(), Number.EPSILON);
    const u2 = Math.max(random.next(), Number.EPSILON);
    const standardNormal = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    const spread = (upper - lower) / 6;
    return clamp(center + standardNormal * spread, lower, upper);
}
function drawBoundedBetaSurrogate(random, min, max) {
    const lower = Math.min(min, max);
    const upper = Math.max(min, max);
    if (lower === upper)
        return lower;
    const averagedUniforms = (random.next() + random.next() + random.next() + random.next()) / 4;
    return lower + (upper - lower) * averagedUniforms;
}
function drawBoundedSyntheticValue(random, baseValue, range, method = "triangular") {
    const bounds = boundsAroundBase(baseValue, range);
    if (bounds.lower === bounds.upper)
        return bounds.lower;
    if (method === "normal_like") {
        return drawBoundedNormalLike(random, bounds.lower, baseValue, bounds.upper);
    }
    if (method === "beta_surrogate") {
        return drawBoundedBetaSurrogate(random, bounds.lower, bounds.upper);
    }
    return drawBoundedTriangular(random, bounds.lower, baseValue, bounds.upper);
}
