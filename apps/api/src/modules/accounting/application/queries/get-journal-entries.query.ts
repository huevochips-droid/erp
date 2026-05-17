import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { TenantContext } from '../../../../shared/tenant/tenant.context';

export interface JournalEntriesFilter {
  companyId: string;
  periodId?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  originModule?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface JournalEntryLine {
  lineNumber: number;
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
  costCenterId: string | null;
  projectId: string | null;
  description: string | null;
  externalReference: string | null;
}

export interface JournalEntryDto {
  id: string;
  correlative: number;
  entryType: string;
  accountingDate: Date;
  documentDate: Date | null;
  description: string;
  status: string;
  originModule: string | null;
  originDocumentId: string | null;
  totalDebit: number;
  totalCredit: number;
  createdByName: string;
  postedAt: Date | null;
  reversalOfEntryId: string | null;
  reversedByEntryId: string | null;
  lines: JournalEntryLine[];
}

export interface PaginatedJournalEntries {
  data: JournalEntryDto[];
  total: number;
  page: number;
  limit: number;
  totalDebit: number;
  totalCredit: number;
}

@Injectable()
export class GetJournalEntriesQuery {
  constructor(private readonly prisma: PrismaService) {}

  async execute(filter: JournalEntriesFilter): Promise<PaginatedJournalEntries> {
    const schemaName = TenantContext.getSchemaName();
    const page = filter.page ?? 1;
    const limit = Math.min(filter.limit ?? 50, 200);
    const skip = (page - 1) * limit;

    return this.prisma.runInTenantSchema(async (tx) => {
      const where: any = { companyId: filter.companyId };

      if (filter.periodId) where.periodId = filter.periodId;
      if (filter.status) where.status = filter.status;
      if (filter.originModule) where.originModule = filter.originModule;

      if (filter.dateFrom || filter.dateTo) {
        where.accountingDate = {};
        if (filter.dateFrom) where.accountingDate.gte = new Date(filter.dateFrom);
        if (filter.dateTo) where.accountingDate.lte = new Date(filter.dateTo);
      }

      if (filter.search) {
        where.OR = [
          { description: { contains: filter.search, mode: 'insensitive' } },
          { originDocumentId: { contains: filter.search, mode: 'insensitive' } },
        ];
      }

      const [entries, total] = await Promise.all([
        tx.journalEntry.findMany({
          where,
          orderBy: [{ accountingDate: 'asc' }, { correlative: 'asc' }],
          skip,
          take: limit,
          include: {
            lines: {
              orderBy: { lineNumber: 'asc' },
              include: {
                account: { select: { code: true, name: true } },
              },
            },
          },
        }),
        tx.journalEntry.count({ where }),
      ]);

      const agg = await tx.journalEntry.findMany({
        where,
        select: { lines: { select: { debit: true, credit: true } } },
      });

      let totalDebit = 0;
      let totalCredit = 0;
      for (const e of agg) {
        for (const l of e.lines) {
          totalDebit += Number(l.debit);
          totalCredit += Number(l.credit);
        }
      }

      const data: JournalEntryDto[] = entries.map((e) => ({
        id: e.id,
        correlative: e.correlative,
        entryType: e.entryType,
        accountingDate: e.accountingDate,
        documentDate: e.documentDate,
        description: e.description,
        status: e.status,
        originModule: e.originModule,
        originDocumentId: e.originDocumentId,
        totalDebit: e.lines.reduce((s, l) => s + Number(l.debit), 0),
        totalCredit: e.lines.reduce((s, l) => s + Number(l.credit), 0),
        createdByName: e.createdByName,
        postedAt: e.postedAt,
        reversalOfEntryId: e.reversalOfEntryId,
        reversedByEntryId: e.reversedByEntryId,
        lines: e.lines.map((l) => ({
          lineNumber: l.lineNumber,
          accountCode: (l as any).account.code,
          accountName: (l as any).account.name,
          debit: Number(l.debit),
          credit: Number(l.credit),
          costCenterId: l.costCenterId,
          projectId: l.projectId,
          description: l.description,
          externalReference: l.externalReference,
        })),
      }));

      return { data, total, page, limit, totalDebit, totalCredit };
    }, schemaName);
  }
}
