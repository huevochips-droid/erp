"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PayrollModule = void 0;
const common_1 = require("@nestjs/common");
const employees_controller_1 = require("./infrastructure/controllers/employees.controller");
const payroll_runs_controller_1 = require("./infrastructure/controllers/payroll-runs.controller");
const payroll_run_command_1 = require("./application/commands/payroll-run.command");
const accounting_module_1 = require("../accounting/accounting.module");
const customizing_module_1 = require("../customizing/customizing.module");
let PayrollModule = class PayrollModule {
};
exports.PayrollModule = PayrollModule;
exports.PayrollModule = PayrollModule = __decorate([
    (0, common_1.Module)({
        imports: [accounting_module_1.AccountingModule, customizing_module_1.CustomizingModule],
        controllers: [employees_controller_1.EmployeesController, payroll_runs_controller_1.PayrollRunsController],
        providers: [payroll_run_command_1.PayrollRunCommand],
    })
], PayrollModule);
//# sourceMappingURL=payroll.module.js.map