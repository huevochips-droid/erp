import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantContext } from './tenant.context';

// El JWT guard ya habrá corrido antes si la ruta es protegida.
// Este middleware solo propaga el contexto del tenant al AsyncLocalStorage
// para que PrismaService pueda hacer SET LOCAL search_path.

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  use(req: Request & { user?: any }, _res: Response, next: NextFunction) {
    const user = req.user;

    if (user?.tenantId && user?.tenantSchema && user?.companyId) {
      TenantContext.run(
        {
          tenantId: user.tenantId,
          schemaName: user.tenantSchema,
          companyId: user.companyId,
        },
        next,
      );
    } else {
      next();
    }
  }
}
