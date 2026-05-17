import { PrismaService } from '../../../../shared/database/prisma.service';
export type AccountKey = 'IVA_CREDITO_FISCAL' | 'PROVEEDORES' | 'BANCO_DEFAULT' | 'SUELDOS_OBRA' | 'HORAS_EXTRA_OBRA' | 'COTIZ_OBRA' | 'GRAT_OBRA' | 'SUELDOS_ADM' | 'COTIZ_ADM' | 'GRAT_ADM' | 'REMUN_POR_PAGAR' | 'AFP_POR_PAGAR' | 'SALUD_POR_PAGAR' | 'MUTUAL_POR_PAGAR' | 'GRAT_POR_PAGAR' | 'IUE_POR_PAGAR' | 'INVENTARIO' | 'COSTO_VENTAS' | 'VARIACION_INVENTARIO';
export declare class AccountDeterminationService {
    private readonly prisma;
    private readonly logger;
    private static readonly FALLBACK;
    constructor(prisma: PrismaService);
    resolve(companyId: string, module: string, transactionType: AccountKey): Promise<string>;
    resolveMany(companyId: string, module: string, keys: AccountKey[]): Promise<Record<AccountKey, string>>;
    listRules(companyId: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        description: string | null;
        accountCode: string;
        module: string;
        transactionType: string;
        priority: number;
    }[]>;
    upsertRule(companyId: string, module: string, transactionType: string, accountCode: string, description?: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        description: string | null;
        accountCode: string;
        module: string;
        transactionType: string;
        priority: number;
    }>;
    bulkSeed(companyId: string, rules: Array<{
        module: string;
        transactionType: string;
        accountCode: string;
        description?: string;
    }>): Promise<{
        seeded: number;
    }>;
}
