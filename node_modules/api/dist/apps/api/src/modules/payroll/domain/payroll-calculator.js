"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculatePayroll = calculatePayroll;
const IUE_TABLE = [
    { from: 0, to: 13.5, rate: 0, rebate: 0 },
    { from: 13.5, to: 30, rate: 0.04, rebate: 0.54 },
    { from: 30, to: 50, rate: 0.08, rebate: 1.74 },
    { from: 50, to: 70, rate: 0.135, rebate: 4.49 },
    { from: 70, to: 90, rate: 0.23, rebate: 11.14 },
    { from: 90, to: 120, rate: 0.304, rebate: 17.80 },
    { from: 120, to: 150, rate: 0.355, rebate: 23.92 },
    { from: 150, to: Infinity, rate: 0.40, rebate: 30.67 },
];
function calculateIUE(baseIUE, utm) {
    const baseUTM = baseIUE / utm;
    const tramo = IUE_TABLE.find((t) => baseUTM >= t.from && baseUTM < t.to);
    if (!tramo || tramo.rate === 0)
        return 0;
    const iueUTM = baseUTM * tramo.rate - tramo.rebate;
    return Math.max(0, Math.round(iueUTM * utm));
}
function calculatePayroll(input) {
    const { contractType, baseSalary, overtimePay = 0, bonusImponible = 0, includeGratificacion = true, imm, colacion = 0, movilizacion = 0, bonusNoImpon = 0, afpRate, healthRate, mutualRate, otherDiscounts = 0, utm, } = input;
    const gratificacionTope = Math.floor((imm * 4.75) / 12);
    const gratificacion = includeGratificacion
        ? Math.min(Math.floor((baseSalary + overtimePay + bonusImponible) * 0.25), gratificacionTope)
        : 0;
    const totalImponible = baseSalary + overtimePay + bonusImponible + gratificacion;
    const totalHaberes = totalImponible + colacion + movilizacion + bonusNoImpon;
    const afpEmployee = Math.round(totalImponible * afpRate);
    const healthEmployee = Math.round(totalImponible * healthRate);
    const cesantiaEmpRate = contractType === 'INDEFINIDO' ? 0.006 : 0;
    const cesantiaEmp = Math.round(totalImponible * cesantiaEmpRate);
    const baseIUE = totalImponible - afpEmployee - healthEmployee - cesantiaEmp;
    const iue = calculateIUE(baseIUE, utm);
    const totalDiscounts = afpEmployee + healthEmployee + cesantiaEmp + iue + otherDiscounts;
    const netSalary = totalHaberes - totalDiscounts;
    const SIS_RATE = 0.0149;
    const afpEmployer = Math.round(totalImponible * SIS_RATE);
    const mutual = Math.round(totalImponible * mutualRate);
    const cesantiaErRate = contractType === 'INDEFINIDO' ? 0.024 : 0.03;
    const cesantiaEr = Math.round(totalImponible * cesantiaErRate);
    const totalEmployer = afpEmployer + mutual + cesantiaEr;
    const totalCost = totalHaberes + totalEmployer;
    return {
        baseSalary,
        overtimePay,
        bonusImponible,
        gratificacion,
        totalImponible,
        colacion,
        movilizacion,
        bonusNoImpon,
        totalHaberes,
        afpEmployee,
        healthEmployee,
        cesantiaEmp,
        baseIUE,
        iue,
        otherDiscounts,
        totalDiscounts,
        netSalary,
        afpEmployer,
        mutual,
        cesantiaEr,
        totalEmployer,
        totalCost,
    };
}
//# sourceMappingURL=payroll-calculator.js.map