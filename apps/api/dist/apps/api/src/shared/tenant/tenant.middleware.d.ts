import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
export declare class TenantMiddleware implements NestMiddleware {
    use(req: Request & {
        user?: any;
    }, _res: Response, next: NextFunction): void;
}
