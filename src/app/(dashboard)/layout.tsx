'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';

const TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/contabilidad/cuentas': 'Plan de Cuentas',
  '/contabilidad/diario': 'Libro Diario',
  '/contabilidad/reportes': 'Reportes Contables',
  '/proyectos': 'Proyectos / Obras',
  '/compras/proveedores': 'Proveedores',
  '/compras/facturas': 'Facturas de Compra',
  '/remuneraciones/empleados': 'Empleados',
  '/remuneraciones/liquidaciones': 'Liquidaciones de Sueldo',
  '/inventario/materiales': 'Maestro de Materiales',
  '/inventario/servicios': 'Maestro de Servicios',
  '/inventario/bodegas': 'Bodegas y Centros Logísticos',
  '/customizing/cuentas': 'Determinación de Cuentas',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!user) router.replace('/login');
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar title={TITLES[pathname] ?? ''} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
