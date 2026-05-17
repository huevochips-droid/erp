"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomizingModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_module_1 = require("../../shared/database/prisma.module");
const account_determination_service_1 = require("./application/services/account-determination.service");
const number_range_service_1 = require("./application/services/number-range.service");
const customizing_controller_1 = require("./infrastructure/controllers/customizing.controller");
let CustomizingModule = class CustomizingModule {
};
exports.CustomizingModule = CustomizingModule;
exports.CustomizingModule = CustomizingModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule],
        controllers: [customizing_controller_1.CustomizingController],
        providers: [account_determination_service_1.AccountDeterminationService, number_range_service_1.NumberRangeService],
        exports: [account_determination_service_1.AccountDeterminationService, number_range_service_1.NumberRangeService],
    })
], CustomizingModule);
//# sourceMappingURL=customizing.module.js.map