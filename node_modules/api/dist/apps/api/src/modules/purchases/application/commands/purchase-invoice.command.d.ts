import { PrismaService } from '../../../../shared/database/prisma.service';
import { AccountingPostingService } from '../../../accounting/application/services/accounting-posting.service';
import { AccountDeterminationService } from '../../../customizing/application/services/account-determination.service';
import { CreatePurchaseInvoiceDto } from '../dtos/purchase.dto';
export declare class PurchaseInvoiceCommand {
    private readonly prisma;
    private readonly posting;
    private readonly accountDetermination;
    private readonly logger;
    constructor(prisma: PrismaService, posting: AccountingPostingService, accountDetermination: AccountDeterminationService);
    create(dto: CreatePurchaseInvoiceDto, userId: string, userName: string): Promise<{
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
    post(invoiceId: string, companyId: string, userId: string, userName: string, ip?: string): Promise<{
        invoiceId: string;
        journalEntryId: string;
        correlative: number;
    }>;
    registerPayment(invoiceId: string, companyId: string, paymentDate: string, paymentReference: string | undefined, userId: string, userName: string, ip?: string): Promise<{
        invoiceId: string;
        journalEntryId: string;
        correlative: number;
    }>;
    cancel(invoiceId: string, companyId: string, reason: string, userId: string, userName: string, ip?: string): Promise<{
        cancelled: boolean;
    }>;
}
