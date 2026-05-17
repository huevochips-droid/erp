// Formateo de moneda chilena (CLP)
// CLP no tiene decimales en la UI, pero se almacena con 2 decimales

export function formatCLP(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '$0';
  const abs = Math.abs(Math.round(num));
  const formatted = abs.toLocaleString('es-CL');
  return num < 0 ? `($${formatted})` : `$${formatted}`;
}

export function parseCLP(formatted: string): number {
  return parseInt(formatted.replace(/[$.()\s]/g, '').replace(/,/g, '')) || 0;
}

// IVA Chile: 19%
export const IVA_RATE = 0.19;

export function calculateIva(netAmount: number): number {
  return Math.round(netAmount * IVA_RATE);
}

export function calculateGross(netAmount: number): number {
  return netAmount + calculateIva(netAmount);
}

export function calculateNet(grossAmount: number): number {
  return Math.round(grossAmount / (1 + IVA_RATE));
}
