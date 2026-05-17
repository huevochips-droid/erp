'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCLP } from '@/lib/format';
import {
  TrendingUp,
  TrendingDown,
  FolderKanban,
  BookOpen,
  ShoppingCart,
  Users,
  AlertCircle,
} from 'lucide-react';

export default function DashboardPage() {
  const { company } = useAuthStore();
  const companyId = company?.id;

  const { data: periods } = useQuery({
    queryKey: ['periods', companyId],
    queryFn: () =>
      api.get(`/accounting/periods?companyId=${companyId}&status=OPEN`).then((r) => r.data),
    enabled: !!companyId,
  });

  const currentPeriod = periods?.[0];

  const { data: trialBalance, isLoading: tbLoading } = useQuery({
    queryKey: ['trial-balance', companyId, currentPeriod?.id],
    queryFn: () =>
      api
        .get(`/accounting/reports/trial-balance?companyId=${companyId}&periodId=${currentPeriod.id}`)
        .then((r) => r.data),
    enabled: !!companyId && !!currentPeriod?.id,
  });

  const { data: projects } = useQuery({
    queryKey: ['projects-summary', companyId],
    queryFn: () =>
      api.get(`/projects?companyId=${companyId}&limit=5`).then((r) => r.data),
    enabled: !!companyId,
  });

  const { data: invoices } = useQuery({
    queryKey: ['invoices-pending', companyId],
    queryFn: () =>
      api.get(`/purchases/invoices?companyId=${companyId}&status=PENDING&limit=100`).then((r) => r.data),
    enabled: !!companyId,
  });

  const totalIncome = trialBalance?.accounts
    ?.filter((a: any) => a.accountType === 'INCOME')
    .reduce((s: number, a: any) => s + Math.abs(a.balance), 0) ?? 0;

  const totalExpense = trialBalance?.accounts
    ?.filter((a: any) => a.accountType === 'EXPENSE')
    .reduce((s: number, a: any) => s + Math.abs(a.balance), 0) ?? 0;

  const netResult = totalIncome - totalExpense;

  const activeProjects = projects?.data?.filter((p: any) => p.status === 'ACTIVE').length ?? 0;
  const pendingInvoicesAmount =
    invoices?.data?.reduce((s: number, i: any) => s + (i.totalAmount ?? 0), 0) ?? 0;

  return (
    <div className="space-y-6">
      {currentPeriod && (
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-green-700 border-green-300 bg-green-50">
            Período activo: {currentPeriod.name}
          </Badge>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Ingresos del período"
          value={totalIncome}
          icon={TrendingUp}
          color="text-green-600"
          loading={tbLoading}
        />
        <KpiCard
          title="Gastos del período"
          value={totalExpense}
          icon={TrendingDown}
          color="text-red-500"
          loading={tbLoading}
        />
        <KpiCard
          title="Resultado neto"
          value={netResult}
          icon={BookOpen}
          color={netResult >= 0 ? 'text-green-600' : 'text-red-500'}
          loading={tbLoading}
        />
        <KpiCard
          title="Facturas pendientes"
          value={pendingInvoicesAmount}
          icon={ShoppingCart}
          color="text-orange-500"
          loading={false}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FolderKanban className="h-4 w-4 text-slate-500" />
              Proyectos activos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!projects ? (
              <Skeleton className="h-20" />
            ) : projects.data?.length === 0 ? (
              <EmptyState text="Sin proyectos registrados" />
            ) : (
              <div className="space-y-2">
                {projects.data?.slice(0, 5).map((p: any) => (
                  <div key={p.id} className="flex items-center justify-between text-sm">
                    <span className="truncate text-gray-700">{p.name}</span>
                    <Badge
                      variant="secondary"
                      className={
                        p.status === 'ACTIVE'
                          ? 'bg-green-100 text-green-700'
                          : p.status === 'PLANNING'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-600'
                      }
                    >
                      {p.status === 'ACTIVE' ? 'Activo' : p.status === 'PLANNING' ? 'Planificación' : p.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-orange-500" />
              Facturas por pagar
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!invoices ? (
              <Skeleton className="h-20" />
            ) : invoices.data?.length === 0 ? (
              <EmptyState text="Sin facturas pendientes" />
            ) : (
              <div className="space-y-2">
                {invoices.data?.slice(0, 5).map((inv: any) => (
                  <div key={inv.id} className="flex items-center justify-between text-sm">
                    <span className="truncate text-gray-700">{inv.supplier?.name ?? '—'}</span>
                    <span className="font-medium text-orange-600">{formatCLP(inv.totalAmount)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({
  title,
  value,
  icon: Icon,
  color,
  loading,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  color: string;
  loading: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-1">
        <CardTitle className="text-xs font-medium text-gray-500">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${color}`} />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-7 w-32" />
        ) : (
          <div className={`text-xl font-bold ${color}`}>{formatCLP(value)}</div>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="text-sm text-gray-400 py-4 text-center">{text}</p>;
}
