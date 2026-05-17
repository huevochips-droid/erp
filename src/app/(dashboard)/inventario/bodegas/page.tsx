'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Pencil } from 'lucide-react';

export default function BodegasPage() {
  const { company } = useAuthStore();
  const companyId = company?.id;
  const qc = useQueryClient();
  const [showWarehouseDialog, setShowWarehouseDialog] = useState(false);
  const [showLcDialog, setShowLcDialog] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<any>(null);

  const [wForm, setWForm] = useState({ code: '', name: '', address: '', warehouseType: 'GENERAL' });
  const [lcForm, setLcForm] = useState({ code: '', name: '', address: '', region: '' });

  const { data: warehouses, isLoading: wLoading } = useQuery({
    queryKey: ['warehouses', companyId],
    queryFn: () => api.get(`/inventory/warehouses?companyId=${companyId}`).then((r) => r.data),
    enabled: !!companyId,
  });

  const { data: logisticCenters, isLoading: lcLoading } = useQuery({
    queryKey: ['logistic-centers', companyId],
    queryFn: () => api.get(`/inventory/logistic-centers?companyId=${companyId}`).then((r) => r.data),
    enabled: !!companyId,
  });

  const warehouseMutation = useMutation({
    mutationFn: (data: any) =>
      editingWarehouse
        ? api.patch(`/inventory/warehouses/${editingWarehouse.id}?companyId=${companyId}`, data)
        : api.post(`/inventory/warehouses?companyId=${companyId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['warehouses'] });
      toast.success('Bodega guardada');
      setShowWarehouseDialog(false);
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error'),
  });

  const lcMutation = useMutation({
    mutationFn: (data: any) => api.post(`/inventory/logistic-centers?companyId=${companyId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['logistic-centers'] });
      toast.success('Centro logístico creado');
      setShowLcDialog(false);
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error'),
  });

  const wList = Array.isArray(warehouses) ? warehouses : [];
  const lcList = Array.isArray(logisticCenters) ? logisticCenters : [];

  const REGIONS = [
    'Región Metropolitana', 'Región de Valparaíso', 'Región del Biobío',
    'Región de La Araucanía', 'Región de Los Lagos', 'Región de Antofagasta',
    'Región de Atacama', 'Región de Coquimbo', "Región de O'Higgins",
    'Región del Maule', 'Región de Los Ríos', 'Región de Arica y Parinacota',
    'Región de Tarapacá', 'Región de Aysén', 'Región de Magallanes',
    'Región de Ñuble',
  ];

  return (
    <div className="space-y-4">
      <Tabs defaultValue="bodegas">
        <TabsList>
          <TabsTrigger value="bodegas">Bodegas</TabsTrigger>
          <TabsTrigger value="centros">Centros Logísticos</TabsTrigger>
        </TabsList>

        <TabsContent value="bodegas" className="space-y-4 mt-4">
          <div className="flex justify-end">
            <Button
              size="sm" className="bg-orange-500 hover:bg-orange-600"
              onClick={() => { setEditingWarehouse(null); setWForm({ code: '', name: '', address: '', warehouseType: 'GENERAL' }); setShowWarehouseDialog(true); }}
            >
              <Plus className="h-4 w-4 mr-1" /> Nueva bodega
            </Button>
          </div>

          <div className="rounded-lg border bg-white overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="w-24">Código</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Dirección</TableHead>
                  <TableHead className="w-32">Tipo</TableHead>
                  <TableHead className="w-20">Estado</TableHead>
                  <TableHead className="w-16"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {wLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 6 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4" /></TableCell>)}</TableRow>
                  ))
                ) : wList.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center text-gray-400 py-8">Sin bodegas registradas</TableCell></TableRow>
                ) : (
                  wList.map((w: any) => (
                    <TableRow key={w.id}>
                      <TableCell className="font-mono text-sm font-medium">{w.code}</TableCell>
                      <TableCell className="text-sm font-medium">{w.name}</TableCell>
                      <TableCell className="text-sm text-gray-500">{w.address ?? '—'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {w.warehouseType === 'GENERAL' ? 'General' : w.warehouseType === 'OBRA' ? 'Obra' : 'Consignación'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={w.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}>
                          {w.isActive ? 'Activa' : 'Inactiva'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-7 w-7"
                          onClick={() => { setEditingWarehouse(w); setWForm({ code: w.code, name: w.name, address: w.address ?? '', warehouseType: w.warehouseType }); setShowWarehouseDialog(true); }}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="centros" className="space-y-4 mt-4">
          <div className="flex justify-end">
            <Button
              size="sm" className="bg-orange-500 hover:bg-orange-600"
              onClick={() => { setLcForm({ code: '', name: '', address: '', region: '' }); setShowLcDialog(true); }}
            >
              <Plus className="h-4 w-4 mr-1" /> Nuevo centro
            </Button>
          </div>

          <div className="rounded-lg border bg-white overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="w-24">Código</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Dirección</TableHead>
                  <TableHead>Región</TableHead>
                  <TableHead className="w-20">Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lcLoading ? (
                  Array.from({ length: 2 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 5 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4" /></TableCell>)}</TableRow>
                  ))
                ) : lcList.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center text-gray-400 py-8">Sin centros logísticos</TableCell></TableRow>
                ) : (
                  lcList.map((lc: any) => (
                    <TableRow key={lc.id}>
                      <TableCell className="font-mono text-sm font-medium">{lc.code}</TableCell>
                      <TableCell className="text-sm font-medium">{lc.name}</TableCell>
                      <TableCell className="text-sm text-gray-500">{lc.address ?? '—'}</TableCell>
                      <TableCell className="text-sm text-gray-500">{lc.region ?? '—'}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={lc.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}>
                          {lc.isActive ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      {/* Warehouse Dialog */}
      <Dialog open={showWarehouseDialog} onOpenChange={setShowWarehouseDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingWarehouse ? 'Editar bodega' : 'Nueva bodega'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Código</Label>
              <Input value={wForm.code} onChange={(e) => setWForm((f) => ({ ...f, code: e.target.value }))} disabled={!!editingWarehouse} placeholder="BD-01" />
            </div>
            <div className="space-y-1">
              <Label>Tipo</Label>
              <Select value={wForm.warehouseType} onValueChange={(v) => setWForm((f) => ({ ...f, warehouseType: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="GENERAL">General</SelectItem>
                  <SelectItem value="OBRA">Obra</SelectItem>
                  <SelectItem value="CONSIGNACION">Consignación</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Nombre</Label>
              <Input value={wForm.name} onChange={(e) => setWForm((f) => ({ ...f, name: e.target.value }))} placeholder="Bodega Central" />
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Dirección</Label>
              <Input value={wForm.address} onChange={(e) => setWForm((f) => ({ ...f, address: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowWarehouseDialog(false)}>Cancelar</Button>
            <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => warehouseMutation.mutate(wForm)} disabled={warehouseMutation.isPending}>
              {editingWarehouse ? 'Guardar' : 'Crear'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* LogisticCenter Dialog */}
      <Dialog open={showLcDialog} onOpenChange={setShowLcDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nuevo centro logístico</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Código</Label>
              <Input value={lcForm.code} onChange={(e) => setLcForm((f) => ({ ...f, code: e.target.value }))} placeholder="CL-01" />
            </div>
            <div className="space-y-1">
              <Label>Región</Label>
              <Select value={lcForm.region} onValueChange={(v) => setLcForm((f) => ({ ...f, region: v }))}>
                <SelectTrigger><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                <SelectContent>
                  {REGIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Nombre</Label>
              <Input value={lcForm.name} onChange={(e) => setLcForm((f) => ({ ...f, name: e.target.value }))} placeholder="Santiago Norte" />
            </div>
            <div className="space-y-1 col-span-2">
              <Label>Dirección</Label>
              <Input value={lcForm.address} onChange={(e) => setLcForm((f) => ({ ...f, address: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowLcDialog(false)}>Cancelar</Button>
            <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => lcMutation.mutate(lcForm)} disabled={lcMutation.isPending}>
              Crear
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
