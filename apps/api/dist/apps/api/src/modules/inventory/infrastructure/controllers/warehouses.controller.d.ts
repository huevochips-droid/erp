import { PrismaService } from '../../../../shared/database/prisma.service';
import { CreateWarehouseDto, CreateLogisticCenterDto } from '../../application/dtos/inventory.dto';
export declare class WarehousesController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    list(companyId: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        name: string;
        address: string | null;
        companyId: string;
        branchId: string | null;
        code: string;
        warehouseType: string;
    }[]>;
    create(companyId: string, dto: CreateWarehouseDto): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        name: string;
        address: string | null;
        companyId: string;
        branchId: string | null;
        code: string;
        warehouseType: string;
    }>;
    update(id: string, dto: Partial<CreateWarehouseDto> & {
        isActive?: boolean;
    }): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        name: string;
        address: string | null;
        companyId: string;
        branchId: string | null;
        code: string;
        warehouseType: string;
    }>;
}
export declare class LogisticCentersController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    list(companyId: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        name: string;
        address: string | null;
        region: string | null;
        companyId: string;
        code: string;
    }[]>;
    create(companyId: string, dto: CreateLogisticCenterDto): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        name: string;
        address: string | null;
        region: string | null;
        companyId: string;
        code: string;
    }>;
    update(id: string, dto: Partial<CreateLogisticCenterDto> & {
        isActive?: boolean;
    }): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        name: string;
        address: string | null;
        region: string | null;
        companyId: string;
        code: string;
    }>;
}
