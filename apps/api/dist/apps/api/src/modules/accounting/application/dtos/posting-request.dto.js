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
exports.PostJournalEntryDto = exports.PostingLineDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
class PostingLineDto {
}
exports.PostingLineDto = PostingLineDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '5.1.02.001', description: 'Código de cuenta contable' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PostingLineDto.prototype, "accountCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 100000, description: 'Monto al Debe (0 si va al Haber)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], PostingLineDto.prototype, "debit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], PostingLineDto.prototype, "credit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PostingLineDto.prototype, "costCenterId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PostingLineDto.prototype, "projectId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Compra materiales OBR-001' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PostingLineDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '76.123.456-7 — Factura 001234' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PostingLineDto.prototype, "externalReference", void 0);
class PostJournalEntryDto {
}
exports.PostJournalEntryDto = PostJournalEntryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'uuid-de-la-empresa' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PostJournalEntryDto.prototype, "companyId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PostJournalEntryDto.prototype, "branchId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2024-05-16' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], PostJournalEntryDto.prototype, "accountingDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '2024-05-15' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], PostJournalEntryDto.prototype, "documentDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Compra materiales construcción — Factura 001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PostJournalEntryDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [PostingLineDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_validator_1.ArrayMinSize)(2),
    (0, class_transformer_1.Type)(() => PostingLineDto),
    __metadata("design:type", Array)
], PostJournalEntryDto.prototype, "lines", void 0);
//# sourceMappingURL=posting-request.dto.js.map