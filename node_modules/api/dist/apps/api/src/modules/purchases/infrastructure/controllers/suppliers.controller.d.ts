import { PrismaService } from '../../../../shared/database/prisma.service';
import { CreateSupplierDto, UpdateSupplierDto } from '../../application/dtos/purchase.dto';
export declare class SuppliersController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(companyId: string, search?: string, isActive?: string): Promise<{
        id: string;
        email: string | null;
        isActive: boolean;
        name: string;
        rut: string;
        tradeName: string | null;
        city: string | null;
        phone: string | null;
        _count: {
            purchaseInvoices: number;
        };
        paymentTerms: number;
    }[]>;
    findOne(id: string, companyId: string): Promise<{
        id: string;
        email: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        rut: string;
        tradeName: string | null;
        address: string | null;
        city: string | null;
        phone: string | null;
        companyId: string;
        notes: string | null;
        contactName: string | null;
        paymentTerms: number;
    }>;
    create(dto: CreateSupplierDto): Promise<{
        id: string;
        email: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        rut: string;
        tradeName: string | null;
        address: string | null;
        city: string | null;
        phone: string | null;
        companyId: string;
        notes: string | null;
        contactName: string | null;
        paymentTerms: number;
    }>;
    update(id: string, companyId: string, dto: UpdateSupplierDto): Promise<{
        id: string;
        email: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        rut: string;
        tradeName: string | null;
        address: string | null;
        city: string | null;
        phone: string | null;
        companyId: string;
        notes: string | null;
        contactName: string | null;
        paymentTerms: number;
    }>;
}
