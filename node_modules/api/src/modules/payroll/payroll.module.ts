import { Module } from '@nestjs/common';
import { EmployeesController } from './infrastructure/controllers/employees.controller';
import { PayrollRunsController } from './infrastructure/controllers/payroll-runs.controller';
import { PayrollRunCommand } from './application/commands/payroll-run.command';
import { AccountingModule } from '../accounting/accounting.module';
import { CustomizingModule } from '../customizing/customizing.module';

@Module({
  imports: [AccountingModule, CustomizingModule],
  controllers: [EmployeesController, PayrollRunsController],
  providers: [PayrollRunCommand],
})
export class PayrollModule {}
