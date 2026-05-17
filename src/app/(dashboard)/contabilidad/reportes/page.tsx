'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatCLP } from '@/lib/format';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function ReportesPage() {
  const { company } = useAuthStore();
  const companyId = company?.id;
  const [periodId, setPeriodId] = useState('');

  const { data: periods } = useQuery({
    queryKey: ['periods', companyId],
    queryFn: () =>
      api.get(`/accounting/periods?companyId=${companyId}`).then((r) => r.data),
    enabled: !!companyId,
  });

  const activePeriod = periods?.find((p: any) => p.status === 'OPEN');

  const selectedPeriod = periodId || activePeriod?.id;

  const { data: trialBalance, isLoading: tbLoading } = useQuery({
    queryKey: ['trial-balance', companyId, selectedPeriod],
    queryFn: () =>
      api
        .get(`/accounting/reports/trial-balance?companyId=${companyId}&periodId=${selectedPeriod}`)
        .then((r) => r.data),
    enabled: !!companyId && !!selectedPeriod,
  });

  const { data: incomeStatement, isLoading: isLoading } = useQuery({
    queryKey: ['income-statement', companyId, selectedPeriod],
    queryFn: () =>
      api
        .get(`/accounting/reports/income-statement?companyId=${companyId}&periodId=${selectedPeriod}`)
        .then((r) => r.data),
    enabled: !!companyId && !!selectedPeriod,
  });

  const { data: balanceSheet, isLoading: bsLoading } = useQuery({
    queryKey: ['balance-sheet', companyId, selectedPeriod],
    queryFn: () =>
      api
        .get(`/accounting/reports/balance-sheet?companyId=${companyId}&periodId=${selectedPeriod}`)
        .then((r) => r.data),
    enabled: !!companyId && !!selectedPeriod,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-500 shrink-0">Período:</span>
        <Select value={periodId} onValueChange={setPeriodId}>
          <SelectTrigger className="w-52">
            <SelectValue placeholder={activePeriod?.name ?? 'Seleccionar período'} />
          </SelectTrigger>
          <SelectContent>
            {periods?.map((p: any) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
                {p.status === 'OPEN' && (
                  <span className="ml-2 text-xs text-green-600">(activo)</span>
                )}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="balance-comprobacion">
        <TabsList>
          <TabsTrigger value="balance-comprobacion">Balance Comprobación</TabsTrigger>
          <TabsTrigger value="resultados">Estado de Resultados</TabsTrigger>
          <TabsTrigger value="balance-general">Balance General</TabsTrigger>
        </TabsList>

        <TabsContent value="balance-comprobacion" className="mt-4">
          <TrialBalanceTable data={trialBalance} loading={tbLoading} />
        </TabsContent>

        <TabsContent value="resultados" className="mt-4">
          <IncomeStatementTable data={incomeStatement} loading={isLoading} />
        </TabsContent>

        <TabsContent value="balance-general" className="mt-4">
          <BalanceSheetTable data={balanceSheet} loading={bsLoading} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TrialBalanceTable({ data, loading }: { data: any; loading: boolean }) {
  const accounts = data?.accounts ?? [];
  const totals = data?.totals;

  return (
    <div className="rounded-lg border bg-white overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead className="w-32">Código</TableHead>
            <TableHead>Cuenta</TableHead>
            <TableHead className="w-28 text-right">Débito</TableHead>
            <TableHead className="w-28 text-right">Crédito</TableHead>
            <TableHead className="w-28 text-right">Saldo</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <LoadingRows cols={5} />
          ) : accounts.length === 0 ? (
            <EmptyRow cols={5} />
          ) : (
            <>
              {accounts.map((acc: any) => (
                <TableRow key={acc.accountId}>
                  <TableCell className="font-mono text-sm text-gray-500">{acc.accountCode}</TableCell>
                  <TableCell className="text-sm">{acc.accountName}</TableCell>
                  <TableCell className="text-right font-mono text-sm">{formatCLP(acc.totalDebit)}</TableCell>
                  <TableCell className="text-right font-mono text-sm">{formatCLP(acc.totalCredit)}</TableCell>
                  <TableCell className={`text-right font-mono text-sm font-medium ${acc.balance < 0 ? 'text-red-600' : ''}`}>
                    {formatCLP(acc.balance)}
                  </TableCell>
                </TableRow>
              ))}
              {totals && (
                <TableRow className="bg-gray-50 font-semibold border-t-2">
                  <TableCell colSpan={2}>TOTALES</TableCell>
                  <TableCell className="text-right font-mono">{formatCLP(totals.totalDebit)}</TableCell>
                  <TableCell className="text-right font-mono">{formatCLP(totals.totalCredit)}</TableCell>
                  <TableCell className="text-right font-mono">{formatCLP(totals.balance)}</TableCell>
                </TableRow>
              )}
            </>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function IncomeStatementTable({ data, loading }: { data: any; loading: boolean }) {
  const income = data?.income ?? [];
  const expenses = data?.expenses ?? [];
  const netIncome = data?.netIncome ?? 0;

  return (
    <div className="rounded-lg border bg-white overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead className="w-32">Código</TableHead>
            <TableHead>Cuenta</TableHead>
            <TableHead className="w-36 text-right">Monto</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <LoadingRows cols={3} />
          ) : (
            <>
              <TableRow className="bg-green-50">
                <TableCell colSpan={3} className="font-semibold text-green-700 text-sm py-2">
                  INGRESOS
                </TableCell>
              </TableRow>
              {income.map((acc: any) => (
                <TableRow key={acc.accountId}>
                  <TableCell className="font-mono text-sm text-gray-500">{acc.accountCode}</TableCell>
                  <TableCell className="text-sm">{acc.accountName}</TableCell>
                  <TableCell className="text-right font-mono text-sm text-green-700">
                    {formatCLP(Math.abs(acc.balance))}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-green-50 font-semibold">
                <TableCell colSpan={2} className="text-sm">Total Ingresos</TableCell>
                <TableCell className="text-right font-mono text-green-700">
                  {formatCLP(data?.totalIncome ?? 0)}
                </TableCell>
              </TableRow>

              <TableRow className="bg-red-50">
                <TableCell colSpan={3} className="font-semibold text-red-700 text-sm py-2">
                  GASTOS
                </TableCell>
              </TableRow>
              {expenses.map((acc: any) => (
                <TableRow key={acc.accountId}>
                  <TableCell className="font-mono text-sm text-gray-500">{acc.accountCode}</TableCell>
                  <TableCell className="text-sm">{acc.accountName}</TableCell>
                  <TableCell className="text-right font-mono text-sm text-red-600">
                    {formatCLP(Math.abs(acc.balance))}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-red-50 font-semibold">
                <TableCell colSpan={2} className="text-sm">Total Gastos</TableCell>
                <TableCell className="text-right font-mono text-red-600">
                  {formatCLP(data?.totalExpenses ?? 0)}
                </TableCell>
              </TableRow>

              <TableRow className={`font-bold text-base border-t-2 ${netIncome >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                <TableCell colSpan={2}>
                  {netIncome >= 0 ? 'UTILIDAD DEL EJERCICIO' : 'PÉRDIDA DEL EJERCICIO'}
                </TableCell>
                <TableCell className={`text-right font-mono ${netIncome >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                  {formatCLP(netIncome)}
                </TableCell>
              </TableRow>
            </>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function BalanceSheetTable({ data, loading }: { data: any; loading: boolean }) {
  const assets = data?.assets ?? [];
  const liabilities = data?.liabilities ?? [];
  const equity = data?.equity ?? [];

  return (
    <div className="rounded-lg border bg-white overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead className="w-32">Código</TableHead>
            <TableHead>Cuenta</TableHead>
            <TableHead className="w-36 text-right">Saldo</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <LoadingRows cols={3} />
          ) : (
            <>
              <SectionRows title="ACTIVOS" items={assets} color="blue" total={data?.totalAssets} />
              <SectionRows title="PASIVOS" items={liabilities} color="red" total={data?.totalLiabilities} />
              <SectionRows title="PATRIMONIO" items={equity} color="purple" total={data?.totalEquity} />
              <TableRow className="font-bold bg-slate-100 border-t-2">
                <TableCell colSpan={2}>TOTAL PASIVO + PATRIMONIO</TableCell>
                <TableCell className="text-right font-mono">
                  {formatCLP((data?.totalLiabilities ?? 0) + (data?.totalEquity ?? 0))}
                </TableCell>
              </TableRow>
            </>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function SectionRows({
  title,
  items,
  color,
  total,
}: {
  title: string;
  items: any[];
  color: 'blue' | 'red' | 'purple';
  total: number;
}) {
  const bgMap = { blue: 'bg-blue-50 text-blue-700', red: 'bg-red-50 text-red-700', purple: 'bg-purple-50 text-purple-700' };
  return (
    <>
      <TableRow className={bgMap[color]}>
        <TableCell colSpan={3} className="font-semibold text-sm py-2">{title}</TableCell>
      </TableRow>
      {items.map((acc: any) => (
        <TableRow key={acc.accountId}>
          <TableCell className="font-mono text-sm text-gray-500">{acc.accountCode}</TableCell>
          <TableCell className="text-sm">{acc.accountName}</TableCell>
          <TableCell className="text-right font-mono text-sm">{formatCLP(Math.abs(acc.balance))}</TableCell>
        </TableRow>
      ))}
      <TableRow className={`${bgMap[color]} font-semibold`}>
        <TableCell colSpan={2} className="text-sm">Total {title}</TableCell>
        <TableCell className="text-right font-mono">{formatCLP(total ?? 0)}</TableCell>
      </TableRow>
    </>
  );
}

function LoadingRows({ cols }: { cols: number }) {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <TableRow key={i}>
          {Array.from({ length: cols }).map((_, j) => (
            <TableCell key={j}><Skeleton className="h-4" /></TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

function EmptyRow({ cols }: { cols: number }) {
  return (
    <TableRow>
      <TableCell colSpan={cols} className="text-center text-gray-400 py-8">
        Sin movimientos en el período
      </TableCell>
    </TableRow>
  );
}
