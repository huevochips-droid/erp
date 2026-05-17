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

const MATERIAL_TYPES: Record<string, string> = {
  ROH:   'Materia Prima',
  SEMI:  'Semielaborado',
  FERT:  'Producto Terminado',
  NLAG:  'No Inventariable',
  VERP:  'Material Embalaje',
};

export default function MaterialesPage() {
  const { company } = useAuthStore();
  const companyId = company?.id;
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const [form, setForm] = useState({
    code: '', name: '', description: '', materialType: 'ROH',
    unitOfMeasure: 'UN', standardCost: '', accountCode: '',
    minStock: '', maxStock: '',
  });

  const { data: materials, isLoading } = useQuery({
    queryKey: ['materials', companyId, search],
    queryFn: () => {
      const params = new URLSearchParams({ companyId: companyId! });
      if (search) params.set('search', search);
      return api.get(`/inventory/materials?${params}`).then((r) => r.data);
    },
    enabled: !!companyId,
  });

  const saveMutation = useMutation({
    mutationFn: (data: any) =>
      editing
        ? api.patch(`/inventory/materials/${editing.id}?companyId=${companyId}`, data)
        : api.post(`/inventory/materials?companyId=${companyId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['materials'] });
      toast.success(editing ? 'Material actualizado' : 'Material creado');
      setShowDialog(false);
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/inventory/materials/${id}?companyId=${companyId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['materials'] });
      toast.success('Material desactivado');
    },
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ code: '', name: '', description: '', materialType: 'ROH', unitOfMeasure: 'UN', standardCost: '', accountCode: '', minStock: '', maxStock: '' });
    setShowDialog(true);
  };

  const openEdit = (m: any) => {
    setEditing(m);
    setForm({
      code: m.code, name: m.name, description: m.description ?? '',
      materialType: m.materialType, unitOfMeasure: m.unitOfMeasure,
      standardCost: m.standardCost ?? '', accountCode: m.accountCode ?? '',
      minStock: m.minStock ?? '', maxStock: m.maxStock ?? '',
    });
    setShowDialog(true);
  };

  const list = Array.isArray(materials) ? materials : (materials?.data ?? []);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Input
          placeholder="Buscar material..."
          className="w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="text-sm text-gray-400 ml-auto">{list.length} materiales</span>
        <Button onClick={openCreate} size="sm" className="bg-orange-500 hover:bg-orange-600">
          <Plus className="h-4 w-4 mr-1" /> Nuevo
        </Button>
      </div>

      <div className="rounded-lg border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-28">Código</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead className="w-32">Tipo</TableHead>
              <TableHead className="w-20">UOM</TableHead>
              <TableHead className="w-32 text-right">Costo estándar</TableHead>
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
              <TableRow><TableCell colSpan={7} className="text-center text-gray-400 py-8">Sin materiales registrados</TableCell></TableRow>
            ) : (
              list.map((m: any) => (
                <TableRow key={m.id}>
                  <TableCell className="font-mono text-sm font-medium">{m.code}</TableCell>
                  <TableCell className="text-sm">
                    <div className="font-medium">{m.name}</div>
                    {m.description && <div className="text-xs text-gray-400">{m.description}</div>}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {MATERIAL_TYPES[m.materialType] ?? m.materialType}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm font-mono">{m.unitOfMeasure}</TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {m.standardCost ? formatCLP(m.standardCost) : '—'}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-gray-500">{m.accountCode ?? '—'}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(m)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost" size="icon" className="h-7 w-7 text-red-500"
                        onClick={() => deleteMutation.mutate(m.id)}
                        disabled={deleteMutation.isPending}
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
            <DialogTitle>{editing ? 'Editar material' : 'Nuevo material'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Código</Label>
              <Input value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} disabled={!!editing} placeholder="MAT-001" />
            </div>
            <div className="space-y-1">
              <Label>Tipo</Label>
              <Select value={form.materialType} onValueChange={(v) => setForm((f) => ({ ...f, materialType: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(MATERIAL_TYPES).map(([v, l]) => (
                    <SelectItem key={v} value={v}>{l}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Nombre</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Cemento Portland 25kg" />
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Descripción</Label>
              <Input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>Unidad medida</Label>
              <Select value={form.unitOfMeasure} onValueChange={(v) => setForm((f) => ({ ...f, unitOfMeasure: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['UN', 'KG', 'M', 'M2', 'M3', 'LT', 'GL', 'SAC', 'HRS'].map((u) => (
                    <SelectItem key={u} value={u}>{u}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Costo estándar (CLP)</Label>
              <Input type="number" value={form.standardCost} onChange={(e) => setForm((f) => ({ ...f, standardCost: e.target.value }))} placeholder="0" />
            </div>
            <div className="space-y-1">
              <Label>Stock mínimo</Label>
              <Input type="number" value={form.minStock} onChange={(e) => setForm((f) => ({ ...f, minStock: e.target.value }))} placeholder="0" />
            </div>
            <div className="space-y-1">
              <Label>Stock máximo</Label>
              <Input type="number" value={form.maxStock} onChange={(e) => setForm((f) => ({ ...f, maxStock: e.target.value }))} placeholder="0" />
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Cuenta contable (opcional)</Label>
              <Input value={form.accountCode} onChange={(e) => setForm((f) => ({ ...f, accountCode: e.target.value }))} placeholder="1.1.05.001" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>Cancelar</Button>
            <Button
              className="bg-orange-500 hover:bg-orange-600"
              onClick={() => saveMutation.mutate({
                ...form,
                standardCost: form.standardCost ? Number(form.standardCost) : undefined,
                minStock: form.minStock ? Number(form.minStock) : undefined,
                maxStock: form.maxStock ? Number(form.maxStock) : undefined,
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
