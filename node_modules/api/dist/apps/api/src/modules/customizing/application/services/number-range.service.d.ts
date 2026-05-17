import { PrismaService } from '../../../../shared/database/prisma.service';
export declare class NumberRangeService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    next(companyId: string, documentClassCode: string, year: number): Promise<number>;
    listByCompany(companyId: string): Promise<({
        documentClass: {
            name: string;
            code: string;
            module: string;
        };
    } & {
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        year: number;
        documentClassId: string;
        rangeFrom: number;
        rangeTo: number;
        currentValue: number;
    })[]>;
}
