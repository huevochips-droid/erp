export interface JwtPayload {
  sub: string;        // userId
  email: string;
  tenantId: string;
  tenantSchema: string;
  companyId: string;
  role: string;
  fullName: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export type CompanyRole =
  | 'OWNER'
  | 'ADMIN'
  | 'ACCOUNTANT'
  | 'FINANCE'
  | 'PURCHASES'
  | 'SALES'
  | 'PROJECT_MANAGER'
  | 'SUPERVISOR'
  | 'AUDITOR'
  | 'VIEWER';
