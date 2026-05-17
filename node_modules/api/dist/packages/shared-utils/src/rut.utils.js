"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cleanRut = cleanRut;
exports.formatRut = formatRut;
exports.validateRut = validateRut;
function cleanRut(rut) {
    return rut.replace(/[.\-\s]/g, '').toUpperCase();
}
function formatRut(rut) {
    const clean = cleanRut(rut);
    if (clean.length < 2)
        return rut;
    const body = clean.slice(0, -1);
    const dv = clean.slice(-1);
    const formatted = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${formatted}-${dv}`;
}
function validateRut(rut) {
    const clean = cleanRut(rut);
    if (clean.length < 2)
        return false;
    const body = clean.slice(0, -1);
    const dv = clean.slice(-1).toLowerCase();
    if (!/^\d+$/.test(body))
        return false;
    let sum = 0;
    let multiplier = 2;
    for (let i = body.length - 1; i >= 0; i--) {
        sum += parseInt(body[i]) * multiplier;
        multiplier = multiplier === 7 ? 2 : multiplier + 1;
    }
    const remainder = 11 - (sum % 11);
    const expectedDv = remainder === 11 ? '0' : remainder === 10 ? 'k' : String(remainder);
    return dv === expectedDv;
}
//# sourceMappingURL=rut.utils.js.map