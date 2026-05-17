'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatCLP } from '@/lib/format';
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
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Plus, Pencil, UserMinus } from 'lucide-react';

const AFP_OPTIONS = [
  { value: 'CAPITAL', label: 'Capital (11.44%)' },
  { value: 'CUPRUM', label: 'Cuprum (11.44%)' },
  { value: 'HABITAT', label: 'Habitat (11.27%)' },
  { value: 'PLANVITAL', label: 'Planvital (11.44%)' },
  { value: 'PROVIDA', label: 'Provida (11.94%)' },
  { value: 'MODELO', label: 'Modelo (10.58%)' },
  { value: 'UNO', label: 'Uno (10.49%)' },
];

const AFP_RATES: Record<string, number> = {
  CAPITAL: 0.1144, CUPRUM: 0.1144, HABITAT: 0.1127,
  PLANVITAL: 0.1144, PROVIDA: 0.1194, MODELO: 0.1058, UNO: 0.1049,
};

const schema = z.object({
  rut: z.string().min(9),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email().optional().or(z.literal('')),
  contractType: z.string().min(1),
  department: z.string().optional(),
  position: z.string().optional(),
  baseSalary: z.coerce.number().min(0),
  startDate: z.string().min(1),
  afpCode: z.string().min(1),
  healthRate: z.coerce.number().default(0.07),
  colacion: z.coerce.number().default(0),
  movilizacion: z.coerce.number().default(0),
});

type FormData = z.infer<typeof schema>;

export default function EmpleadosPage() {
  const { company } = useAuthStore();
  const companyId = company?.id;
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [showTerminate, setShowTerminate] = useState<string | null>(null);

  const { data: employees, isLoading } = useQuery({
    queryKey: ['employees', companyId, search],
    queryFn: () => {
      const params = new URLSearchParams({ companyId: companyId! });
      if (search) params.set('search', search);
      return api.get(`/payroll/employees?${params}`).then((r) => r.data);
    },
    enabled: !!companyId,
  });

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { healthRate: 0.07, colacion: 0, movilizacion: 0 },
  });

  const afpCode = watch('afpCode');

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post(`/payroll/employees?companyId=${companyId}`, {
        ...data,
        companyId,
        afpRate: AFP_RATES[data.afpCode] ?? 0.1144,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employees'] });
      toast.success('Empleado creado');
      setShowDialog(false);
      reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error al crear'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<FormData> }) =>
      api.patch(`/payroll/employees/${id}?companyId=${companyId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employees'] });
      toast.success('Empleado actualizado');
      setShowDialog(false);
      setEditing(null);
      reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? 'Error'),
  });

  const terminateMutation = useMutation({
    mutationFn: (id: string) =>
      api.post(`/payroll/employees/${id}/terminate?companyId=${companyId}`, {
        terminationDate: new Date().toISOString().split('T')[0],
        reason: 'Término de contrato',
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employees'] });
      toast.success('Empleado desvinculado');
      setShowTerminate(null);
    },
  });

  const openCreate = () => { setEditing(null); reset({ healthRate: 0.07, colacion: 0, movilizacion: 0 }); setShowDialog(true); };
  const openEdit = (e: any) => {
    setEditing(e);
    reset({
      rut: e.rut, firstName: e.firstName, lastName: e.lastName,
      email: e.email ?? '', contractType: e.contractType,
      department: e.department ?? '', position: e.position ?? '',
      baseSalary: e.baseSalary, startDate: e.startDate?.split('T')[0],
      afpCode: e.afpCode, healthRate: e.healthRate ?? 0.07,
      colacion: e.colacion ?? 0, movilizacion: e.movilizacion ?? 0,
    });
    setShowDialog(true);
  };

  const empList = Array.isArray(employees) ? employees : (employees?.data ?? []);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Input
          placeholder="Buscar empleado..."
          className="w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="text-sm text-gray-400 ml-auto">{empList.length} empleados</span>
        <Button onClick={openCreate} size="sm" className="bg-orange-500 hover:bg-orange-600">
          <Plus className="h-4 w-4 mr-1" /> Nuevo
        </Button>
      </div>

      <div className="rounded-lg border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-28">RUT</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead className="w-28">Contrato</TableHead>
              <TableHead className="w-28 text-right">Sueldo base</TableHead>
              <TableHead className="w-20">Estado</TableHead>
              <TableHead className="w-20"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>{Array.from({ length: 7 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4" /></TableCell>)}</TableRow>
              ))
            ) : empList.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center text-gray-400 py-8">Sin empleados registrados</TableCell></TableRow>
            ) : (
              empList.map((emp: any) => (
                <TableRow key={emp.id}>
                  <TableCell className="font-mono text-sm">{emp.rut}</TableCell>
                  <TableCell className="font-medium text-sm">{emp.firstName} {emp.lastName}</TableCell>
                  <TableCell className="text-sm text-gray-600">{emp.position ?? '—'}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {emp.contractType === 'INDEFINITE' ? 'Indefinido' : emp.contractType === 'FIXED_TERM' ? 'Plazo fijo' : 'Por obra'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">{formatCLP(emp.baseSalary)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={emp.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}>
                      {emp.isActive !== false ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(emp)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      {emp.isActive !== false && (
                        <Button
                          variant="ghost" size="icon" className="h-7 w-7 text-red-500"
                          onClick={() => setShowTerminate(emp.id)}
                        >
                          <UserMinus className="h-3.5 w-3.5" />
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
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar empleado' : 'Nuevo empleado'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit((d) => editing ? updateMutation.mutate({ id: editing.id, data: d }) : createMutation.mutate(d))} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>RUT</Label>
                <Input placeholder="12.345.678-9" {...register('rut')} disabled={!!editing} />
                {errors.rut && <p className="text-xs text-red-500">Requerido</p>}
              </div>
              <div className="space-y-1">
                <Label>Fecha inicio</Label>
                <Input type="date" {...register('startDate')} />
              </div>
              <div className="space-y-1">
                <Label>Nombres</Label>
                <Input placeholder="Juan" {...register('firstName')} />
              </div>
              <div className="space-y-1">
                <Label>Apellidos</Label>
                <Input placeholder="Pérez" {...register('lastName')} />
              </div>
              <div className="space-y-1 col-span-2">
                <Label>Email</Label>
                <Input type="email" placeholder="empleado@empresa.cl" {...register('email')} />
              </div>
              <div className="space-y-1">
                <Label>Tipo contrato</Label>
                <Select defaultValue={editing?.contractType} onValueChange={(v) => setValue('contractType', v)}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INDEFINITE">Indefinido</SelectItem>
                    <SelectItem value="FIXED_TERM">Plazo fijo</SelectItem>
                    <SelectItem value="PROJECT">Por obra</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>AFP</Label>
                <Select defaultValue={editing?.afpCode} onValueChange={(v) => setValue('afpCode', v)}>
                  <SelectTrigger><SelectValue placeholder="AFP" /></SelectTrigger>
                  <SelectContent>
                    {AFP_OPTIONS.map((a) => (
                      <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Departamento</Label>
                <Input placeholder="Obra / Administración" {...register('department')} />
              </div>
              <div className="space-y-1">
                <Label>Cargo</Label>
                <Input placeholder="Maestro primera" {...register('position')} />
              </div>
              <div className="space-y-1 col-span-2">
                <Label>Sueldo base (CLP)</Label>
                <Input type="number" placeholder="500000" {...register('baseSalary')} />
              </div>
              <div className="space-y-1">
                <Label>Colación (CLP)</Label>
                <Input type="number" placeholder="0" {...register('colacion')} />
              </div>
              <div className="space-y-1">
                <Label>Movilización (CLP)</Label>
                <Input type="number" placeholder="0" {...register('movilizacion')} />
              </div>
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

      <Dialog open={!!showTerminate} onOpenChange={() => setShowTerminate(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Desvincular empleado</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            ¿Confirmas el término del contrato? Se registrará la fecha de hoy como fecha de término.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTerminate(null)}>Cancelar</Button>
            <Button
              variant="destructive"
              onClick={() => showTerminate && terminateMutation.mutate(showTerminate)}
              disabled={terminateMutation.isPending}
            >
              Desvincular
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
