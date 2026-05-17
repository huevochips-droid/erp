-- CreateTable
CREATE TABLE "tenant_template"."document_classes" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "module" TEXT NOT NULL,
    "prefix" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_classes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenant_template"."number_ranges" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "documentClassId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "rangeFrom" INTEGER NOT NULL DEFAULT 1,
    "rangeTo" INTEGER NOT NULL DEFAULT 999999,
    "currentValue" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "number_ranges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenant_template"."movement_type_configs" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "valuationType" TEXT NOT NULL DEFAULT 'WAVC',
    "autoPost" BOOLEAN NOT NULL DEFAULT true,
    "reverseOf" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "movement_type_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenant_template"."account_determination_rules" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "module" TEXT NOT NULL,
    "transactionType" TEXT NOT NULL,
    "accountCode" TEXT NOT NULL,
    "description" TEXT,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_determination_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenant_template"."materials" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "materialType" TEXT NOT NULL DEFAULT 'ROH',
    "unitOfMeasure" TEXT NOT NULL DEFAULT 'UN',
    "purchaseUom" TEXT,
    "grossWeight" DECIMAL(12,3),
    "netWeight" DECIMAL(12,3),
    "weightUnit" TEXT,
    "storageClass" TEXT,
    "minStock" DECIMAL(12,3),
    "maxStock" DECIMAL(12,3),
    "reorderPoint" DECIMAL(12,3),
    "standardCost" DECIMAL(18,2),
    "lastCost" DECIMAL(18,2),
    "avgCost" DECIMAL(18,2),
    "accountCode" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "materials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenant_template"."service_masters" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "serviceType" TEXT NOT NULL DEFAULT 'GENERAL',
    "unitOfMeasure" TEXT NOT NULL DEFAULT 'UN',
    "standardPrice" DECIMAL(18,2),
    "currency" TEXT NOT NULL DEFAULT 'CLP',
    "taxCode" TEXT,
    "accountCode" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "service_masters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenant_template"."warehouses" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "branchId" TEXT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "warehouseType" TEXT NOT NULL DEFAULT 'GENERAL',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "warehouses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenant_template"."logistic_centers" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "region" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "logistic_centers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "document_classes_companyId_code_key" ON "tenant_template"."document_classes"("companyId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "number_ranges_companyId_documentClassId_year_key" ON "tenant_template"."number_ranges"("companyId", "documentClassId", "year");

-- CreateIndex
CREATE UNIQUE INDEX "movement_type_configs_companyId_code_key" ON "tenant_template"."movement_type_configs"("companyId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "account_determination_rules_companyId_module_transactionTyp_key" ON "tenant_template"."account_determination_rules"("companyId", "module", "transactionType");

-- CreateIndex
CREATE UNIQUE INDEX "materials_companyId_code_key" ON "tenant_template"."materials"("companyId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "service_masters_companyId_code_key" ON "tenant_template"."service_masters"("companyId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "warehouses_companyId_code_key" ON "tenant_template"."warehouses"("companyId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "logistic_centers_companyId_code_key" ON "tenant_template"."logistic_centers"("companyId", "code");

-- AddForeignKey
ALTER TABLE "tenant_template"."document_classes" ADD CONSTRAINT "document_classes_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "tenant_template"."companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_template"."number_ranges" ADD CONSTRAINT "number_ranges_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "tenant_template"."companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_template"."number_ranges" ADD CONSTRAINT "number_ranges_documentClassId_fkey" FOREIGN KEY ("documentClassId") REFERENCES "tenant_template"."document_classes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_template"."movement_type_configs" ADD CONSTRAINT "movement_type_configs_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "tenant_template"."companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_template"."account_determination_rules" ADD CONSTRAINT "account_determination_rules_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "tenant_template"."companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_template"."materials" ADD CONSTRAINT "materials_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "tenant_template"."companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_template"."service_masters" ADD CONSTRAINT "service_masters_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "tenant_template"."companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_template"."warehouses" ADD CONSTRAINT "warehouses_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "tenant_template"."companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_template"."logistic_centers" ADD CONSTRAINT "logistic_centers_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "tenant_template"."companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
