import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';

export interface ProjectCostSummary {
  projectId: string;
  projectCode: string;
  projectName: string;
  status: string;
  contractAmount: number;
  budgetAmount: number;
  actualCost: number;
  budgetVariance: number;        // presupuesto - real
  budgetVariancePct: number;     // % desviación
  completionPercent: number;
  byAccount: {
    accountCode: string;
    accountName: string;
    budgeted: number;
    actual: number;
    variance: number;
    variancePct: number;
  }[];
  byPeriod: {
    year: number;
    month: number;
    cost: number;
  }[];
}

@Injectable()
export class GetProjectCostsQuery {
  constructor(private readonly prisma: PrismaService) {}

  async execute(
    projectId: string,
    companyId: string,
  ): Promise<ProjectCostSummary> {
    const schemaName = TenantContext.getSchemaName();

    return this.prisma.runInTenantSchema(async (tx) => {
      const project = await tx.project.findFirst({
        where: { id: projectId, companyId },
        include: {
          budgetLines: {
            include: {
              account: { select: { id: true, code: true, name: true } },
            },
          },
        },
      });

      if (!project) throw new NotFoundException('Proyecto no encontrado');

      // Costos reales: líneas de asientos contables asociadas al proyecto (solo POSTED)
      const actualLines = await tx.journalEntryLine.findMany({
        where: {
          companyId,
          projectId,
          journalEntry: { status: 'POSTED' },
          // Solo cuentas de tipo EXPENSE (5.x)
          account: { accountType: 'EXPENSE' },
        },
        include: {
          account: { select: { id: true, code: true, name: true } },
          journalEntry: {
            select: { accountingDate: true, periodId: true },
          },
        },
      });

      // Costos reales por cuenta
      const actualByAccount = new Map<
        string,
        { accountCode: string; accountName: string; actual: number }
      >();

      for (const line of actualLines) {
        const acc = (line as any).account;
        const key = acc.id;
        const existing = actualByAccount.get(key);
        const cost = Number(line.debit) - Number(line.credit);
        if (existing) {
          existing.actual += cost;
        } else {
          actualByAccount.set(key, {
            accountCode: acc.code,
            accountName: acc.name,
            actual: cost,
          });
        }
      }

      // Presupuesto por cuenta
      const budgetByAccount = new Map<
        string,
        { accountCode: string; accountName: string; budgeted: number }
      >();
      for (const bl of project.budgetLines) {
        const acc = (bl as any).account;
        const key = acc.id;
        const existing = budgetByAccount.get(key);
        const amount = Number(bl.totalCost);
        if (existing) {
          existing.budgeted += amount;
        } else {
          budgetByAccount.set(key, {
            accountCode: acc.code,
            accountName: acc.name,
            budgeted: amount,
          });
        }
      }

      // Combinar todas las cuentas que aparecen en presupuesto o en real
      const allAccountIds = new Set([
        ...budgetByAccount.keys(),
        ...actualByAccount.keys(),
      ]);

      const byAccount = [...allAccountIds].map((id) => {
        const budget = budgetByAccount.get(id);
        const actual = actualByAccount.get(id);
        const budgeted = budget?.budgeted ?? 0;
        const actualAmt = actual?.actual ?? 0;
        const variance = budgeted - actualAmt;
        return {
          accountCode: budget?.accountCode ?? actual!.accountCode,
          accountName: budget?.accountName ?? actual!.accountName,
          budgeted,
          actual: actualAmt,
          variance,
          variancePct: budgeted > 0 ? (variance / budgeted) * 100 : 0,
        };
      }).sort((a, b) => a.accountCode.localeCompare(b.accountCode));

      // Costos reales por mes
      const byPeriodMap = new Map<string, number>();
      for (const line of actualLines) {
        const date = (line as any).journalEntry.accountingDate as Date;
        const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
        byPeriodMap.set(key, (byPeriodMap.get(key) ?? 0) + (Number(line.debit) - Number(line.credit)));
      }
      const byPeriod = [...byPeriodMap.entries()]
        .map(([key, cost]) => {
          const [year, month] = key.split('-').map(Number);
          return { year, month, cost };
        })
        .sort((a, b) => a.year !== b.year ? a.year - b.year : a.month - b.month);

      const budgetAmount = Number(project.budgetAmount ?? 0);
      const actualCost = actualLines.reduce(
        (s, l) => s + (Number(l.debit) - Number(l.credit)),
        0,
      );
      const budgetVariance = budgetAmount - actualCost;

      return {
        projectId: project.id,
        projectCode: project.code,
        projectName: project.name,
        status: project.status,
        contractAmount: Number(project.contractAmount ?? 0),
        budgetAmount,
        actualCost,
        budgetVariance,
        budgetVariancePct: budgetAmount > 0 ? (budgetVariance / budgetAmount) * 100 : 0,
        completionPercent: Number(project.completionPercent),
        byAccount,
        byPeriod,
      };
    }, schemaName);
  }
}
