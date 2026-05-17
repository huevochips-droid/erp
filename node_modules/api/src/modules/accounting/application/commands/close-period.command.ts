import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';

@Injectable()
export class ClosePeriodCommand {
  private readonly logger = new Logger(ClosePeriodCommand.name);

  constructor(private readonly prisma: PrismaService) {}

  async execute(
    periodId: string,
    companyId: string,
    userId: string,
  ): Promise<{ closed: boolean; draftCount: number }> {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const period = await tx.accountingPeriod.findFirst({
        where: { id: periodId, companyId },
      });

      if (!period) throw new NotFoundException('Período no encontrado');
      if (period.status !== 'OPEN') {
        throw new BadRequestException(
          `El período "${period.name}" no está abierto (estado: ${period.status})`,
        );
      }

      // Contar asientos en DRAFT (para advertir al usuario)
      const draftCount = await tx.journalEntry.count({
        where: { companyId, periodId, status: 'DRAFT' },
      });

      // Cerrar período
      await tx.accountingPeriod.update({
        where: { id: periodId },
        data: { status: 'CLOSED', closedAt: new Date(), closedBy: userId },
      });

      this.logger.log(
        `Período "${period.name}" cerrado por ${userId} — ${draftCount} borradores sin postear`,
      );

      return { closed: true, draftCount };
    }, schemaName);
  }

  async reopen(
    periodId: string,
    companyId: string,
    userId: string,
    reason: string,
  ): Promise<void> {
    const schemaName = TenantContext.getSchemaName();

    await this.prisma.runInTenantSchema(async (tx) => {
      const period = await tx.accountingPeriod.findFirst({
        where: { id: periodId, companyId },
      });

      if (!period) throw new NotFoundException('Período no encontrado');
      if (period.status === 'LOCKED') {
        throw new BadRequestException(
          'Un período BLOQUEADO no puede reabrirse desde la UI',
        );
      }
      if (period.status !== 'CLOSED') {
        throw new BadRequestException(
          `Solo se pueden reabrir períodos CERRADOS (estado actual: ${period.status})`,
        );
      }

      await tx.accountingPeriod.update({
        where: { id: periodId },
        data: {
          status: 'OPEN',
          closedAt: null,
          closedBy: null,
          openedAt: new Date(),
          openedBy: userId,
        },
      });

      this.logger.warn(
        `Período "${period.name}" REABIERTO por ${userId} — Motivo: ${reason}`,
      );
    }, schemaName);
  }
}
