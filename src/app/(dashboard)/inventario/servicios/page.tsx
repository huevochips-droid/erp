'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatCLP } from '@/lib/format';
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
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const SERVICE_TYPES: Record<string, string> = {
  GENERAL:       'General',
  SUBCONTRATO:   'Subcontrato',
  PROFESIONAL:   'Honorarios',
  MANTENIMIENTO: 'Mantenimiento',
};

export default function ServiciosPage() {
  const { company } = useAuthStore();
  const companyId = company?.id;
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const [form, setForm] = useState({
    code: '', name: '', description: '', serviceType: 'GENERAL',
    unitOfMeasure: 'UN', standardPrice: '', accountCode: '', taxCode: '',
  });

  const { data: services, isLoading } = useQuery({
    queryKey: ['services', companyId, search],
    queryFn: () => {
      const params = new URLSearchParams({ companyId: companyId! });
      if (search) params.set('search', search);
      return api.get(`/inventory/services?${params}`).then((r) => r.data);
    },
    enabled: !!companyId,
  });

  const saveMutation = useMutation({
    mutationFn: (data: any) =>
      editing
        ? api.patch(`/inventory/services/${editing.id}?companyId=${companyId}`, data)
        : api.post(`/inventory/services?companyId=${companyId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['services'] });
      toast.success(editing ? 'Servicio actualizado' : 'Servicio creado');
      setShowDialog(false);
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error'),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ code: '', name: '', description: '', serviceType: 'GENERAL', unitOfMeasure: 'UN', standardPrice: '', accountCode: '', taxCode: '' });
    setShowDialog(true);
  };

  const openEdit = (s: any) => {
    setEditing(s);
    setForm({
      code: s.code, name: s.name, description: s.description ?? '',
      serviceType: s.serviceType, unitOfMeasure: s.unitOfMeasure,
      standardPrice: s.standardPrice ?? '', accountCode: s.accountCode ?? '',
      taxCode: s.taxCode ?? '',
    });
    setShowDialog(true);
  };

  const list = Array.isArray(services) ? services : (services?.data ?? []);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Input
          placeholder="Buscar servicio..."
          className="w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="text-sm text-gray-400 ml-auto">{list.length} servicios</span>
        <Button onClick={openCreate} size="sm" className="bg-orange-500 hover:bg-orange-600">
          <Plus className="h-4 w-4 mr-1" /> Nuevo
        </Button>
      </div>

      <div className="rounded-lg border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-28">Código</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead className="w-32">Tipo</TableHead>
              <TableHead className="w-20">UOM</TableHead>
              <TableHead className="w-32 text-right">Precio estándar</TableHead>
              <TableHead className="w-32">Cuenta</TableHead>
              <TableHead className="w-16"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>{Array.from({ length: 7 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4" /></TableCell>)}</TableRow>
              ))
            ) : list.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center text-gray-400 py-8">Sin servicios registrados</TableCell></TableRow>
            ) : (
              list.map((s: any) => (
                <TableRow key={s.id}>
                  <TableCell className="font-mono text-sm font-medium">{s.code}</TableCell>
                  <TableCell className="text-sm">
                    <div className="font-medium">{s.name}</div>
                    {s.description && <div className="text-xs text-gray-400">{s.description}</div>}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {SERVICE_TYPES[s.serviceType] ?? s.serviceType}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm font-mono">{s.unitOfMeasure}</TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {s.standardPrice ? formatCLP(s.standardPrice) : '—'}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-gray-500">{s.accountCode ?? '—'}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(s)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost" size="icon" className="h-7 w-7 text-red-500"
                        onClick={() => saveMutation.mutate({ isActive: false })}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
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
            <DialogTitle>{editing ? 'Editar servicio' : 'Nuevo servicio'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Código</Label>
              <Input value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} disabled={!!editing} placeholder="SRV-001" />
            </div>
            <div className="space-y-1">
              <Label>Tipo</Label>
              <Select value={form.serviceType} onValueChange={(v) => setForm((f) => ({ ...f, serviceType: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(SERVICE_TYPES).map(([v, l]) => (
                    <SelectItem key={v} value={v}>{l}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Nombre</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Instalación eléctrica" />
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Descripción</Label>
              <Input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>Unidad</Label>
              <Select value={form.unitOfMeasure} onValueChange={(v) => setForm((f) => ({ ...f, unitOfMeasure: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['UN', 'HRS', 'DÍA', 'M2', 'GL'].map((u) => (
                    <SelectItem key={u} value={u}>{u}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Precio estándar (CLP)</Label>
              <Input type="number" value={form.standardPrice} onChange={(e) => setForm((f) => ({ ...f, standardPrice: e.target.value }))} placeholder="0" />
            </div>
            <div className="space-y-1">
              <Label>Cuenta contable</Label>
              <Input value={form.accountCode} onChange={(e) => setForm((f) => ({ ...f, accountCode: e.target.value }))} placeholder="5.3.01.001" />
            </div>
            <div className="space-y-1">
              <Label>Código impuesto</Label>
              <Input value={form.taxCode} onChange={(e) => setForm((f) => ({ ...f, taxCode: e.target.value }))} placeholder="IVA" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>Cancelar</Button>
            <Button
              className="bg-orange-500 hover:bg-orange-600"
              onClick={() => saveMutation.mutate({
                ...form,
                standardPrice: form.standardPrice ? Number(form.standardPrice) : undefined,
              })}
              disabled={saveMutation.isPending}
            >
              {editing ? 'Guardar' : 'Crear'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
