/**
 * Motor de cálculo de remuneraciones Chile
 * Normativa: Código del Trabajo, DFL-1/2002, Ley 20.255
 *
 * Tasas AFP vigentes 2024 (tasa obligatoria empleado, sin SIS):
 *   Capital:  10.44%   Cuprum: 10.44%   Habitat: 10.27%
 *   PlanVital: 10.57%  ProVida: 10.58%   Uno: 10.49%
 *
 * SIS (Seguro de Invalidez y Sobrevivencia): 1.49% empleador
 * Mutual empleador: tabla Mutualidad (mínimo 0.93%)
 * Seguro Cesantía: empleado 0.6%, empleador 2.4% (contrato indefinido)
 *                  empleado 0%,   empleador 3.0% (plazo fijo/obra)
 * Salud trabajador: 7% (Fonasa) o tasa pactada (Isapre mín. 7%)
 */

export interface PayrollInput {
  // Identificación
  employeeId: string;
  contractType: 'INDEFINIDO' | 'PLAZO_FIJO' | 'OBRA_FAENA';
  // Haberes imponibles
  baseSalary: number;
  overtimePay?: number;       // horas extra (50% o 100%)
  bonusImponible?: number;    // bonos sujetos a AFP/salud
  // Gratificación legal (art. 47 CT): 25% remuneración mensual, tope 4.75 IMM / 12
  includeGratificacion?: boolean;
  imm: number;                // Ingreso Mínimo Mensual vigente
  // Haberes no imponibles
  colacion?: number;
  movilizacion?: number;
  bonusNoImpon?: number;
  // Previsión
  afpRate: number;            // ej: 0.1044
  healthRate: number;         // ej: 0.07
  mutualRate: number;         // ej: 0.0093 (tasa empleador)
  // Descuentos manuales adicionales
  otherDiscounts?: number;
  // Parámetros legales del mes
  utm: number;                // para calcular IUE (tabla en UTM)
}

export interface PayrollResult {
  // Haberes
  baseSalary: number;
  overtimePay: number;
  bonusImponible: number;
  gratificacion: number;
  totalImponible: number;
  colacion: number;
  movilizacion: number;
  bonusNoImpon: number;
  totalHaberes: number;
  // Descuentos empleado
  afpEmployee: number;
  healthEmployee: number;
  cesantiaEmp: number;
  baseIUE: number;           // base para calcular IUE (imponible - AFP - salud)
  iue: number;
  otherDiscounts: number;
  totalDiscounts: number;
  // Sueldo líquido
  netSalary: number;
  // Costo empleador
  afpEmployer: number;       // SIS
  mutual: number;
  cesantiaEr: number;
  totalEmployer: number;
  // Costo total empresa
  totalCost: number;
}

// Tabla IUE 2024 (tramos en UTM)
// Fuente: SII — Circular N°57 de 2023
const IUE_TABLE = [
  { from: 0,      to: 13.5,   rate: 0,      rebate: 0 },
  { from: 13.5,   to: 30,     rate: 0.04,   rebate: 0.54 },
  { from: 30,     to: 50,     rate: 0.08,   rebate: 1.74 },
  { from: 50,     to: 70,     rate: 0.135,  rebate: 4.49 },
  { from: 70,     to: 90,     rate: 0.23,   rebate: 11.14 },
  { from: 90,     to: 120,    rate: 0.304,  rebate: 17.80 },
  { from: 120,    to: 150,    rate: 0.355,  rebate: 23.92 },
  { from: 150,    to: Infinity, rate: 0.40, rebate: 30.67 },
];

function calculateIUE(baseIUE: number, utm: number): number {
  const baseUTM = baseIUE / utm;
  const tramo = IUE_TABLE.find((t) => baseUTM >= t.from && baseUTM < t.to);
  if (!tramo || tramo.rate === 0) return 0;
  const iueUTM = baseUTM * tramo.rate - tramo.rebate;
  return Math.max(0, Math.round(iueUTM * utm));
}

export function calculatePayroll(input: PayrollInput): PayrollResult {
  const {
    contractType,
    baseSalary,
    overtimePay = 0,
    bonusImponible = 0,
    includeGratificacion = true,
    imm,
    colacion = 0,
    movilizacion = 0,
    bonusNoImpon = 0,
    afpRate,
    healthRate,
    mutualRate,
    otherDiscounts = 0,
    utm,
  } = input;

  // ── 1. Gratificación legal (art. 47 CT) ────────────────────────
  // 25% de la remuneración imponible del mes, tope 4.75 IMM / 12
  const gratificacionTope = Math.floor((imm * 4.75) / 12);
  const gratificacion = includeGratificacion
    ? Math.min(Math.floor((baseSalary + overtimePay + bonusImponible) * 0.25), gratificacionTope)
    : 0;

  // ── 2. Totales imponibles ───────────────────────────────────────
  const totalImponible = baseSalary + overtimePay + bonusImponible + gratificacion;
  const totalHaberes = totalImponible + colacion + movilizacion + bonusNoImpon;

  // ── 3. Descuentos previsionales empleado ───────────────────────
  const afpEmployee = Math.round(totalImponible * afpRate);
  const healthEmployee = Math.round(totalImponible * healthRate);

  // Cesantía empleado: 0.6% indefinido / 0% plazo fijo u obra
  const cesantiaEmpRate = contractType === 'INDEFINIDO' ? 0.006 : 0;
  const cesantiaEmp = Math.round(totalImponible * cesantiaEmpRate);

  // ── 4. Base para IUE (renta imponible - cotizaciones previsionales) ──
  const baseIUE = totalImponible - afpEmployee - healthEmployee - cesantiaEmp;
  const iue = calculateIUE(baseIUE, utm);

  const totalDiscounts =
    afpEmployee + healthEmployee + cesantiaEmp + iue + otherDiscounts;

  // ── 5. Sueldo líquido ───────────────────────────────────────────
  const netSalary = totalHaberes - totalDiscounts;

  // ── 6. Costo empleador ──────────────────────────────────────────
  const SIS_RATE = 0.0149; // Seguro de Invalidez y Sobrevivencia (cargo empleador)
  const afpEmployer = Math.round(totalImponible * SIS_RATE);
  const mutual = Math.round(totalImponible * mutualRate);

  // Cesantía empleador: 2.4% indefinido / 3.0% plazo fijo u obra
  const cesantiaErRate = contractType === 'INDEFINIDO' ? 0.024 : 0.03;
  const cesantiaEr = Math.round(totalImponible * cesantiaErRate);

  const totalEmployer = afpEmployer + mutual + cesantiaEr;
  const totalCost = totalHaberes + totalEmployer;

  return {
    baseSalary,
    overtimePay,
    bonusImponible,
    gratificacion,
    totalImponible,
    colacion,
    movilizacion,
    bonusNoImpon,
    totalHaberes,
    afpEmployee,
    healthEmployee,
    cesantiaEmp,
    baseIUE,
    iue,
    otherDiscounts,
    totalDiscounts,
    netSalary,
    afpEmployer,
    mutual,
    cesantiaEr,
    totalEmployer,
    totalCost,
  };
}
