"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSeededRandom = createSeededRandom;
const UINT32_MAX_PLUS_ONE = 4294967296;
function normalizeSeed(seed) {
    if (!Number.isFinite(seed) || !Number.isInteger(seed)) {
        throw new Error("Seed must be a finite integer.");
    }
    return seed >>> 0;
}
function createSeededRandom(seed) {
    const initialSeed = normalizeSeed(seed);
    let state = initialSeed;
    const next = () => {
        state = (state + 0x6D2B79F5) >>> 0;
        let value = state;
        value = Math.imul(value ^ (value >>> 15), value | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
        return ((value ^ (value >>> 14)) >>> 0) / UINT32_MAX_PLUS_ONE;
    };
    return {
        initial_seed: initialSeed,
        next,
        nextBetween: (min, max) => {
            if (!Number.isFinite(min) || !Number.isFinite(max)) {
                throw new Error("Bounds must be finite.");
            }
            const lower = Math.min(min, max);
            const upper = Math.max(min, max);
            return lower + (upper - lower) * next();
        },
        fork: (salt) => createSeededRandom((initialSeed ^ normalizeSeed(salt)) >>> 0)
    };
}
