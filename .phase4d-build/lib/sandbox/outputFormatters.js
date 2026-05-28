"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatCurrency = formatCurrency;
exports.formatCompactCurrency = formatCompactCurrency;
exports.formatRatio = formatRatio;
exports.formatPercent = formatPercent;
function formatCurrency(value, maximumFractionDigits = 0) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits
    }).format(value);
}
function formatCompactCurrency(value, maximumFractionDigits = 1) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        notation: "compact",
        maximumFractionDigits
    }).format(value);
}
function formatRatio(value, maximumFractionDigits = 2) {
    return new Intl.NumberFormat("en-US", {
        style: "decimal",
        minimumFractionDigits: 0,
        maximumFractionDigits
    }).format(value);
}
function formatPercent(value, maximumFractionDigits = 1) {
    return new Intl.NumberFormat("en-US", {
        style: "percent",
        maximumFractionDigits
    }).format(value);
}
