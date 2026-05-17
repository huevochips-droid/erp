import { PrismaService } from '../../../../shared/database/prisma.service';
export interface PurchaseInvoicesFilter {
    companyId: string;
    supplierId?: string;
    status?: string;
    documentType?: string;
    dateFrom?: string;
    dateTo?: string;
    projectId?: string;
    search?: string;
    page?: number;
    limit?: number;
}
export declare class GetPurchaseInvoicesQuery {
    private readonly prisma;
    constructor(prisma: PrismaService);
    execute(filter: PurchaseInvoicesFilter): Promise<{
        data: {
            netAmount: number;
            taxAmount: number;
            totalAmount: number;
            supplier: {
                id: string;
                name: string;
                rut: string;
            };
            id: string;
            status: string;
            description: string | null;
            postedAt: Date | null;
            projectId: string | null;
            journalEntryId: string | null;
            documentType: string;
            folio: string;
            invoiceDate: Date;
            dueDate: Date | null;
            paidAt: Date | null;
        }[];
        total: number;
        page: number;
        limit: number;
        totals: {
            netAmount: number;
            taxAmount: number;
            totalAmount: number;
        };
    }>;
    findOne(invoiceId: string, companyId: string): Promise<{
        supplier: {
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
        };
        lines: ({
            account: {
                name: string;
                code: string;
                accountType: string;
            };
        } & {
            id: string;
            companyId: string;
            description: string;
            projectId: string | null;
            lineNumber: number;
            accountId: string;
            quantity: import("@prisma/client/runtime/library").Decimal;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            taxable: boolean;
            netAmount: import("@prisma/client/runtime/library").Decimal;
            invoiceId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        companyId: string;
        branchId: string | null;
        description: string | null;
        notes: string | null;
        createdBy: string | null;
        createdByName: string | null;
        postedAt: Date | null;
        postedBy: string | null;
        costCenterId: string | null;
        projectId: string | null;
        journalEntryId: string | null;
        supplierId: string;
        documentType: string;
        folio: string;
        invoiceDate: Date;
        dueDate: Date | null;
        receptionDate: Date | null;
        paymentReference: string | null;
        netAmount: import("@prisma/client/runtime/library").Decimal;
        taxAmount: import("@prisma/client/runtime/library").Decimal;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        taxRate: import("@prisma/client/runtime/library").Decimal;
        exemptAmount: import("@prisma/client/runtime/library").Decimal;
        paidAt: Date | null;
        paidBy: string | null;
    }>;
    getSupplierBalance(companyId: string, supplierId: string): Promise<{
        supplier: {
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
        };
        totalDebt: number;
        invoiceCount: number;
        pendingInvoices: {
            totalAmount: number;
            id: string;
            status: string;
            documentType: string;
            folio: string;
            invoiceDate: Date;
            dueDate: Date | null;
        }[];
    }>;
}
