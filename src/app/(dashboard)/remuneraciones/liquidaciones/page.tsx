'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatCLP, formatDate } from '@/lib/format';
import { toast } from 'sonner';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Plus, Play, BookCheck, Lock } from 'lucide-react';

const STATUS_STYLES: Record<string, string> = {
  DRAFT: 'bg-yellow-100 text-yellow-700',
  CLOSED: 'bg-blue-100 text-blue-700',
  POSTED: 'bg-green-100 text-green-700',
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Borrador',
  CLOSED: 'Cerrado',
  POSTED: 'Contabilizado',
};

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export default function LiquidacionesPage() {
  const { company } = useAuthStore();
  const companyId = company?.id;
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);

  const { data: runs, isLoading } = useQuery({
    queryKey: ['payroll-runs', companyId],
    queryFn: () =>
      api.get(`/payroll/runs?companyId=${companyId}`).then((r) => r.data),
    enabled: !!companyId,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      api.post(`/payroll/runs?companyId=${companyId}`, { companyId, year, month }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payroll-runs'] });
      toast.success('Corrida de liquidaciones creada');
      setShowCreate(false);
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error al crear'),
  });

  const processMutation = useMutation({
    mutationFn: (id: string) =>
      api.post(`/payroll/runs/${id}/process?companyId=${companyId}`, { companyId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['payroll-runs'] }); toast.success('Liquidaciones procesadas'); },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error al procesar'),
  });

  const postMutation = useMutation({
    mutationFn: (id: string) =>
      api.post(`/payroll/runs/${id}/post?companyId=${companyId}`, { companyId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['payroll-runs'] }); toast.success('Asientos contables generados'); },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error al contabilizar'),
  });

  const closeMutation = useMutation({
    mutationFn: (id: string) =>
      api.post(`/payroll/runs/${id}/close?companyId=${companyId}`, { companyId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['payroll-runs'] }); toast.success('Corrida cerrada'); },
  });

  const runList = Array.isArray(runs) ? runs : (runs?.data ?? []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Gestión de corridas de remuneraciones mensuales
        </p>
        <Button onClick={() => setShowCreate(true)} size="sm" className="bg-orange-500 hover:bg-orange-600">
          <Plus className="h-4 w-4 mr-1" /> Nueva corrida
        </Button>
      </div>

      <div className="rounded-lg border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-40">Período</TableHead>
              <TableHead className="w-20 text-center">Empleados</TableHead>
              <TableHead className="w-32 text-right">Total bruto</TableHead>
              <TableHead className="w-32 text-right">Total neto</TableHead>
              <TableHead className="w-32 text-right">Costo empresa</TableHead>
              <TableHead className="w-28">Estado</TableHead>
              <TableHead className="w-32"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>{Array.from({ length: 7 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4" /></TableCell>)}</TableRow>
              ))
            ) : runList.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center text-gray-400 py-8">Sin corridas de liquidaciones</TableCell></TableRow>
            ) : (
              runList.map((run: any) => (
                <TableRow key={run.id}>
                  <TableCell className="font-medium text-sm">
                    {MONTHS[run.month - 1]} {run.year}
                  </TableCell>
                  <TableCell className="text-center text-sm">{run._count?.entries ?? '—'}</TableCell>
                  <TableCell className="text-right font-mono text-sm">{formatCLP(run.totalGross ?? 0)}</TableCell>
                  <TableCell className="text-right font-mono text-sm">{formatCLP(run.totalNet ?? 0)}</TableCell>
                  <TableCell className="text-right font-mono text-sm">{formatCLP(run.totalEmployer ?? 0)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={STATUS_STYLES[run.status]}>
                      {STATUS_LABELS[run.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {run.status === 'DRAFT' && (
                        <Button
                          variant="ghost" size="icon" className="h-7 w-7 text-blue-600"
                          title="Procesar liquidaciones"
                          onClick={() => processMutation.mutate(run.id)}
                          disabled={processMutation.isPending}
                        >
                          <Play className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {run.status === 'CLOSED' && (
                        <Button
                          variant="ghost" size="icon" className="h-7 w-7 text-green-600"
                          title="Contabilizar"
                          onClick={() => postMutation.mutate(run.id)}
                          disabled={postMutation.isPending}
                        >
                          <BookCheck className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {run.status === 'DRAFT' && (
                        <Button
                          variant="ghost" size="icon" className="h-7 w-7 text-slate-500"
                          title="Cerrar"
                          onClick={() => closeMutation.mutate(run.id)}
                          disabled={closeMutation.isPending}
                        >
                          <Lock className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Nueva corrida de liquidaciones</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Año</Label>
                <Input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  min={2020}
                  max={2100}
                />
              </div>
              <div className="space-y-1">
                <Label>Mes</Label>
                <select
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                >
                  {MONTHS.map((m, i) => (
                    <option key={i + 1} value={i + 1}>{m}</option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Se calculará la liquidación de todos los empleados activos al período seleccionado.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancelar</Button>
            <Button
              className="bg-orange-500 hover:bg-orange-600"
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending}
            >
              Crear corrida
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
