import { PurchaseInvoiceCommand } from '../../application/commands/purchase-invoice.command';
import { GetPurchaseInvoicesQuery } from '../../application/queries/get-purchase-invoices.query';
import { CreatePurchaseInvoiceDto, PostInvoiceDto, RegisterPaymentDto } from '../../application/dtos/purchase.dto';
declare class CancelInvoiceDto {
    companyId: string;
    reason: string;
}
export declare class PurchaseInvoicesController {
    private readonly command;
    private readonly query;
    constructor(command: PurchaseInvoiceCommand, query: GetPurchaseInvoicesQuery);
    findAll(companyId: string, supplierId?: string, status?: string, documentType?: string, dateFrom?: string, dateTo?: string, projectId?: string, search?: string, page?: string, limit?: string): Promise<{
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
    supplierBalance(supplierId: string, companyId: string): Promise<{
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
    findOne(id: string, companyId: string): Promise<{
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
    create(dto: CreatePurchaseInvoiceDto, req: any): Promise<{
        supplier: {
            name: string;
            rut: string;
        };
        lines: ({
            account: {
                name: string;
                code: string;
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
    post(id: string, dto: PostInvoiceDto, req: any): Promise<{
        invoiceId: string;
        journalEntryId: string;
        correlative: number;
    }>;
    pay(id: string, dto: RegisterPaymentDto, req: any): Promise<{
        invoiceId: string;
        journalEntryId: string;
        correlative: number;
    }>;
    cancel(id: string, dto: CancelInvoiceDto, req: any): Promise<{
        cancelled: boolean;
    }>;
}
export {};
