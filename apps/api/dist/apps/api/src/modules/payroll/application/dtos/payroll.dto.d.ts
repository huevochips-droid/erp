export declare class CreateEmployeeDto {
    companyId: string;
    branchId?: string;
    costCenterId?: string;
    projectId?: string;
    rut: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    contractType: string;
    startDate: string;
    endDate?: string;
    position: string;
    department?: string;
    baseSalary: number;
    colacion?: number;
    movilizacion?: number;
    afpCode?: string;
    afpRate?: number;
    healthSystem?: string;
    healthRate?: number;
    mutualRate?: number;
}
export declare class CreatePayrollRunDto {
    companyId: string;
    year: number;
    month: number;
    uf: number;
    utm: number;
    imm: number;
}
export declare class PayrollEntryOverrideDto {
    employeeId: string;
    overtimePay?: number;
    bonusImponible?: number;
    bonusNoImpon?: number;
    otherDiscounts?: number;
    includeGratificacion?: boolean;
    projectId?: string;
    costCenterId?: string;
    notes?: string;
}
export declare class ProcessPayrollRunDto {
    companyId: string;
    overrides?: PayrollEntryOverrideDto[];
}
export declare class PostPayrollRunDto {
    companyId: string;
    accountingDate: string;
}
