export declare class CreateMaterialDto {
    code: string;
    name: string;
    description?: string;
    materialType?: string;
    unitOfMeasure?: string;
    purchaseUom?: string;
    storageClass?: string;
    minStock?: number;
    maxStock?: number;
    reorderPoint?: number;
    standardCost?: number;
    accountCode?: string;
}
export declare class UpdateMaterialDto {
    name?: string;
    description?: string;
    materialType?: string;
    unitOfMeasure?: string;
    storageClass?: string;
    minStock?: number;
    maxStock?: number;
    reorderPoint?: number;
    standardCost?: number;
    accountCode?: string;
    isActive?: boolean;
}
export declare class CreateServiceMasterDto {
    code: string;
    name: string;
    description?: string;
    serviceType?: string;
    unitOfMeasure?: string;
    standardPrice?: number;
    taxCode?: string;
    accountCode?: string;
}
export declare class CreateWarehouseDto {
    code: string;
    name: string;
    address?: string;
    warehouseType?: string;
    branchId?: string;
}
export declare class CreateLogisticCenterDto {
    code: string;
    name: string;
    address?: string;
    region?: string;
}
