import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';

@Injectable()
export class NumberRangeService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Atomically obtain the next correlative number for a document class.
   * Must be called inside a transaction when possible.
   */
  async next(companyId: string, documentClassCode: string, year: number): Promise<number> {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const docClass = await tx.documentClass.findFirst({
        where: { companyId, code: documentClassCode, isActive: true },
      });
      if (!docClass) {
        throw new NotFoundException(`Clase de documento "${documentClassCode}" no encontrada`);
      }

      const range = await tx.numberRange.findFirst({
        where: { companyId, documentClassId: docClass.id, year, isActive: true },
      });
      if (!range) {
        throw new BadRequestException(
          `No hay rango de numeración para ${documentClassCode} año ${year}`,
        );
      }

      const next = range.currentValue + 1;
      if (next > range.rangeTo) {
        throw new BadRequestException(
          `Rango de numeración agotado para ${documentClassCode} ${year} (máx: ${range.rangeTo})`,
        );
      }

      await tx.numberRange.update({
        where: { id: range.id },
        data: { currentValue: next },
      });

      return next;
    }, schemaName);
  }

  async listByCompany(companyId: string) {
    const schemaName = TenantContext.getSchemaName();
    return this.prisma.runInTenantSchema(async (tx) => {
      return tx.numberRange.findMany({
        where: { companyId },
        include: { documentClass: { select: { code: true, name: true, module: true } } },
        orderBy: [{ documentClass: { code: 'asc' } }, { year: 'desc' }],
      });
    }, schemaName);
  }
}
