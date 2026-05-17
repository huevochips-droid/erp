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
import { Plus, Pencil } from 'lucide-react';

const schema = z.object({
  rut: z.string().min(9),
  name: z.string().min(2),
  tradeName: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  paymentTermsDays: z.coerce.number().int().min(0).optional(),
});

type FormData = z.infer<typeof schema>;

export default function ProveedoresPage() {
  const { company } = useAuthStore();
  const companyId = company?.id;
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const { data: suppliers, isLoading } = useQuery({
    queryKey: ['suppliers', companyId, search],
    queryFn: () => {
      const params = new URLSearchParams({ companyId: companyId! });
      if (search) params.set('search', search);
      return api.get(`/purchases/suppliers?${params}`).then((r) => r.data);
    },
    enabled: !!companyId,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post(`/purchases/suppliers?companyId=${companyId}`, { ...data, companyId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['suppliers'] });
      toast.success('Proveedor creado');
      setShowDialog(false);
      reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error al crear'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<FormData> }) =>
      api.patch(`/purchases/suppliers/${id}?companyId=${companyId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['suppliers'] });
      toast.success('Proveedor actualizado');
      setShowDialog(false);
      setEditing(null);
      reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error al actualizar'),
  });

  const openCreate = () => { setEditing(null); reset({}); setShowDialog(true); };
  const openEdit = (s: any) => {
    setEditing(s);
    reset({ rut: s.rut, name: s.name, tradeName: s.tradeName ?? '', email: s.email ?? '', phone: s.phone ?? '', address: s.address ?? '', paymentTermsDays: s.paymentTermsDays ?? 30 });
    setShowDialog(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Input
          placeholder="Buscar proveedor..."
          className="w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="text-sm text-gray-400 ml-auto">{suppliers?.length ?? 0} proveedores</span>
        <Button onClick={openCreate} size="sm" className="bg-orange-500 hover:bg-orange-600">
          <Plus className="h-4 w-4 mr-1" /> Nuevo
        </Button>
      </div>

      <div className="rounded-lg border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-32">RUT</TableHead>
              <TableHead>Nombre / Razón Social</TableHead>
              <TableHead>Correo</TableHead>
              <TableHead className="w-28">Plazo pago</TableHead>
              <TableHead className="w-20">Estado</TableHead>
              <TableHead className="w-16"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>{Array.from({ length: 6 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4" /></TableCell>)}</TableRow>
              ))
            ) : !suppliers?.length ? (
              <TableRow><TableCell colSpan={6} className="text-center text-gray-400 py-8">Sin proveedores</TableCell></TableRow>
            ) : (
              suppliers.map((s: any) => (
                <TableRow key={s.id}>
                  <TableCell className="font-mono text-sm">{s.rut}</TableCell>
                  <TableCell>
                    <div className="font-medium text-sm">{s.name}</div>
                    {s.tradeName && <div className="text-xs text-gray-500">{s.tradeName}</div>}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">{s.email ?? '—'}</TableCell>
                  <TableCell className="text-sm">{s.paymentTermsDays ?? 30} días</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={s.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}>
                      {s.isActive ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(s)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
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
            <DialogTitle>{editing ? 'Editar proveedor' : 'Nuevo proveedor'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit((d) => editing ? updateMutation.mutate({ id: editing.id, data: d }) : createMutation.mutate(d))} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>RUT</Label>
                <Input placeholder="77.777.777-7" {...register('rut')} disabled={!!editing} />
                {errors.rut && <p className="text-xs text-red-500">RUT inválido</p>}
              </div>
              <div className="space-y-1">
                <Label>Plazo pago (días)</Label>
                <Input type="number" placeholder="30" {...register('paymentTermsDays')} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Razón Social</Label>
              <Input placeholder="Empresa S.A." {...register('name')} />
              {errors.name && <p className="text-xs text-red-500">Requerido</p>}
            </div>
            <div className="space-y-1">
              <Label>Nombre de fantasía</Label>
              <Input placeholder="Nombre comercial" {...register('tradeName')} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Email</Label>
                <Input type="email" placeholder="proveedor@empresa.cl" {...register('email')} />
              </div>
              <div className="space-y-1">
                <Label>Teléfono</Label>
                <Input placeholder="+56912345678" {...register('phone')} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Dirección</Label>
              <Input placeholder="Av. Principal 123" {...register('address')} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Cancelar</Button>
              <Button type="submit" className="bg-orange-500 hover:bg-orange-600" disabled={createMutation.isPending || updateMutation.isPending}>
                {editing ? 'Guardar' : 'Crear'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
