export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';
export type ProjectType = 'OBRA_NUEVA' | 'REMODELACION' | 'MANTENCION' | 'CONSULTORIA' | 'OTRO';
export type ContractType = 'SUMA_ALZADA' | 'PRECIO_UNITARIO' | 'ADMINISTRACION_DELEGADA' | 'MIXTO';
export declare class BudgetLineDto {
    accountCode: string;
    description: string;
    quantity?: number;
    unitCost: number;
    phase?: string;
    sortOrder?: number;
}
export declare class CreateProjectDto {
    companyId: string;
    code: string;
    name: string;
    projectType: ProjectType;
    contractType: ContractType;
    clientName?: string;
    clientRut?: string;
    contractAmount?: number;
    startDate?: string;
    estimatedEndDate?: string;
    worksiteAddress?: string;
    costCenterId?: string;
    notes?: string;
    budgetLines?: BudgetLineDto[];
}
export declare class UpdateProjectDto {
    name?: string;
    contractAmount?: number;
    completionPercent?: number;
    estimatedEndDate?: string;
    worksiteAddress?: string;
    notes?: string;
    status?: ProjectStatus;
}
