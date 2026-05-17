'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatCLP, formatDate } from '@/lib/format';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';

const STATUS_STYLES: Record<string, string> = {
  POSTED: 'bg-green-100 text-green-700',
  DRAFT: 'bg-yellow-100 text-yellow-700',
  REVERSED: 'bg-red-100 text-red-700',
  VOID: 'bg-gray-100 text-gray-500',
};

const STATUS_LABELS: Record<string, string> = {
  POSTED: 'Contabilizado',
  DRAFT: 'Borrador',
  REVERSED: 'Reversado',
  VOID: 'Anulado',
};

export default function DiarioPage() {
  const { company } = useAuthStore();
  const companyId = company?.id;

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['journal-entries', companyId, page, search, status],
    queryFn: () => {
      const params = new URLSearchParams({
        companyId: companyId!,
        page: String(page),
        limit: '30',
      });
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      return api.get(`/accounting/journal-entries?${params}`).then((r) => r.data);
    },
    enabled: !!companyId,
  });

  const entries = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 30);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1">
          <Input
            placeholder="Buscar..."
            className="w-56"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { setSearch(searchInput); setPage(1); } }}
          />
          <Button
            variant="outline"
            size="icon"
            onClick={() => { setSearch(searchInput); setPage(1); }}
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Todos los estados" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Todos</SelectItem>
            <SelectItem value="POSTED">Contabilizado</SelectItem>
            <SelectItem value="DRAFT">Borrador</SelectItem>
            <SelectItem value="REVERSED">Reversado</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-gray-400 ml-auto">{total} asientos</span>
      </div>

      <div className="rounded-lg border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-16">N°</TableHead>
              <TableHead className="w-28">Fecha</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead className="w-28">Módulo</TableHead>
              <TableHead className="w-28 text-right">Débito</TableHead>
              <TableHead className="w-28 text-right">Crédito</TableHead>
              <TableHead className="w-28">Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-4" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : entries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-400 py-8">
                  Sin asientos contables
                </TableCell>
              </TableRow>
            ) : (
              entries.map((entry: any) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-mono text-sm text-gray-500">{entry.correlative}</TableCell>
                  <TableCell className="text-sm">{formatDate(entry.accountingDate)}</TableCell>
                  <TableCell className="text-sm max-w-xs truncate">{entry.description}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {entry.originModule ?? 'MANUAL'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {formatCLP(entry.totalDebit ?? 0)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {formatCLP(entry.totalCredit ?? 0)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={STATUS_STYLES[entry.status]}>
                      {STATUS_LABELS[entry.status] ?? entry.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-gray-600">
            Página {page} de {totalPages}
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
