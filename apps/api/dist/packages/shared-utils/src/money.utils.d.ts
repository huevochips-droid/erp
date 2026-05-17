export declare function formatCLP(amount: number | string): string;
export declare function parseCLP(formatted: string): number;
export declare const IVA_RATE = 0.19;
export declare function calculateIva(netAmount: number): number;
export declare function calculateGross(netAmount: number): number;
export declare function calculateNet(grossAmount: number): number;
