import { SetMetadata } from '@nestjs/common';
import { CompanyRole } from '@erp-chile/shared-types';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: CompanyRole[]) => SetMetadata(ROLES_KEY, roles);
