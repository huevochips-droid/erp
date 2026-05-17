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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JournalEntriesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const swagger_2 = require("@nestjs/swagger");
const jwt_guard_1 = require("../../../../shared/auth/guards/jwt.guard");
const accounting_posting_service_1 = require("../../application/services/accounting-posting.service");
const get_journal_entries_query_1 = require("../../application/queries/get-journal-entries.query");
const posting_request_dto_1 = require("../../application/dtos/posting-request.dto");
class ReverseEntryDto {
}
__decorate([
    (0, swagger_2.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ReverseEntryDto.prototype, "companyId", void 0);
__decorate([
    (0, swagger_2.ApiProperty)({ example: 'Error de imputación: cuenta incorrecta' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(10),
    __metadata("design:type", String)
], ReverseEntryDto.prototype, "reason", void 0);
let JournalEntriesController = class JournalEntriesController {
    constructor(postingService, journalEntriesQuery) {
        this.postingService = postingService;
        this.journalEntriesQuery = journalEntriesQuery;
    }
    async findAll(companyId, periodId, dateFrom, dateTo, status, originModule, search, page, limit) {
        if (!companyId)
            throw new common_1.BadRequestException('companyId es requerido');
        return this.journalEntriesQuery.execute({
            companyId,
            periodId,
            dateFrom,
            dateTo,
            status,
            originModule,
            search,
            page: page ? parseInt(page, 10) : 1,
            limit: limit ? parseInt(limit, 10) : 50,
        });
    }
    async create(dto, req) {
        return this.postingService.post({
            companyId: dto.companyId,
            branchId: dto.branchId,
            accountingDate: dto.accountingDate,
            documentDate: dto.documentDate,
            description: dto.description,
            entryType: 'MANUAL',
            lines: dto.lines,
        }, req.user.sub, req.user.fullName, req.ip);
    }
    async reverse(id, dto, req) {
        return this.postingService.reverse(id, dto.companyId, dto.reason, req.user.sub, req.user.fullName, req.ip);
    }
};
exports.JournalEntriesController = JournalEntriesController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Libro Diario — listado paginado con filtros' }),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Query)('periodId')),
    __param(2, (0, common_1.Query)('dateFrom')),
    __param(3, (0, common_1.Query)('dateTo')),
    __param(4, (0, common_1.Query)('status')),
    __param(5, (0, common_1.Query)('originModule')),
    __param(6, (0, common_1.Query)('search')),
    __param(7, (0, common_1.Query)('page')),
    __param(8, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], JournalEntriesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Crear asiento contable manual' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [posting_request_dto_1.PostJournalEntryDto, Object]),
    __metadata("design:returntype", Promise)
], JournalEntriesController.prototype, "create", null);
__decorate([
    (0, common_1.Post)(':id/reverse'),
    (0, swagger_1.ApiOperation)({ summary: 'Reversar asiento contable' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ReverseEntryDto, Object]),
    __metadata("design:returntype", Promise)
], JournalEntriesController.prototype, "reverse", null);
exports.JournalEntriesController = JournalEntriesController = __decorate([
    (0, swagger_1.ApiTags)('Contabilidad — Libro Diario'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Controller)('accounting/journal-entries'),
    __metadata("design:paramtypes", [accounting_posting_service_1.AccountingPostingService,
        get_journal_entries_query_1.GetJournalEntriesQuery])
], JournalEntriesController);
//# sourceMappingURL=journal-entries.controller.js.map