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
var ClosePeriodCommand_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClosePeriodCommand = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
let ClosePeriodCommand = ClosePeriodCommand_1 = class ClosePeriodCommand {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(ClosePeriodCommand_1.name);
    }
    async execute(periodId, companyId, userId) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const period = await tx.accountingPeriod.findFirst({
                where: { id: periodId, companyId },
            });
            if (!period)
                throw new common_1.NotFoundException('Período no encontrado');
            if (period.status !== 'OPEN') {
                throw new common_1.BadRequestException(`El período "${period.name}" no está abierto (estado: ${period.status})`);
            }
            const draftCount = await tx.journalEntry.count({
                where: { companyId, periodId, status: 'DRAFT' },
            });
            await tx.accountingPeriod.update({
                where: { id: periodId },
                data: { status: 'CLOSED', closedAt: new Date(), closedBy: userId },
            });
            this.logger.log(`Período "${period.name}" cerrado por ${userId} — ${draftCount} borradores sin postear`);
            return { closed: true, draftCount };
        }, schemaName);
    }
    async reopen(periodId, companyId, userId, reason) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        await this.prisma.runInTenantSchema(async (tx) => {
            const period = await tx.accountingPeriod.findFirst({
                where: { id: periodId, companyId },
            });
            if (!period)
                throw new common_1.NotFoundException('Período no encontrado');
            if (period.status === 'LOCKED') {
                throw new common_1.BadRequestException('Un período BLOQUEADO no puede reabrirse desde la UI');
            }
            if (period.status !== 'CLOSED') {
                throw new common_1.BadRequestException(`Solo se pueden reabrir períodos CERRADOS (estado actual: ${period.status})`);
            }
            await tx.accountingPeriod.update({
                where: { id: periodId },
                data: {
                    status: 'OPEN',
                    closedAt: null,
                    closedBy: null,
                    openedAt: new Date(),
                    openedBy: userId,
                },
            });
            this.logger.warn(`Período "${period.name}" REABIERTO por ${userId} — Motivo: ${reason}`);
        }, schemaName);
    }
};
exports.ClosePeriodCommand = ClosePeriodCommand;
exports.ClosePeriodCommand = ClosePeriodCommand = ClosePeriodCommand_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ClosePeriodCommand);
//# sourceMappingURL=close-period.command.js.map