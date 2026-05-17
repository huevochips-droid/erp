import { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dtos/login.dto';
import { JwtPayload } from "../../../../../packages/shared-types/src";
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(dto: LoginDto, res: Response): Promise<{
        accessToken: string;
        user: any;
    }>;
    refresh(req: Request, res: Response): Promise<Response<any, Record<string, any>> | {
        accessToken: string;
    }>;
    logout(user: JwtPayload, req: Request, res: Response): Promise<void>;
    me(user: JwtPayload): JwtPayload;
    private decodeToken;
}
