"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchasesModule = void 0;
const common_1 = require("@nestjs/common");
const suppliers_controller_1 = require("./infrastructure/controllers/suppliers.controller");
const purchase_invoices_controller_1 = require("./infrastructure/controllers/purchase-invoices.controller");
const purchase_invoice_command_1 = require("./application/commands/purchase-invoice.command");
const get_purchase_invoices_query_1 = require("./application/queries/get-purchase-invoices.query");
const accounting_module_1 = require("../accounting/accounting.module");
const customizing_module_1 = require("../customizing/customizing.module");
let PurchasesModule = class PurchasesModule {
};
exports.PurchasesModule = PurchasesModule;
exports.PurchasesModule = PurchasesModule = __decorate([
    (0, common_1.Module)({
        imports: [accounting_module_1.AccountingModule, customizing_module_1.CustomizingModule],
        controllers: [suppliers_controller_1.SuppliersController, purchase_invoices_controller_1.PurchaseInvoicesController],
        providers: [purchase_invoice_command_1.PurchaseInvoiceCommand, get_purchase_invoices_query_1.GetPurchaseInvoicesQuery],
    })
], PurchasesModule);
//# sourceMappingURL=purchases.module.js.map