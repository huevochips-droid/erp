'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  BookOpen,
  FolderKanban,
  ShoppingCart,
  Users,
  ChevronDown,
  Building2,
  Package,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';

interface NavItem {
  label: string;
  href?: string;
  icon: React.ElementType;
  children?: { label: string; href: string }[];
}

const NAV: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  {
    label: 'Contabilidad',
    icon: BookOpen,
    children: [
      { label: 'Plan de Cuentas', href: '/contabilidad/cuentas' },
      { label: 'Libro Diario', href: '/contabilidad/diario' },
      { label: 'Reportes', href: '/contabilidad/reportes' },
    ],
  },
  {
    label: 'Proyectos',
    href: '/proyectos',
    icon: FolderKanban,
  },
  {
    label: 'Compras',
    icon: ShoppingCart,
    children: [
      { label: 'Proveedores', href: '/compras/proveedores' },
      { label: 'Facturas', href: '/compras/facturas' },
    ],
  },
  {
    label: 'Remuneraciones',
    icon: Users,
    children: [
      { label: 'Empleados', href: '/remuneraciones/empleados' },
      { label: 'Liquidaciones', href: '/remuneraciones/liquidaciones' },
    ],
  },
  {
    label: 'Inventario',
    icon: Package,
    children: [
      { label: 'Materiales', href: '/inventario/materiales' },
      { label: 'Servicios', href: '/inventario/servicios' },
      { label: 'Bodegas', href: '/inventario/bodegas' },
    ],
  },
  {
    label: 'Customizing',
    icon: Wrench,
    children: [
      { label: 'Determinación Cuentas', href: '/customizing/cuentas' },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState<string[]>(['Contabilidad']);

  const toggle = (label: string) =>
    setOpen((prev) => (prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]));

  return (
    <aside className="flex h-full w-60 flex-col bg-slate-900 text-slate-100">
      <div className="flex h-14 items-center gap-2 px-4 border-b border-slate-700">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white font-bold text-sm">
          LC
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-xs font-semibold text-white">LCR Construcción</span>
          <span className="text-[10px] text-slate-400">ERP Chile</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {NAV.map((item) => {
          if (item.children) {
            const isOpen = open.includes(item.label);
            const isActive = item.children.some((c) => pathname.startsWith(c.href));
            return (
              <div key={item.label}>
                <button
                  onClick={() => toggle(item.label)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive ? 'text-orange-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white',
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronDown
                    className={cn('h-3.5 w-3.5 transition-transform', isOpen && 'rotate-180')}
                  />
                </button>
                {isOpen && (
                  <div className="ml-6 mt-0.5 space-y-0.5 border-l border-slate-700 pl-3">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          'block rounded-md px-2 py-1.5 text-xs transition-colors',
                          pathname === child.href
                            ? 'bg-slate-700 text-white font-medium'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200',
                        )}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href!}
              className={cn(
                'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                pathname === item.href
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white',
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-700 px-3 py-2">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-slate-400" />
          <span className="text-[11px] text-slate-400 truncate">LCR Construcción EIRL</span>
        </div>
      </div>
    </aside>
  );
}
