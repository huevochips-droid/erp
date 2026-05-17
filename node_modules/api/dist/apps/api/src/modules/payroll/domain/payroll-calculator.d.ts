export interface PayrollInput {
    employeeId: string;
    contractType: 'INDEFINIDO' | 'PLAZO_FIJO' | 'OBRA_FAENA';
    baseSalary: number;
    overtimePay?: number;
    bonusImponible?: number;
    includeGratificacion?: boolean;
    imm: number;
    colacion?: number;
    movilizacion?: number;
    bonusNoImpon?: number;
    afpRate: number;
    healthRate: number;
    mutualRate: number;
    otherDiscounts?: number;
    utm: number;
}
export interface PayrollResult {
    baseSalary: number;
    overtimePay: number;
    bonusImponible: number;
    gratificacion: number;
    totalImponible: number;
    colacion: number;
    movilizacion: number;
    bonusNoImpon: number;
    totalHaberes: number;
    afpEmployee: number;
    healthEmployee: number;
    cesantiaEmp: number;
    baseIUE: number;
    iue: number;
    otherDiscounts: number;
    totalDiscounts: number;
    netSalary: number;
    afpEmployer: number;
    mutual: number;
    cesantiaEr: number;
    totalEmployer: number;
    totalCost: number;
}
export declare function calculatePayroll(input: PayrollInput): PayrollResult;
