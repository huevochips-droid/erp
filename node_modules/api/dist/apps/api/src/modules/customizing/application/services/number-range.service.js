"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NumberRangeService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
let NumberRangeService = class NumberRangeService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async next(companyId, documentClassCode, year) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const docClass = await tx.documentClass.findFirst({
                where: { companyId, code: documentClassCode, isActive: true },
            });
            if (!docClass) {
                throw new common_1.NotFoundException(`Clase de documento "${documentClassCode}" no encontrada`);
            }
            const range = await tx.numberRange.findFirst({
                where: { companyId, documentClassId: docClass.id, year, isActive: true },
            });
            if (!range) {
                throw new common_1.BadRequestException(`No hay rango de numeración para ${documentClassCode} año ${year}`);
            }
            const next = range.currentValue + 1;
            if (next > range.rangeTo) {
                throw new common_1.BadRequestException(`Rango de numeración agotado para ${documentClassCode} ${year} (máx: ${range.rangeTo})`);
            }
            await tx.numberRange.update({
                where: { id: range.id },
                data: { currentValue: next },
            });
            return next;
        }, schemaName);
    }
    async listByCompany(companyId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            return tx.numberRange.findMany({
                where: { companyId },
                include: { documentClass: { select: { code: true, name: true, module: true } } },
                orderBy: [{ documentClass: { code: 'asc' } }, { year: 'desc' }],
            });
        }, schemaName);
    }
};
exports.NumberRangeService = NumberRangeService;
exports.NumberRangeService = NumberRangeService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NumberRangeService);
//# sourceMappingURL=number-range.service.js.map