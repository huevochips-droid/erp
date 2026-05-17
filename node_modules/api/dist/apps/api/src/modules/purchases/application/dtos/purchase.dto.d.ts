export declare class CreateSupplierDto {
    companyId: string;
    rut: string;
    name: string;
    tradeName?: string;
    address?: string;
    city?: string;
    phone?: string;
    email?: string;
    contactName?: string;
    paymentTerms?: number;
    notes?: string;
}
export declare class UpdateSupplierDto {
    name?: string;
    tradeName?: string;
    address?: string;
    city?: string;
    phone?: string;
    email?: string;
    contactName?: string;
    paymentTerms?: number;
    isActive?: boolean;
}
export declare class InvoiceLineDto {
    accountCode: string;
    description: string;
    quantity?: number;
    unitPrice: number;
    projectId?: string;
    taxable?: boolean;
}
export declare class CreatePurchaseInvoiceDto {
    companyId: string;
    branchId?: string;
    supplierId: string;
    projectId?: string;
    costCenterId?: string;
    documentType: string;
    folio: string;
    invoiceDate: string;
    dueDate?: string;
    receptionDate?: string;
    description?: string;
    notes?: string;
    lines: InvoiceLineDto[];
}
export declare class PostInvoiceDto {
    companyId: string;
}
export declare class RegisterPaymentDto {
    companyId: string;
    paymentDate: string;
    paymentReference?: string;
}
