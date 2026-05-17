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
exports.PurchaseInvoicesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const swagger_2 = require("@nestjs/swagger");
const jwt_guard_1 = require("../../../../shared/auth/guards/jwt.guard");
const purchase_invoice_command_1 = require("../../application/commands/purchase-invoice.command");
const get_purchase_invoices_query_1 = require("../../application/queries/get-purchase-invoices.query");
const purchase_dto_1 = require("../../application/dtos/purchase.dto");
class CancelInvoiceDto {
}
__decorate([
    (0, swagger_2.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CancelInvoiceDto.prototype, "companyId", void 0);
__decorate([
    (0, swagger_2.ApiProperty)({ example: 'Error en imputación de cuenta contable' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(10),
    __metadata("design:type", String)
], CancelInvoiceDto.prototype, "reason", void 0);
let PurchaseInvoicesController = class PurchaseInvoicesController {
    constructor(command, query) {
        this.command = command;
        this.query = query;
    }
    async findAll(companyId, supplierId, status, documentType, dateFrom, dateTo, projectId, search, page, limit) {
        if (!companyId)
            throw new common_1.BadRequestException('companyId es requerido');
        return this.query.execute({
            companyId,
            supplierId,
            status,
            documentType,
            dateFrom,
            dateTo,
            projectId,
            search,
            page: page ? parseInt(page, 10) : 1,
            limit: limit ? parseInt(limit, 10) : 50,
        });
    }
    async supplierBalance(supplierId, companyId) {
        if (!companyId)
            throw new common_1.BadRequestException('companyId es requerido');
        return this.query.getSupplierBalance(companyId, supplierId);
    }
    async findOne(id, companyId) {
        return this.query.findOne(id, companyId);
    }
    async create(dto, req) {
        return this.command.create(dto, req.user.sub, req.user.fullName);
    }
    async post(id, dto, req) {
        return this.command.post(id, dto.companyId, req.user.sub, req.user.fullName, req.ip);
    }
    async pay(id, dto, req) {
        return this.command.registerPayment(id, dto.companyId, dto.paymentDate, dto.paymentReference, req.user.sub, req.user.fullName, req.ip);
    }
    async cancel(id, dto, req) {
        return this.command.cancel(id, dto.companyId, dto.reason, req.user.sub, req.user.fullName, req.ip);
    }
};
exports.PurchaseInvoicesController = PurchaseInvoicesController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Listado de facturas de compra con filtros' }),
    __param(0, (0, common_1.Query)('companyId')),
    __param(1, (0, common_1.Query)('supplierId')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('documentType')),
    __param(4, (0, common_1.Query)('dateFrom')),
    __param(5, (0, common_1.Query)('dateTo')),
    __param(6, (0, common_1.Query)('projectId')),
    __param(7, (0, common_1.Query)('search')),
    __param(8, (0, common_1.Query)('page')),
    __param(9, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], PurchaseInvoicesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('supplier-balance/:supplierId'),
    (0, swagger_1.ApiOperation)({ summary: 'Saldo pendiente de pago por proveedor' }),
    __param(0, (0, common_1.Param)('supplierId', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PurchaseInvoicesController.prototype, "supplierBalance", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Detalle de factura' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Query)('companyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PurchaseInvoicesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Ingresar factura de compra' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [purchase_dto_1.CreatePurchaseInvoiceDto, Object]),
    __metadata("design:returntype", Promise)
], PurchaseInvoicesController.prototype, "create", null);
__decorate([
    (0, common_1.Post)(':id/post'),
    (0, swagger_1.ApiOperation)({ summary: 'Contabilizar factura (genera asiento automático)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, purchase_dto_1.PostInvoiceDto, Object]),
    __metadata("design:returntype", Promise)
], PurchaseInvoicesController.prototype, "post", null);
__decorate([
    (0, common_1.Post)(':id/pay'),
    (0, swagger_1.ApiOperation)({ summary: 'Registrar pago de factura' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, purchase_dto_1.RegisterPaymentDto, Object]),
    __metadata("design:returntype", Promise)
], PurchaseInvoicesController.prototype, "pay", null);
__decorate([
    (0, common_1.Post)(':id/cancel'),
    (0, swagger_1.ApiOperation)({ summary: 'Anular factura (reversa asiento si está contabilizada)' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CancelInvoiceDto, Object]),
    __metadata("design:returntype", Promise)
], PurchaseInvoicesController.prototype, "cancel", null);
exports.PurchaseInvoicesController = PurchaseInvoicesController = __decorate([
    (0, swagger_1.ApiTags)('Compras — Facturas'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_guard_1.JwtGuard),
    (0, common_1.Controller)('purchases/invoices'),
    __metadata("design:paramtypes", [purchase_invoice_command_1.PurchaseInvoiceCommand,
        get_purchase_invoices_query_1.GetPurchaseInvoicesQuery])
], PurchaseInvoicesController);
//# sourceMappingURL=purchase-invoices.controller.js.map