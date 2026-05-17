'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatCLP, formatDate } from '@/lib/format';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Play, CheckCircle, XCircle, Search } from 'lucide-react';

const STATUS_STYLES: Record<string, string> = {
  PLANNING: 'bg-blue-100 text-blue-700',
  ACTIVE: 'bg-green-100 text-green-700',
  ON_HOLD: 'bg-yellow-100 text-yellow-700',
  COMPLETED: 'bg-slate-100 text-slate-600',
  CANCELLED: 'bg-red-100 text-red-600',
};

const STATUS_LABELS: Record<string, string> = {
  PLANNING: 'Planificación',
  ACTIVE: 'Activo',
  ON_HOLD: 'Pausado',
  COMPLETED: 'Completado',
  CANCELLED: 'Cancelado',
};

const schema = z.object({
  name: z.string().min(3),
  code: z.string().min(1),
  projectType: z.string().min(1),
  clientName: z.string().optional(),
  plannedStartDate: z.string().min(1),
  plannedEndDate: z.string().min(1),
  contractAmount: z.coerce.number().optional(),
  description: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function ProyectosPage() {
  const { company } = useAuthStore();
  const companyId = company?.id;
  const qc = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showDialog, setShowDialog] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['projects', companyId, page, search, statusFilter],
    queryFn: () => {
      const params = new URLSearchParams({ companyId: companyId!, page: String(page), limit: '20' });
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      return api.get(`/projects?${params}`).then((r) => r.data);
    },
    enabled: !!companyId,
  });

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post(`/projects?companyId=${companyId}`, { ...data, companyId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Proyecto creado');
      setShowDialog(false);
      reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error al crear'),
  });

  const activateMutation = useMutation({
    mutationFn: (id: string) =>
      api.post(`/projects/${id}/activate?companyId=${companyId}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects'] }); toast.success('Proyecto activado'); },
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) =>
      api.post(`/projects/${id}/complete?companyId=${companyId}`, {}),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects'] }); toast.success('Proyecto completado'); },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) =>
      api.post(`/projects/${id}/cancel?companyId=${companyId}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects'] }); toast.success('Proyecto cancelado'); },
  });

  const projects = data?.data ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Input
          placeholder="Buscar proyecto..."
          className="w-56"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Todos</SelectItem>
            {Object.entries(STATUS_LABELS).map(([v, l]) => (
              <SelectItem key={v} value={v}>{l}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-sm text-gray-400 ml-auto">{total} proyectos</span>
        <Button onClick={() => setShowDialog(true)} size="sm" className="bg-orange-500 hover:bg-orange-600">
          <Plus className="h-4 w-4 mr-1" /> Nuevo
        </Button>
      </div>

      <div className="rounded-lg border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-24">Código</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead className="w-28">Inicio</TableHead>
              <TableHead className="w-28">Término</TableHead>
              <TableHead className="w-32 text-right">Contrato</TableHead>
              <TableHead className="w-28">Estado</TableHead>
              <TableHead className="w-24"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 8 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-4" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : projects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-gray-400 py-8">
                  Sin proyectos registrados
                </TableCell>
              </TableRow>
            ) : (
              projects.map((p: any) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-sm">{p.code}</TableCell>
                  <TableCell className="font-medium text-sm">{p.name}</TableCell>
                  <TableCell className="text-sm text-gray-600">{p.clientName ?? '—'}</TableCell>
                  <TableCell className="text-sm">{p.plannedStartDate ? formatDate(p.plannedStartDate) : '—'}</TableCell>
                  <TableCell className="text-sm">{p.plannedEndDate ? formatDate(p.plannedEndDate) : '—'}</TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {p.contractAmount ? formatCLP(p.contractAmount) : '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={STATUS_STYLES[p.status]}>
                      {STATUS_LABELS[p.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {p.status === 'PLANNING' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-green-600"
                          title="Activar"
                          onClick={() => activateMutation.mutate(p.id)}
                        >
                          <Play className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {p.status === 'ACTIVE' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-blue-600"
                          title="Completar"
                          onClick={() => completeMutation.mutate(p.id)}
                        >
                          <CheckCircle className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {['PLANNING', 'ACTIVE', 'ON_HOLD'].includes(p.status) && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-red-500"
                          title="Cancelar"
                          onClick={() => cancelMutation.mutate(p.id)}
                        >
                          <XCircle className="h-3.5 w-3.5" />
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

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Nuevo proyecto / obra</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Nombre</Label>
                <Input placeholder="Edificio Los Aromos" {...register('name')} />
                {errors.name && <p className="text-xs text-red-500">Requerido</p>}
              </div>
              <div className="space-y-1">
                <Label>Código</Label>
                <Input placeholder="OBRA-2025-01" {...register('code')} />
                {errors.code && <p className="text-xs text-red-500">Requerido</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Tipo</Label>
                <Select onValueChange={(v) => setValue('projectType', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CONSTRUCTION">Construcción</SelectItem>
                    <SelectItem value="RENOVATION">Remodelación</SelectItem>
                    <SelectItem value="INFRASTRUCTURE">Infraestructura</SelectItem>
                    <SelectItem value="OTHER">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Cliente</Label>
                <Input placeholder="Nombre del cliente" {...register('clientName')} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Inicio planificado</Label>
                <Input type="date" {...register('plannedStartDate')} />
                {errors.plannedStartDate && <p className="text-xs text-red-500">Requerido</p>}
              </div>
              <div className="space-y-1">
                <Label>Término planificado</Label>
                <Input type="date" {...register('plannedEndDate')} />
                {errors.plannedEndDate && <p className="text-xs text-red-500">Requerido</p>}
              </div>
            </div>
            <div className="space-y-1">
              <Label>Monto contrato (CLP)</Label>
              <Input type="number" placeholder="0" {...register('contractAmount')} />
            </div>
            <div className="space-y-1">
              <Label>Descripción</Label>
              <Input placeholder="Descripción del proyecto" {...register('description')} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Cancelar</Button>
              <Button type="submit" className="bg-orange-500 hover:bg-orange-600" disabled={createMutation.isPending}>
                Crear proyecto
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
