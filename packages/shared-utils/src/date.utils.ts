// Formateo de fechas en formato chileno DD/MM/YYYY

export function formatDateCL(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatPeriodName(year: number, month: number): string {
  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];
  return `${months[month - 1]} ${year}`;
}

export function getPeriodStart(year: number, month: number): Date {
  return new Date(year, month - 1, 1);
}

export function getPeriodEnd(year: number, month: number): Date {
  return new Date(year, month, 0); // último día del mes
}
