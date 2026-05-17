'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatCLP, formatDate } from '@/lib/format';
import { toast } from 'sonner';
import { useForm, useFieldArray } from 'react-hook-form';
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
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Plus, BookCheck, CreditCard, XCircle, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';

const STATUS_STYLES: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  POSTED: 'bg-green-100 text-green-700',
  PAID: 'bg-blue-100 text-blue-700',
  CANCELLED: 'bg-red-100 text-red-600',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pendiente',
  POSTED: 'Contabilizada',
  PAID: 'Pagada',
  CANCELLED: 'Anulada',
};

const lineSchema = z.object({
  description: z.string().min(1),
  netAmount: z.coerce.number().min(0),
  accountCode: z.string().min(1),
});

const schema = z.object({
  supplierId: z.string().min(1),
  documentType: z.string().min(1),
  folio: z.string().min(1),
  invoiceDate: z.string().min(1),
  dueDate: z.string().optional(),
  projectId: z.string().optional(),
  lines: z.array(lineSchema).min(1),
});

type FormData = z.infer<typeof schema>;

export default function FacturasPage() {
  const { company } = useAuthStore();
  const companyId = company?.id;
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [showDialog, setShowDialog] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['invoices', companyId, page, statusFilter],
    queryFn: () => {
      const params = new URLSearchParams({ companyId: companyId!, page: String(page), limit: '20' });
      if (statusFilter) params.set('status', statusFilter);
      return api.get(`/purchases/invoices?${params}`).then((r) => r.data);
    },
    enabled: !!companyId,
  });

  const { data: suppliers } = useQuery({
    queryKey: ['suppliers-all', companyId],
    queryFn: () =>
      api.get(`/purchases/suppliers?companyId=${companyId}`).then((r) => r.data),
    enabled: !!companyId,
  });

  const { data: companyDetails } = useQuery({
    queryKey: ['company-details', companyId],
    queryFn: () => api.get(`/customizing/company?companyId=${companyId}`).then((r) => r.data),
    enabled: !!companyId,
  });

  const { data: projectsData } = useQuery({
    queryKey: ['projects-select', companyId],
    queryFn: () => api.get(`/projects?companyId=${companyId}&limit=200`).then((r) => r.data),
    enabled: !!companyId,
  });

  const { data: accounts } = useQuery({
    queryKey: ['accounts-expense', companyId],
    queryFn: () =>
      api.get(`/accounting/accounts?companyId=${companyId}&type=EXPENSE`).then((r) => r.data),
    enabled: !!companyId,
  });

  const { register, handleSubmit, setValue, watch, control, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { lines: [{ description: '', netAmount: 0, accountCode: '' }] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'lines' });

  const lines = watch('lines');
  const totalNet = lines?.reduce((s, l) => s + (Number(l.netAmount) || 0), 0) ?? 0;
  const totalTax = totalNet * 0.19;
  const totalAmount = totalNet + totalTax;

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post(`/purchases/invoices?companyId=${companyId}`, { ...data, companyId, taxRate: 0.19 }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoices'] });
      toast.success('Factura registrada');
      setShowDialog(false);
      reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error'),
  });

  const postMutation = useMutation({
    mutationFn: (id: string) =>
      api.post(`/purchases/invoices/${id}/post?companyId=${companyId}`, { companyId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['invoices'] }); toast.success('Factura contabilizada'); },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error'),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) =>
      api.post(`/purchases/invoices/${id}/cancel?companyId=${companyId}`, { companyId, reason: 'Anulación manual' }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['invoices'] }); toast.success('Factura anulada'); },
  });

  const invoices = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 20);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Todos los estados" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Todos</SelectItem>
            {Object.entries(STATUS_LABELS).map(([v, l]) => (
              <SelectItem key={v} value={v}>{l}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-sm text-gray-400 ml-auto">{total} facturas</span>
        <Button onClick={() => setShowDialog(true)} size="sm" className="bg-orange-500 hover:bg-orange-600">
          <Plus className="h-4 w-4 mr-1" /> Ingresar factura
        </Button>
      </div>

      <div className="rounded-lg border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Proveedor</TableHead>
              <TableHead className="w-24">Tipo</TableHead>
              <TableHead className="w-20">Folio</TableHead>
              <TableHead className="w-28">Fecha</TableHead>
              <TableHead className="w-28 text-right">Neto</TableHead>
              <TableHead className="w-28 text-right">IVA</TableHead>
              <TableHead className="w-28 text-right">Total</TableHead>
              <TableHead className="w-28">Estado</TableHead>
              <TableHead className="w-24"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>{Array.from({ length: 9 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4" /></TableCell>)}</TableRow>
              ))
            ) : invoices.length === 0 ? (
              <TableRow><TableCell colSpan={9} className="text-center text-gray-400 py-8">Sin facturas</TableCell></TableRow>
            ) : (
              invoices.map((inv: any) => (
                <TableRow key={inv.id}>
                  <TableCell className="text-sm font-medium">{inv.supplier?.name ?? '—'}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{inv.documentType}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{inv.folio}</TableCell>
                  <TableCell className="text-sm">{formatDate(inv.invoiceDate)}</TableCell>
                  <TableCell className="text-right font-mono text-sm">{formatCLP(inv.netAmount)}</TableCell>
                  <TableCell className="text-right font-mono text-sm">{formatCLP(inv.taxAmount)}</TableCell>
                  <TableCell className="text-right font-mono text-sm font-medium">{formatCLP(inv.totalAmount)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={STATUS_STYLES[inv.status]}>
                      {STATUS_LABELS[inv.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {inv.status === 'PENDING' && (
                        <Button
                          variant="ghost" size="icon" className="h-7 w-7 text-green-600"
                          title="Contabilizar"
                          onClick={() => postMutation.mutate(inv.id)}
                        >
                          <BookCheck className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {inv.status !== 'CANCELLED' && inv.status !== 'PAID' && (
                        <Button
                          variant="ghost" size="icon" className="h-7 w-7 text-red-500"
                          title="Anular"
                          onClick={() => cancelMutation.mutate(inv.id)}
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

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-gray-600">Página {page} de {totalPages}</span>
          <Button variant="outline" size="icon" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Ingresar factura de compra</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={handleSubmit((d) => {
              if (companyDetails?.template === 'construccion' && !d.projectId) {
                toast.error('Proyecto requerido para empresas con template construcción');
                return;
              }
              createMutation.mutate(d);
            })}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1 col-span-2">
                <Label>Proveedor</Label>
                <Select onValueChange={(v) => setValue('supplierId', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar proveedor" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers?.map((s: any) => (
                      <SelectItem key={s.id} value={s.id}>{s.name} ({s.rut})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.supplierId && <p className="text-xs text-red-500">Requerido</p>}
              </div>
              <div className="space-y-1">
                <Label>Tipo documento</Label>
                <Select onValueChange={(v) => setValue('documentType', v)}>
                  <SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FACTURA">Factura</SelectItem>
                    <SelectItem value="BOLETA">Boleta</SelectItem>
                    <SelectItem value="NOTA_CREDITO">Nota de Crédito</SelectItem>
                    <SelectItem value="NOTA_DEBITO">Nota de Débito</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Folio</Label>
                <Input placeholder="123456" {...register('folio')} />
              </div>
              <div className="space-y-1">
                <Label>Fecha factura</Label>
                <Input type="date" {...register('invoiceDate')} />
              </div>
              <div className="space-y-1">
                <Label>Fecha vencimiento</Label>
                <Input type="date" {...register('dueDate')} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Líneas de detalle</Label>
                <Button
                  type="button" variant="outline" size="sm"
                  onClick={() => append({ description: '', netAmount: 0, accountCode: '' })}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Agregar línea
                </Button>
              </div>
              {/* Project select: required for construction template */}
              <div className="space-y-1">
                <Label>Obra / Proyecto {companyDetails?.template === 'construccion' ? <span className="text-red-500">*</span> : null}</Label>
                <Select onValueChange={(v) => setValue('projectId', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar proyecto (opcional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">(Sin proyecto)</SelectItem>
                    {projectsData?.data?.map((p: any) => (
                      <SelectItem key={p.id} value={p.id}>{p.code} — {p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {companyDetails?.template === 'construccion' && !watch('projectId') && (
                  <p className="text-xs text-red-500">Proyecto requerido para empresas de construcción</p>
                )}
              </div>
              <div className="space-y-2">
                {fields.map((field, idx) => (
                  <div key={field.id} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-4 space-y-1">
                      {idx === 0 && <Label className="text-xs">Descripción</Label>}
                      <Input placeholder="Materiales" {...register(`lines.${idx}.description`)} />
                    </div>
                    <div className="col-span-3 space-y-1">
                      {idx === 0 && <Label className="text-xs">Cuenta contable</Label>}
                      <Select onValueChange={(v) => setValue(`lines.${idx}.accountCode`, v)}>
                        <SelectTrigger className="text-xs">
                          <SelectValue placeholder="Cuenta" />
                        </SelectTrigger>
                        <SelectContent>
                          {accounts?.map((a: any) => (
                            <SelectItem key={a.id} value={a.code} className="text-xs">
                              {a.code} — {a.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-4 space-y-1">
                      {idx === 0 && <Label className="text-xs">Monto neto</Label>}
                      <Input type="number" placeholder="0" {...register(`lines.${idx}.netAmount`)} />
                    </div>
                    <div className="col-span-1">
                      {fields.length > 1 && (
                        <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-red-400" onClick={() => remove(idx)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg bg-gray-50 p-3 space-y-1 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Neto</span><span className="font-mono">{formatCLP(totalNet)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">IVA (19%)</span><span className="font-mono">{formatCLP(totalTax)}</span></div>
              <div className="flex justify-between font-semibold border-t pt-1 mt-1"><span>Total</span><span className="font-mono">{formatCLP(totalAmount)}</span></div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Cancelar</Button>
              <Button type="submit" className="bg-orange-500 hover:bg-orange-600" disabled={createMutation.isPending}>
                Registrar
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
