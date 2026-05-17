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
import { Pencil } from 'lucide-react';

const MODULE_COLORS: Record<string, string> = {
  PURCHASES: 'bg-blue-100 text-blue-700',
  PAYROLL:   'bg-green-100 text-green-700',
  INVENTORY: 'bg-purple-100 text-purple-700',
};

export default function CuentasCustomizingPage() {
  const { company } = useAuthStore();
  const companyId = company?.id;
  const qc = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({
    module: 'PURCHASES', transactionType: '', accountCode: '', description: '',
  });

  const { data: rules, isLoading } = useQuery({
    queryKey: ['account-rules', companyId],
    queryFn: () => api.get(`/customizing/account-rules?companyId=${companyId}`).then((r) => r.data),
    enabled: !!companyId,
  });

  const saveMutation = useMutation({
    mutationFn: (data: any) =>
      api.post(`/customizing/account-rules?companyId=${companyId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['account-rules'] });
      toast.success('Regla guardada');
      setShowDialog(false);
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error'),
  });

  const openEdit = (rule: any) => {
    setEditing(rule);
    setForm({
      module: rule.module,
      transactionType: rule.transactionType,
      accountCode: rule.accountCode,
      description: rule.description ?? '',
    });
    setShowDialog(true);
  };

  const list: any[] = Array.isArray(rules) ? rules : [];
  const grouped = list.reduce((acc: Record<string, any[]>, r) => {
    if (!acc[r.module]) acc[r.module] = [];
    acc[r.module].push(r);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">
        Configuración de cuentas contables para determinación automática por módulo.
        Estas reglas reemplazan el hardcoding y permiten adaptar el ERP a cualquier plan de cuentas.
      </p>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-8" />)}
        </div>
      ) : (
        Object.entries(grouped).map(([module, moduleRules]) => (
          <div key={module} className="rounded-lg border bg-white overflow-hidden">
            <div className="px-4 py-2 bg-gray-50 border-b flex items-center gap-2">
              <Badge className={MODULE_COLORS[module] ?? 'bg-gray-100 text-gray-700'}>
                {module}
              </Badge>
              <span className="text-sm text-gray-500">{moduleRules.length} reglas</span>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50">
                  <TableHead>Tipo de transacción</TableHead>
                  <TableHead className="w-36">Código cuenta</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead className="w-16"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {moduleRules.map((rule: any) => (
                  <TableRow key={rule.id}>
                    <TableCell className="font-mono text-sm">{rule.transactionType}</TableCell>
                    <TableCell className="font-mono text-sm font-medium text-orange-600">
                      {rule.accountCode}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">{rule.description ?? '—'}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(rule)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ))
      )}

      {list.length === 0 && !isLoading && (
        <div className="text-center py-12 text-gray-400">
          <p>Sin reglas de determinación configuradas.</p>
        </div>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar regla de determinación</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Módulo</Label>
                <Input value={form.module} disabled className="font-mono" />
              </div>
              <div className="space-y-1">
                <Label>Tipo transacción</Label>
                <Input value={form.transactionType} disabled className="font-mono text-xs" />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Código de cuenta</Label>
              <Input
                value={form.accountCode}
                onChange={(e) => setForm((f) => ({ ...f, accountCode: e.target.value }))}
                placeholder="1.1.03.001"
                className="font-mono"
              />
              <p className="text-xs text-gray-400">Debe existir en el plan de cuentas de la empresa</p>
            </div>
            <div className="space-y-1">
              <Label>Descripción</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>Cancelar</Button>
            <Button
              className="bg-orange-500 hover:bg-orange-600"
              onClick={() => saveMutation.mutate(form)}
              disabled={saveMutation.isPending}
            >
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
