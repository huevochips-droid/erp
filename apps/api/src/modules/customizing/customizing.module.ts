import { Module } from '@nestjs/common';
import { PrismaModule } from '../../shared/database/prisma.module';
import { AccountDeterminationService } from './application/services/account-determination.service';
import { NumberRangeService } from './application/services/number-range.service';
import { CustomizingController } from './infrastructure/controllers/customizing.controller';

@Module({
  imports: [PrismaModule],
  controllers: [CustomizingController],
  providers: [AccountDeterminationService, NumberRangeService],
  exports: [AccountDeterminationService, NumberRangeService],
})
export class CustomizingModule {}
