import { Module } from '@nestjs/common';
import { SuppliersController } from './infrastructure/controllers/suppliers.controller';
import { PurchaseInvoicesController } from './infrastructure/controllers/purchase-invoices.controller';
import { PurchaseInvoiceCommand } from './application/commands/purchase-invoice.command';
import { GetPurchaseInvoicesQuery } from './application/queries/get-purchase-invoices.query';
import { AccountingModule } from '../accounting/accounting.module';
import { CustomizingModule } from '../customizing/customizing.module';

@Module({
  imports: [AccountingModule, CustomizingModule],
  controllers: [SuppliersController, PurchaseInvoicesController],
  providers: [PurchaseInvoiceCommand, GetPurchaseInvoicesQuery],
})
export class PurchasesModule {}
