import { Module } from '@nestjs/common';
import { PrismaModule } from '../../shared/database/prisma.module';
import { MaterialsController } from './infrastructure/controllers/materials.controller';
import { ServiceMastersController } from './infrastructure/controllers/service-masters.controller';
import { WarehousesController, LogisticCentersController } from './infrastructure/controllers/warehouses.controller';

@Module({
  imports: [PrismaModule],
  controllers: [
    MaterialsController,
    ServiceMastersController,
    WarehousesController,
    LogisticCentersController,
  ],
})
export class InventoryModule {}
