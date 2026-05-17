"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IVA_RATE = void 0;
exports.formatCLP = formatCLP;
exports.parseCLP = parseCLP;
exports.calculateIva = calculateIva;
exports.calculateGross = calculateGross;
exports.calculateNet = calculateNet;
function formatCLP(amount) {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(num))
        return '$0';
    const abs = Math.abs(Math.round(num));
    const formatted = abs.toLocaleString('es-CL');
    return num < 0 ? `($${formatted})` : `$${formatted}`;
}
function parseCLP(formatted) {
    return parseInt(formatted.replace(/[$.()\s]/g, '').replace(/,/g, '')) || 0;
}
exports.IVA_RATE = 0.19;
function calculateIva(netAmount) {
    return Math.round(netAmount * exports.IVA_RATE);
}
function calculateGross(netAmount) {
    return netAmount + calculateIva(netAmount);
}
function calculateNet(grossAmount) {
    return Math.round(grossAmount / (1 + exports.IVA_RATE));
}
//# sourceMappingURL=money.utils.js.map