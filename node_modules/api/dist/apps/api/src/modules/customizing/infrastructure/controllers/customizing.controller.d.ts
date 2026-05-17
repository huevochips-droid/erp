import { AccountDeterminationService } from '../../application/services/account-determination.service';
import { NumberRangeService } from '../../application/services/number-range.service';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { UpsertAccountRuleDto, BulkSeedRulesDto, CreateDocumentClassDto, CreateMovementTypeDto } from '../../application/dtos/customizing.dto';
export declare class CustomizingController {
    private readonly adService;
    private readonly nrService;
    private readonly prisma;
    constructor(adService: AccountDeterminationService, nrService: NumberRangeService, prisma: PrismaService);
    listRules(companyId: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        description: string | null;
        accountCode: string;
        module: string;
        transactionType: string;
        priority: number;
    }[]>;
    upsertRule(companyId: string, dto: UpsertAccountRuleDto): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        companyId: string;
        description: string | null;
        accountCode: string;
        module: string;
        transactionType: string;
        priority: number;
    }>;
    seedRules(companyId: string, dto: BulkSeedRulesDto): Promise<{
        seeded: number;
    }>;
    listRanges(companyId: string): Promise<({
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
    listDocClasses(companyId: string): Promise<({
        numberRanges: {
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
        }[];
    } & {
        id: string;
        isActive: boolean;
        createdAt: Date;
        name: string;
        companyId: string;
        code: string;
        module: string;
        prefix: string | null;
    })[]>;
    createDocClass(companyId: string, dto: CreateDocumentClassDto): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        name: string;
        companyId: string;
        code: string;
        module: string;
        prefix: string | null;
    }>;
    listMovementTypes(companyId: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        name: string;
        companyId: string;
        code: string;
        direction: string;
        valuationType: string;
        autoPost: boolean;
        reverseOf: string | null;
    }[]>;
    createMovementType(companyId: string, dto: CreateMovementTypeDto): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        name: string;
        companyId: string;
        code: string;
        direction: string;
        valuationType: string;
        autoPost: boolean;
        reverseOf: string | null;
    }>;
    updateMovementType(id: string, companyId: string, dto: Partial<CreateMovementTypeDto>): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        name: string;
        companyId: string;
        code: string;
        direction: string;
        valuationType: string;
        autoPost: boolean;
        reverseOf: string | null;
    }>;
}
