'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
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
import { Plus, Search, Pencil, PowerOff } from 'lucide-react';

const ACCOUNT_TYPES = [
  { value: 'ASSET', label: 'Activo' },
  { value: 'LIABILITY', label: 'Pasivo' },
  { value: 'EQUITY', label: 'Patrimonio' },
  { value: 'INCOME', label: 'Ingreso' },
  { value: 'EXPENSE', label: 'Gasto' },
];

const TYPE_COLORS: Record<string, string> = {
  ASSET: 'bg-blue-100 text-blue-700',
  LIABILITY: 'bg-red-100 text-red-700',
  EQUITY: 'bg-purple-100 text-purple-700',
  INCOME: 'bg-green-100 text-green-700',
  EXPENSE: 'bg-orange-100 text-orange-700',
};

const schema = z.object({
  code: z.string().min(1),
  name: z.string().min(2),
  accountType: z.string().min(1),
  parentId: z.string().optional(),
  description: z.string().optional(),
  isGroup: z.boolean().optional(),
  allowsCostCenter: z.boolean().optional(),
  allowsProject: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

export default function CuentasPage() {
  const { company } = useAuthStore();
  const companyId = company?.id;
  const qc = useQueryClient();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const { data: accounts, isLoading } = useQuery({
    queryKey: ['accounts', companyId, search, typeFilter],
    queryFn: () => {
      const params = new URLSearchParams({ companyId: companyId! });
      if (search) params.set('search', search);
      if (typeFilter) params.set('type', typeFilter);
      return api.get(`/accounting/accounts?${params}`).then((r) => r.data);
    },
    enabled: !!companyId,
  });

  const { register, handleSubmit, setValue, reset, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post(`/accounting/accounts?companyId=${companyId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounts'] });
      toast.success('Cuenta creada');
      setShowDialog(false);
      reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error al crear'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<FormData> }) =>
      api.patch(`/accounting/accounts/${id}?companyId=${companyId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounts'] });
      toast.success('Cuenta actualizada');
      setShowDialog(false);
      setEditing(null);
      reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error al actualizar'),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/accounting/accounts/${id}?companyId=${companyId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounts'] });
      toast.success('Cuenta desactivada');
    },
  });

  const openCreate = () => {
    setEditing(null);
    reset({});
    setShowDialog(true);
  };

  const openEdit = (account: any) => {
    setEditing(account);
    reset({
      code: account.code,
      name: account.name,
      accountType: account.accountType,
      description: account.description ?? '',
    });
    setShowDialog(true);
  };

  const onSubmit = (data: FormData) => {
    if (editing) {
      updateMutation.mutate({ id: editing.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar cuenta..."
              className="pl-8 w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Todos los tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todos</SelectItem>
              {ACCOUNT_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={openCreate} size="sm" className="bg-orange-500 hover:bg-orange-600">
          <Plus className="h-4 w-4 mr-1" /> Nueva cuenta
        </Button>
      </div>

      <div className="rounded-lg border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-32">Código</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead className="w-28">Tipo</TableHead>
              <TableHead className="w-16 text-center">Niv.</TableHead>
              <TableHead className="w-16 text-center">Grupo</TableHead>
              <TableHead className="w-20 text-center">Estado</TableHead>
              <TableHead className="w-20"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <TableCell key={j}><div className="h-4 bg-gray-100 rounded animate-pulse" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : accounts?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-400 py-8">
                  Sin cuentas registradas
                </TableCell>
              </TableRow>
            ) : (
              accounts?.map((acc: any) => (
                <TableRow key={acc.id} className={!acc.isActive ? 'opacity-50' : ''}>
                  <TableCell className="font-mono text-sm">{acc.code}</TableCell>
                  <TableCell>
                    <span style={{ paddingLeft: `${(acc.level - 1) * 12}px` }}>
                      {acc.name}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={TYPE_COLORS[acc.accountType]}>
                      {ACCOUNT_TYPES.find((t) => t.value === acc.accountType)?.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center text-sm text-gray-500">{acc.level}</TableCell>
                  <TableCell className="text-center text-sm">
                    {acc.isGroup ? '✓' : ''}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={acc.isActive ? 'secondary' : 'outline'} className={acc.isActive ? 'bg-green-100 text-green-700' : 'text-gray-400'}>
                      {acc.isActive ? 'Activa' : 'Inactiva'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(acc)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      {acc.isActive && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-red-500 hover:text-red-700"
                          onClick={() => deactivateMutation.mutate(acc.id)}
                        >
                          <PowerOff className="h-3.5 w-3.5" />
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar cuenta' : 'Nueva cuenta contable'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            {!editing && (
              <div className="space-y-1">
                <Label>Código</Label>
                <Input placeholder="1.1.01.001" {...register('code')} />
                {errors.code && <p className="text-xs text-red-500">Requerido</p>}
              </div>
            )}
            <div className="space-y-1">
              <Label>Nombre</Label>
              <Input placeholder="Nombre de la cuenta" {...register('name')} />
              {errors.name && <p className="text-xs text-red-500">Requerido</p>}
            </div>
            {!editing && (
              <div className="space-y-1">
                <Label>Tipo</Label>
                <Select onValueChange={(v) => setValue('accountType', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {ACCOUNT_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-1">
              <Label>Descripción (opcional)</Label>
              <Input placeholder="Descripción" {...register('description')} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-orange-500 hover:bg-orange-600"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editing ? 'Guardar' : 'Crear'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
