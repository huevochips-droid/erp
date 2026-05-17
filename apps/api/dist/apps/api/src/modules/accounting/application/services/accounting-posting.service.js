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
var AccountingPostingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountingPostingService = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const prisma_service_1 = require("../../../../shared/database/prisma.service");
const tenant_context_1 = require("../../../../shared/tenant/tenant.context");
const journal_entry_posted_event_1 = require("../../domain/events/journal-entry-posted.event");
let AccountingPostingService = AccountingPostingService_1 = class AccountingPostingService {
    constructor(prisma, events) {
        this.prisma = prisma;
        this.events = events;
        this.logger = new common_1.Logger(AccountingPostingService_1.name);
    }
    async post(request, userId, userName, ip) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        const accountingDate = request.accountingDate instanceof Date
            ? request.accountingDate
            : new Date(request.accountingDate);
        return this.prisma.runInTenantSchema(async (tx) => {
            const period = await tx.accountingPeriod.findFirst({
                where: {
                    companyId: request.companyId,
                    startDate: { lte: accountingDate },
                    endDate: { gte: accountingDate },
                },
            });
            if (!period) {
                throw new common_1.BadRequestException(`No existe período contable para la fecha ${accountingDate.toLocaleDateString('es-CL')}. Verifica que el período esté creado.`);
            }
            if (period.status !== 'OPEN') {
                throw new common_1.BadRequestException(`El período "${period.name}" está ${period.status}. Solo se puede contabilizar en períodos ABIERTOS.`);
            }
            const codes = [...new Set(request.lines.map((l) => l.accountCode))];
            const accounts = await tx.account.findMany({
                where: { companyId: request.companyId, code: { in: codes } },
            });
            const accountMap = new Map(accounts.map((a) => [a.code, a]));
            for (const line of request.lines) {
                const account = accountMap.get(line.accountCode);
                if (!account) {
                    throw new common_1.NotFoundException(`Cuenta no encontrada: ${line.accountCode}`);
                }
                if (!account.isActive) {
                    throw new common_1.BadRequestException(`Cuenta inactiva: ${line.accountCode} — ${account.name}`);
                }
                if (account.isGroup) {
                    throw new common_1.BadRequestException(`"${line.accountCode} — ${account.name}" es una cuenta agrupadora. Solo se puede imputar a cuentas de detalle.`);
                }
            }
            const totalDebit = request.lines.reduce((s, l) => s + (l.debit ?? 0), 0);
            const totalCredit = request.lines.reduce((s, l) => s + (l.credit ?? 0), 0);
            if (Math.abs(totalDebit - totalCredit) > 0.01) {
                throw new common_1.BadRequestException(`Asiento DESCUADRADO — Debe: $${totalDebit.toLocaleString('es-CL')} / Haber: $${totalCredit.toLocaleString('es-CL')} — Diferencia: $${Math.abs(totalDebit - totalCredit).toLocaleString('es-CL')}`);
            }
            if (totalDebit === 0) {
                throw new common_1.BadRequestException('El asiento no puede tener saldo cero');
            }
            const agg = await tx.journalEntry.aggregate({
                where: { companyId: request.companyId },
                _max: { correlative: true },
            });
            const correlative = (agg._max.correlative ?? 0) + 1;
            const entry = await tx.journalEntry.create({
                data: {
                    companyId: request.companyId,
                    branchId: request.branchId ?? null,
                    periodId: period.id,
                    correlative,
                    entryType: request.entryType ?? 'AUTOMATIC',
                    accountingDate,
                    documentDate: request.documentDate
                        ? new Date(request.documentDate)
                        : null,
                    description: request.description,
                    status: 'POSTED',
                    originModule: request.originModule ?? null,
                    originDocumentId: request.originDocumentId ?? null,
                    originDocumentType: request.originDocumentType ?? null,
                    createdBy: userId,
                    createdByName: userName,
                    createdByIp: ip ?? null,
                    postedAt: new Date(),
                    postedBy: userId,
                    lines: {
                        create: request.lines.map((line, idx) => ({
                            companyId: request.companyId,
                            periodId: period.id,
                            lineNumber: idx + 1,
                            accountId: accountMap.get(line.accountCode).id,
                            debit: line.debit ?? 0,
                            credit: line.credit ?? 0,
                            costCenterId: line.costCenterId ?? null,
                            projectId: line.projectId ?? null,
                            description: line.description ?? null,
                            externalReference: line.externalReference ?? null,
                        })),
                    },
                },
                include: {
                    lines: {
                        include: { account: { select: { code: true, name: true } } },
                    },
                },
            });
            this.logger.log(`Asiento #${correlative} posteado — ${request.companyId} — $${totalDebit.toLocaleString('es-CL')} — módulo: ${request.originModule ?? 'MANUAL'}`);
            this.events.emit('accounting.journal-entry.posted', new journal_entry_posted_event_1.JournalEntryPostedEvent(entry.id, request.companyId, correlative, request.originModule ?? null, request.originDocumentId ?? null, totalDebit, schemaName));
            return entry;
        }, schemaName);
    }
    async reverse(entryId, companyId, reason, userId, userName, ip) {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        return this.prisma.runInTenantSchema(async (tx) => {
            const original = await tx.journalEntry.findFirst({
                where: { id: entryId, companyId },
                include: { lines: true },
            });
            if (!original)
                throw new common_1.NotFoundException('Asiento no encontrado');
            if (original.status !== 'POSTED') {
                throw new common_1.BadRequestException('Solo se pueden reversar asientos en estado POSTED');
            }
            if (original.reversedByEntryId) {
                throw new common_1.BadRequestException('Este asiento ya fue reversado');
            }
            const today = new Date();
            const reversalPeriod = await tx.accountingPeriod.findFirst({
                where: {
                    companyId,
                    startDate: { lte: today },
                    endDate: { gte: today },
                    status: 'OPEN',
                },
            });
            if (!reversalPeriod) {
                throw new common_1.BadRequestException('No hay período abierto para registrar la reversión');
            }
            const agg = await tx.journalEntry.aggregate({
                where: { companyId },
                _max: { correlative: true },
            });
            const correlative = (agg._max.correlative ?? 0) + 1;
            const reversal = await tx.journalEntry.create({
                data: {
                    companyId,
                    branchId: original.branchId,
                    periodId: reversalPeriod.id,
                    correlative,
                    entryType: 'REVERSAL',
                    accountingDate: today,
                    description: `REVERSIÓN #${original.correlative}: ${reason}`,
                    status: 'POSTED',
                    reversalOfEntryId: original.id,
                    originModule: original.originModule,
                    originDocumentId: original.originDocumentId,
                    originDocumentType: original.originDocumentType,
                    createdBy: userId,
                    createdByName: userName,
                    createdByIp: ip ?? null,
                    postedAt: new Date(),
                    postedBy: userId,
                    lines: {
                        create: original.lines.map((line) => ({
                            companyId,
                            periodId: reversalPeriod.id,
                            lineNumber: line.lineNumber,
                            accountId: line.accountId,
                            debit: Number(line.credit),
                            credit: Number(line.debit),
                            costCenterId: line.costCenterId,
                            projectId: line.projectId,
                            description: `Reversión: ${line.description ?? ''}`,
                            externalReference: line.externalReference,
                        })),
                    },
                },
                include: { lines: true },
            });
            await tx.journalEntry.update({
                where: { id: original.id },
                data: { reversedByEntryId: reversal.id, status: 'REVERSED' },
            });
            this.logger.log(`Asiento #${original.correlative} reversado → nuevo #${correlative} — ${reason}`);
            return reversal;
        }, schemaName);
    }
};
exports.AccountingPostingService = AccountingPostingService;
exports.AccountingPostingService = AccountingPostingService = AccountingPostingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        event_emitter_1.EventEmitter2])
], AccountingPostingService);
//# sourceMappingURL=accounting-posting.service.js.map