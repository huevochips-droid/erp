import { PrismaService } from '../../../../shared/database/prisma.service';
declare class CreateAccountDto {
    code: string;
    name: string;
    parentId?: string;
    accountType: string;
    isGroup?: boolean;
    description?: string;
    allowsCostCenter?: boolean;
    allowsProject?: boolean;
}
declare class UpdateAccountDto {
    name?: string;
    isActive?: boolean;
    description?: string;
    allowsCostCenter?: boolean;
    allowsProject?: boolean;
}
export declare class AccountsController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(companyId: string, type?: string, isActive?: string, search?: string): Promise<{
        allowsProject: boolean;
        allowsCostCenter: boolean;
        id: string;
        isActive: boolean;
        name: string;
        description: string | null;
        code: string;
        parentId: string | null;
        accountType: string;
        isGroup: boolean;
        level: number;
    }[]>;
    findOne(id: string, companyId: string): Promise<{
        allowsProject: boolean;
        allowsCostCenter: boolean;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        companyId: string;
        description: string | null;
        code: string;
        parentId: string | null;
        accountType: string;
        isGroup: boolean;
        fullPath: string | null;
        nature: string | null;
        level: number;
        taxCode: string | null;
        ifrsClass: string | null;
        notes: string | null;
        sortOrder: number | null;
    }>;
    create(dto: CreateAccountDto, companyId: string, req: any): Promise<{
        allowsProject: boolean;
        allowsCostCenter: boolean;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        companyId: string;
        description: string | null;
        code: string;
        parentId: string | null;
        accountType: string;
        isGroup: boolean;
        fullPath: string | null;
        nature: string | null;
        level: number;
        taxCode: string | null;
        ifrsClass: string | null;
        notes: string | null;
        sortOrder: number | null;
    }>;
    update(id: string, companyId: string, dto: UpdateAccountDto): Promise<{
        allowsProject: boolean;
        allowsCostCenter: boolean;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        companyId: string;
        description: string | null;
        code: string;
        parentId: string | null;
        accountType: string;
        isGroup: boolean;
        fullPath: string | null;
        nature: string | null;
        level: number;
        taxCode: string | null;
        ifrsClass: string | null;
        notes: string | null;
        sortOrder: number | null;
    }>;
    deactivate(id: string, companyId: string): Promise<void>;
}
export {};
