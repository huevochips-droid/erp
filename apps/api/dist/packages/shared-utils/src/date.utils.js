"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatDateCL = formatDateCL;
exports.formatPeriodName = formatPeriodName;
exports.getPeriodStart = getPeriodStart;
exports.getPeriodEnd = getPeriodEnd;
function formatDateCL(date) {
    const d = typeof date === 'string' ? new Date(date) : date;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
}
function formatPeriodName(year, month) {
    const months = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
    ];
    return `${months[month - 1]} ${year}`;
}
function getPeriodStart(year, month) {
    return new Date(year, month - 1, 1);
}
function getPeriodEnd(year, month) {
    return new Date(year, month, 0);
}
//# sourceMappingURL=date.utils.js.map