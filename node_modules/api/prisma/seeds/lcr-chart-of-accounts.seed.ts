/**
 * Seed: Plan de Cuentas LCR Construcción EIRL
 * IFRS PYMES Chile — Formato código X.X.XX.XXX
 *
 * Uso: npx ts-node prisma/seeds/lcr-chart-of-accounts.seed.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface AccountSeed {
  code: string;
  name: string;
  accountType: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'INCOME' | 'EXPENSE';
  level: number;
  isGroup: boolean;
  parentCode?: string;
  allowsCostCenter?: boolean;
  allowsProject?: boolean;
  description?: string;
}

const accounts: AccountSeed[] = [
  // ══════════════════════════════════════════════════════════════════
  // 1. ACTIVOS
  // ══════════════════════════════════════════════════════════════════
  { code: '1', name: 'ACTIVOS', accountType: 'ASSET', level: 1, isGroup: true },

  // 1.1 Activos Corrientes
  { code: '1.1', name: 'Activos Corrientes', accountType: 'ASSET', level: 2, isGroup: true, parentCode: '1' },

  // 1.1.01 Efectivo y Equivalentes
  { code: '1.1.01', name: 'Efectivo y Equivalentes al Efectivo', accountType: 'ASSET', level: 3, isGroup: true, parentCode: '1.1' },
  { code: '1.1.01.001', name: 'Caja Pesos', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.01' },
  { code: '1.1.01.002', name: 'Caja Dólares', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.01' },
  { code: '1.1.01.003', name: 'Banco BCI Cuenta Corriente', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.01' },
  { code: '1.1.01.004', name: 'Banco Scotiabank Cuenta Corriente', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.01' },
  { code: '1.1.01.005', name: 'Banco Estado Cuenta Corriente', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.01' },
  { code: '1.1.01.009', name: 'Fondos por Rendir', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.01' },

  // 1.1.02 Cuentas por Cobrar Comerciales
  { code: '1.1.02', name: 'Cuentas por Cobrar Comerciales', accountType: 'ASSET', level: 3, isGroup: true, parentCode: '1.1' },
  { code: '1.1.02.001', name: 'Clientes Nacionales', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.02', allowsProject: true },
  { code: '1.1.02.002', name: 'Documentos por Cobrar', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.02' },
  { code: '1.1.02.003', name: 'Certificados de Contrato por Cobrar', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.02', allowsProject: true },
  { code: '1.1.02.009', name: 'Castigo Deudores Incobrables', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.02' },

  // 1.1.03 Impuestos por Recuperar
  { code: '1.1.03', name: 'Impuestos por Recuperar', accountType: 'ASSET', level: 3, isGroup: true, parentCode: '1.1' },
  { code: '1.1.03.001', name: 'IVA Crédito Fiscal', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.03' },
  { code: '1.1.03.002', name: 'PPM (Pagos Provisionales Mensuales)', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.03' },
  { code: '1.1.03.003', name: 'Impuesto Único 2da Categoría por Recuperar', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.03' },

  // 1.1.04 Existencias (Inventarios)
  { code: '1.1.04', name: 'Inventarios', accountType: 'ASSET', level: 3, isGroup: true, parentCode: '1.1' },
  { code: '1.1.04.001', name: 'Materiales de Construcción', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.04', allowsProject: true, allowsCostCenter: true },
  { code: '1.1.04.002', name: 'Herramientas y Consumibles', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.04', allowsProject: true },
  { code: '1.1.04.003', name: 'Combustible', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.04', allowsProject: true },

  // 1.1.05 Otros Activos Corrientes
  { code: '1.1.05', name: 'Otros Activos Corrientes', accountType: 'ASSET', level: 3, isGroup: true, parentCode: '1.1' },
  { code: '1.1.05.001', name: 'Anticipos a Proveedores', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.05', allowsProject: true },
  { code: '1.1.05.002', name: 'Gastos Pagados por Anticipado', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.05' },
  { code: '1.1.05.003', name: 'Deudores Varios', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.1.05' },

  // 1.2 Activos No Corrientes
  { code: '1.2', name: 'Activos No Corrientes', accountType: 'ASSET', level: 2, isGroup: true, parentCode: '1' },

  // 1.2.01 Propiedades, Planta y Equipo
  { code: '1.2.01', name: 'Propiedades, Planta y Equipo', accountType: 'ASSET', level: 3, isGroup: true, parentCode: '1.2' },
  { code: '1.2.01.001', name: 'Terrenos', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.01' },
  { code: '1.2.01.002', name: 'Edificios y Construcciones', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.01' },
  { code: '1.2.01.003', name: 'Maquinaria Pesada', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.01' },
  { code: '1.2.01.004', name: 'Vehículos y Equipos de Transporte', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.01' },
  { code: '1.2.01.005', name: 'Equipos de Oficina y Computación', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.01' },
  { code: '1.2.01.006', name: 'Herramientas y Equipos Menores', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.01' },
  { code: '1.2.01.007', name: 'Andamios y Encofrados', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.01' },

  // 1.2.02 Depreciación Acumulada
  { code: '1.2.02', name: 'Depreciación Acumulada', accountType: 'ASSET', level: 3, isGroup: true, parentCode: '1.2' },
  { code: '1.2.02.001', name: 'Dep. Acum. Edificios y Construcciones', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.02' },
  { code: '1.2.02.002', name: 'Dep. Acum. Maquinaria Pesada', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.02' },
  { code: '1.2.02.003', name: 'Dep. Acum. Vehículos', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.02' },
  { code: '1.2.02.004', name: 'Dep. Acum. Equipos de Oficina', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.02' },
  { code: '1.2.02.005', name: 'Dep. Acum. Herramientas y Equipos', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.02' },
  { code: '1.2.02.006', name: 'Dep. Acum. Andamios y Encofrados', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.02' },

  // 1.2.03 Activos Intangibles
  { code: '1.2.03', name: 'Activos Intangibles', accountType: 'ASSET', level: 3, isGroup: true, parentCode: '1.2' },
  { code: '1.2.03.001', name: 'Software y Licencias', accountType: 'ASSET', level: 4, isGroup: false, parentCode: '1.2.03' },

  // ══════════════════════════════════════════════════════════════════
  // 2. PASIVOS
  // ══════════════════════════════════════════════════════════════════
  { code: '2', name: 'PASIVOS', accountType: 'LIABILITY', level: 1, isGroup: true },

  // 2.1 Pasivos Corrientes
  { code: '2.1', name: 'Pasivos Corrientes', accountType: 'LIABILITY', level: 2, isGroup: true, parentCode: '2' },

  // 2.1.01 Cuentas por Pagar Comerciales
  { code: '2.1.01', name: 'Cuentas por Pagar Comerciales', accountType: 'LIABILITY', level: 3, isGroup: true, parentCode: '2.1' },
  { code: '2.1.01.001', name: 'Proveedores Nacionales', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.01', allowsProject: true },
  { code: '2.1.01.002', name: 'Documentos por Pagar', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.01' },
  { code: '2.1.01.003', name: 'Subcontratistas por Pagar', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.01', allowsProject: true },

  // 2.1.02 Obligaciones Tributarias
  { code: '2.1.02', name: 'Obligaciones Tributarias', accountType: 'LIABILITY', level: 3, isGroup: true, parentCode: '2.1' },
  { code: '2.1.02.001', name: 'IVA Débito Fiscal', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.02' },
  { code: '2.1.02.002', name: 'Impuesto a la Renta por Pagar', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.02' },
  { code: '2.1.02.003', name: 'Retenciones por Pagar (Boletas Honorarios)', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.02' },
  { code: '2.1.02.004', name: 'Impuesto Único 2da Categoría por Pagar', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.02' },

  // 2.1.03 Remuneraciones y Previsión
  { code: '2.1.03', name: 'Remuneraciones y Previsión Social', accountType: 'LIABILITY', level: 3, isGroup: true, parentCode: '2.1' },
  { code: '2.1.03.001', name: 'Remuneraciones por Pagar', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.03' },
  { code: '2.1.03.002', name: 'AFP por Pagar', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.03' },
  { code: '2.1.03.003', name: 'Isapre / Fonasa por Pagar', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.03' },
  { code: '2.1.03.004', name: 'Mutual de Seguridad por Pagar', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.03' },
  { code: '2.1.03.005', name: 'Gratificaciones por Pagar', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.03' },
  { code: '2.1.03.006', name: 'Vacaciones por Pagar', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.03' },
  { code: '2.1.03.007', name: 'Indemnizaciones por Pagar', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.03' },

  // 2.1.04 Anticipos de Clientes
  { code: '2.1.04', name: 'Anticipos de Clientes', accountType: 'LIABILITY', level: 3, isGroup: true, parentCode: '2.1' },
  { code: '2.1.04.001', name: 'Anticipos Recibidos de Clientes', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.04', allowsProject: true },

  // 2.1.05 Otros Pasivos Corrientes
  { code: '2.1.05', name: 'Otros Pasivos Corrientes', accountType: 'LIABILITY', level: 3, isGroup: true, parentCode: '2.1' },
  { code: '2.1.05.001', name: 'Préstamos Bancarios Corto Plazo', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.05' },
  { code: '2.1.05.002', name: 'Leasing Corriente', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.05' },
  { code: '2.1.05.003', name: 'Acredores Varios', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.1.05' },

  // 2.2 Pasivos No Corrientes
  { code: '2.2', name: 'Pasivos No Corrientes', accountType: 'LIABILITY', level: 2, isGroup: true, parentCode: '2' },
  { code: '2.2.01', name: 'Deudas Financieras Largo Plazo', accountType: 'LIABILITY', level: 3, isGroup: true, parentCode: '2.2' },
  { code: '2.2.01.001', name: 'Préstamos Bancarios Largo Plazo', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.2.01' },
  { code: '2.2.01.002', name: 'Leasing No Corriente', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.2.01' },
  { code: '2.2.02', name: 'Provisiones Largo Plazo', accountType: 'LIABILITY', level: 3, isGroup: true, parentCode: '2.2' },
  { code: '2.2.02.001', name: 'Provisión Indemnización Años Servicio', accountType: 'LIABILITY', level: 4, isGroup: false, parentCode: '2.2.02' },

  // ══════════════════════════════════════════════════════════════════
  // 3. PATRIMONIO
  // ══════════════════════════════════════════════════════════════════
  { code: '3', name: 'PATRIMONIO', accountType: 'EQUITY', level: 1, isGroup: true },
  { code: '3.1', name: 'Capital Pagado', accountType: 'EQUITY', level: 2, isGroup: true, parentCode: '3' },
  { code: '3.1.01', name: 'Capital', accountType: 'EQUITY', level: 3, isGroup: true, parentCode: '3.1' },
  { code: '3.1.01.001', name: 'Capital Inicial', accountType: 'EQUITY', level: 4, isGroup: false, parentCode: '3.1.01' },
  { code: '3.1.01.002', name: 'Aportes de Capital', accountType: 'EQUITY', level: 4, isGroup: false, parentCode: '3.1.01' },
  { code: '3.2', name: 'Resultados Acumulados', accountType: 'EQUITY', level: 2, isGroup: true, parentCode: '3' },
  { code: '3.2.01', name: 'Utilidades Retenidas', accountType: 'EQUITY', level: 3, isGroup: true, parentCode: '3.2' },
  { code: '3.2.01.001', name: 'Utilidades Ejercicios Anteriores', accountType: 'EQUITY', level: 4, isGroup: false, parentCode: '3.2.01' },
  { code: '3.2.01.002', name: 'Pérdidas Ejercicios Anteriores', accountType: 'EQUITY', level: 4, isGroup: false, parentCode: '3.2.01' },
  { code: '3.2.02', name: 'Resultado del Ejercicio', accountType: 'EQUITY', level: 3, isGroup: true, parentCode: '3.2' },
  { code: '3.2.02.001', name: 'Resultado del Ejercicio', accountType: 'EQUITY', level: 4, isGroup: false, parentCode: '3.2.02' },
  { code: '3.3', name: 'Dividendos y Retiros', accountType: 'EQUITY', level: 2, isGroup: true, parentCode: '3' },
  { code: '3.3.01', name: 'Retiros del Empresario', accountType: 'EQUITY', level: 3, isGroup: true, parentCode: '3.3' },
  { code: '3.3.01.001', name: 'Retiros del Empresario', accountType: 'EQUITY', level: 4, isGroup: false, parentCode: '3.3.01' },

  // ══════════════════════════════════════════════════════════════════
  // 4. INGRESOS
  // ══════════════════════════════════════════════════════════════════
  { code: '4', name: 'INGRESOS', accountType: 'INCOME', level: 1, isGroup: true },
  { code: '4.1', name: 'Ingresos Operacionales', accountType: 'INCOME', level: 2, isGroup: true, parentCode: '4' },
  { code: '4.1.01', name: 'Ingresos por Contratos de Construcción', accountType: 'INCOME', level: 3, isGroup: true, parentCode: '4.1' },
  { code: '4.1.01.001', name: 'Ingresos Contratos Obra Nueva', accountType: 'INCOME', level: 4, isGroup: false, parentCode: '4.1.01', allowsProject: true },
  { code: '4.1.01.002', name: 'Ingresos Contratos Remodelación', accountType: 'INCOME', level: 4, isGroup: false, parentCode: '4.1.01', allowsProject: true },
  { code: '4.1.01.003', name: 'Ingresos Contratos Mantención', accountType: 'INCOME', level: 4, isGroup: false, parentCode: '4.1.01', allowsProject: true },
  { code: '4.1.01.004', name: 'Ingresos Certificados de Avance', accountType: 'INCOME', level: 4, isGroup: false, parentCode: '4.1.01', allowsProject: true },
  { code: '4.1.02', name: 'Ingresos por Servicios de Ingeniería', accountType: 'INCOME', level: 3, isGroup: true, parentCode: '4.1' },
  { code: '4.1.02.001', name: 'Asesorías y Consultorías', accountType: 'INCOME', level: 4, isGroup: false, parentCode: '4.1.02', allowsProject: true },

  // 4.2 Ingresos No Operacionales
  { code: '4.2', name: 'Ingresos No Operacionales', accountType: 'INCOME', level: 2, isGroup: true, parentCode: '4' },
  { code: '4.2.01', name: 'Ingresos Financieros', accountType: 'INCOME', level: 3, isGroup: true, parentCode: '4.2' },
  { code: '4.2.01.001', name: 'Intereses Ganados', accountType: 'INCOME', level: 4, isGroup: false, parentCode: '4.2.01' },
  { code: '4.2.02', name: 'Otros Ingresos', accountType: 'INCOME', level: 3, isGroup: true, parentCode: '4.2' },
  { code: '4.2.02.001', name: 'Venta de Activos', accountType: 'INCOME', level: 4, isGroup: false, parentCode: '4.2.02' },
  { code: '4.2.02.002', name: 'Otros Ingresos Varios', accountType: 'INCOME', level: 4, isGroup: false, parentCode: '4.2.02' },
  { code: '4.2.02.003', name: 'Diferencias de Cambio Positivas', accountType: 'INCOME', level: 4, isGroup: false, parentCode: '4.2.02' },

  // ══════════════════════════════════════════════════════════════════
  // 5. GASTOS / COSTOS
  // ══════════════════════════════════════════════════════════════════
  { code: '5', name: 'COSTOS Y GASTOS', accountType: 'EXPENSE', level: 1, isGroup: true },

  // 5.1 Costos Directos de Obra
  { code: '5.1', name: 'Costos Directos de Obra', accountType: 'EXPENSE', level: 2, isGroup: true, parentCode: '5' },
  { code: '5.1.01', name: 'Materiales de Construcción', accountType: 'EXPENSE', level: 3, isGroup: true, parentCode: '5.1' },
  { code: '5.1.01.001', name: 'Cemento y Hormigones', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.01', allowsProject: true, allowsCostCenter: true },
  { code: '5.1.01.002', name: 'Fierro y Estructura Metálica', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.01', allowsProject: true, allowsCostCenter: true },
  { code: '5.1.01.003', name: 'Áridos (arena, gravilla, ripio)', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.01', allowsProject: true, allowsCostCenter: true },
  { code: '5.1.01.004', name: 'Ladrillos y Bloques', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.01', allowsProject: true, allowsCostCenter: true },
  { code: '5.1.01.005', name: 'Madera y Tablones', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.01', allowsProject: true, allowsCostCenter: true },
  { code: '5.1.01.006', name: 'Pinturas y Revestimientos', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.01', allowsProject: true, allowsCostCenter: true },
  { code: '5.1.01.007', name: 'Instalaciones Eléctricas — Materiales', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.01', allowsProject: true, allowsCostCenter: true },
  { code: '5.1.01.008', name: 'Instalaciones Sanitarias — Materiales', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.01', allowsProject: true, allowsCostCenter: true },
  { code: '5.1.01.009', name: 'Otros Materiales de Construcción', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.01', allowsProject: true, allowsCostCenter: true },

  { code: '5.1.02', name: 'Mano de Obra Directa', accountType: 'EXPENSE', level: 3, isGroup: true, parentCode: '5.1' },
  { code: '5.1.02.001', name: 'Sueldos Trabajadores de Obra', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.02', allowsProject: true },
  { code: '5.1.02.002', name: 'Horas Extras Obra', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.02', allowsProject: true },
  { code: '5.1.02.003', name: 'Cotizaciones Previsionales Obra', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.02', allowsProject: true },
  { code: '5.1.02.004', name: 'Gratificaciones Obra', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.02', allowsProject: true },
  { code: '5.1.02.005', name: 'Bono de Obra', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.02', allowsProject: true },

  { code: '5.1.03', name: 'Subcontratos', accountType: 'EXPENSE', level: 3, isGroup: true, parentCode: '5.1' },
  { code: '5.1.03.001', name: 'Subcontratos Especialidades Eléctricas', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.03', allowsProject: true },
  { code: '5.1.03.002', name: 'Subcontratos Especialidades Sanitarias', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.03', allowsProject: true },
  { code: '5.1.03.003', name: 'Subcontratos Climatización / HVAC', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.03', allowsProject: true },
  { code: '5.1.03.004', name: 'Subcontratos Maquinaria y Equipos', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.03', allowsProject: true },
  { code: '5.1.03.005', name: 'Subcontratos Otros', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.03', allowsProject: true },

  { code: '5.1.04', name: 'Equipos y Maquinaria', accountType: 'EXPENSE', level: 3, isGroup: true, parentCode: '5.1' },
  { code: '5.1.04.001', name: 'Arriendo Maquinaria Pesada', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.04', allowsProject: true },
  { code: '5.1.04.002', name: 'Combustible Maquinaria Obra', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.04', allowsProject: true },
  { code: '5.1.04.003', name: 'Mantenimiento Maquinaria Obra', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.04', allowsProject: true },
  { code: '5.1.04.004', name: 'Depreciación Maquinaria Asignada', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.04', allowsProject: true },

  { code: '5.1.05', name: 'Otros Costos Directos', accountType: 'EXPENSE', level: 3, isGroup: true, parentCode: '5.1' },
  { code: '5.1.05.001', name: 'Transporte y Fletes Obra', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.05', allowsProject: true },
  { code: '5.1.05.002', name: 'Elementos de Protección Personal (EPP)', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.05', allowsProject: true },
  { code: '5.1.05.003', name: 'Agua y Energía en Obra', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.05', allowsProject: true },
  { code: '5.1.05.004', name: 'Seguridad y Vigilancia Obra', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.05', allowsProject: true },
  { code: '5.1.05.005', name: 'Bodegaje y Almacenamiento', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.1.05', allowsProject: true },

  // 5.2 Gastos Administrativos
  { code: '5.2', name: 'Gastos de Administración', accountType: 'EXPENSE', level: 2, isGroup: true, parentCode: '5' },
  { code: '5.2.01', name: 'Remuneraciones Administrativas', accountType: 'EXPENSE', level: 3, isGroup: true, parentCode: '5.2' },
  { code: '5.2.01.001', name: 'Sueldos Administración', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.01' },
  { code: '5.2.01.002', name: 'Cotizaciones Previsionales Adm.', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.01' },
  { code: '5.2.01.003', name: 'Gratificaciones Administración', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.01' },

  { code: '5.2.02', name: 'Gastos Generales de Oficina', accountType: 'EXPENSE', level: 3, isGroup: true, parentCode: '5.2' },
  { code: '5.2.02.001', name: 'Arriendo Oficina', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.02' },
  { code: '5.2.02.002', name: 'Servicios Básicos (Luz, Agua, Gas)', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.02' },
  { code: '5.2.02.003', name: 'Internet y Telefonía', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.02' },
  { code: '5.2.02.004', name: 'Materiales de Oficina', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.02' },
  { code: '5.2.02.005', name: 'Aseo y Mantención Oficina', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.02' },

  { code: '5.2.03', name: 'Servicios Externos', accountType: 'EXPENSE', level: 3, isGroup: true, parentCode: '5.2' },
  { code: '5.2.03.001', name: 'Honorarios Contador / Contabilidad', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.03' },
  { code: '5.2.03.002', name: 'Honorarios Abogados y Legales', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.03' },
  { code: '5.2.03.003', name: 'Honorarios Consultores', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.03' },
  { code: '5.2.03.004', name: 'Seguros Generales', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.03' },

  { code: '5.2.04', name: 'Vehículos y Transporte Administrativo', accountType: 'EXPENSE', level: 3, isGroup: true, parentCode: '5.2' },
  { code: '5.2.04.001', name: 'Combustible Vehículos Admin.', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.04' },
  { code: '5.2.04.002', name: 'Mantención Vehículos Admin.', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.04' },
  { code: '5.2.04.003', name: 'Peajes y Estacionamientos', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.04' },

  { code: '5.2.05', name: 'Depreciación Activos Administrativos', accountType: 'EXPENSE', level: 3, isGroup: true, parentCode: '5.2' },
  { code: '5.2.05.001', name: 'Depreciación Equipos de Oficina', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.05' },
  { code: '5.2.05.002', name: 'Depreciación Vehículos Admin.', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.2.05' },

  // 5.3 Gastos Financieros
  { code: '5.3', name: 'Gastos Financieros', accountType: 'EXPENSE', level: 2, isGroup: true, parentCode: '5' },
  { code: '5.3.01', name: 'Intereses y Gastos Bancarios', accountType: 'EXPENSE', level: 3, isGroup: true, parentCode: '5.3' },
  { code: '5.3.01.001', name: 'Intereses Préstamos Bancarios', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.3.01' },
  { code: '5.3.01.002', name: 'Gastos Bancarios y Comisiones', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.3.01' },
  { code: '5.3.01.003', name: 'Intereses Leasing', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.3.01' },
  { code: '5.3.01.004', name: 'Diferencias de Cambio Negativas', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.3.01' },

  // 5.4 Otros Gastos
  { code: '5.4', name: 'Otros Gastos', accountType: 'EXPENSE', level: 2, isGroup: true, parentCode: '5' },
  { code: '5.4.01', name: 'Gastos Varios', accountType: 'EXPENSE', level: 3, isGroup: true, parentCode: '5.4' },
  { code: '5.4.01.001', name: 'Multas y Sanciones', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.4.01' },
  { code: '5.4.01.002', name: 'Pérdida en Venta de Activos', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.4.01' },
  { code: '5.4.01.003', name: 'Castigo Inventarios y Materiales', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.4.01', allowsProject: true },
  { code: '5.4.01.004', name: 'Otros Gastos No Clasificados', accountType: 'EXPENSE', level: 4, isGroup: false, parentCode: '5.4.01' },
];

async function seedChartOfAccounts(
  companyId: string,
  schemaName: string,
): Promise<void> {
  console.log(`\n📊 Seeding plan de cuentas LCR para empresa ${companyId} (schema: ${schemaName})`);

  await prisma.$executeRawUnsafe(
    `SET search_path TO "${schemaName}", public`,
  );

  // Mapa code → id para establecer parentId
  const codeToId = new Map<string, string>();

  let created = 0;
  let skipped = 0;

  for (const acc of accounts) {
    const existing = await (prisma as any).account.findFirst({
      where: { companyId, code: acc.code },
    });

    if (existing) {
      codeToId.set(acc.code, existing.id);
      skipped++;
      continue;
    }

    const parentId = acc.parentCode ? codeToId.get(acc.parentCode) ?? null : null;

    const created_record = await (prisma as any).account.create({
      data: {
        companyId,
        code: acc.code,
        name: acc.name,
        accountType: acc.accountType,
        level: acc.level,
        isGroup: acc.isGroup,
        isActive: true,
        parentId,
        allowsCostCenter: acc.allowsCostCenter ?? false,
        allowsProject: acc.allowsProject ?? false,
        description: acc.description ?? null,
      },
    });

    codeToId.set(acc.code, created_record.id);
    created++;
  }

  console.log(`✅ Plan de cuentas: ${created} creadas, ${skipped} ya existían`);
}

async function main() {
  // Obtener companyId desde args o usar el primero disponible
  const targetCompanyId = process.argv[2];
  const targetSchema = process.argv[3] ?? 'tenant_template';

  if (!targetCompanyId) {
    console.error('❌ Uso: npx ts-node prisma/seeds/lcr-chart-of-accounts.seed.ts <companyId> <schemaName>');
    console.error('   Ejemplo: npx ts-node prisma/seeds/lcr-chart-of-accounts.seed.ts uuid-empresa tenant_abc123');
    process.exit(1);
  }

  try {
    await seedChartOfAccounts(targetCompanyId, targetSchema);
  } catch (err) {
    console.error('❌ Error en seed:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
