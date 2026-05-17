import { PrismaService } from '../../../../shared/database/prisma.service';
import { PayrollRunCommand } from '../../application/commands/payroll-run.command';
import { CreatePayrollRunDto, ProcessPayrollRunDto, PostPayrollRunDto } from '../../application/dtos/payroll.dto';
declare class CloseRunDto {
    companyId: string;
}
export declare class PayrollRunsController {
    private readonly command;
    private readonly prisma;
    constructor(command: PayrollRunCommand, prisma: PrismaService);
    findAll(companyId: string, year?: string): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        status: string;
        year: number;
        month: number;
        postedAt: Date | null;
        totalGross: import("@prisma/client/runtime/library").Decimal;
        totalNet: import("@prisma/client/runtime/library").Decimal;
        totalEmployer: import("@prisma/client/runtime/library").Decimal;
        employeeCount: number;
    }[]>;
    findOne(id: string, companyId: string): Promise<{
        entries: ({
            employee: {
                rut: string;
                firstName: string;
                lastName: string;
                position: string;
                department: string | null;
                afpCode: string;
                healthSystem: string;
            };
        } & {
            id: string;
            companyId: string;
            notes: string | null;
            costCenterId: string | null;
            projectId: string | null;
            totalCost: import("@prisma/client/runtime/library").Decimal;
            baseSalary: import("@prisma/client/runtime/library").Decimal;
            colacion: import("@prisma/client/runtime/library").Decimal;
            movilizacion: import("@prisma/client/runtime/library").Decimal;
            employeeId: string;
            overtimePay: import("@prisma/client/runtime/library").Decimal;
            bonusImponible: import("@prisma/client/runtime/library").Decimal;
            bonusNoImpon: import("@prisma/client/runtime/library").Decimal;
            otherDiscounts: import("@prisma/client/runtime/library").Decimal;
            totalEmployer: import("@prisma/client/runtime/library").Decimal;
            payrollRunId: string;
            gratificacion: import("@prisma/client/runtime/library").Decimal;
            totalImponible: import("@prisma/client/runtime/library").Decimal;
            totalHaberes: import("@prisma/client/runtime/library").Decimal;
            afpEmployee: import("@prisma/client/runtime/library").Decimal;
            healthEmployee: import("@prisma/client/runtime/library").Decimal;
            cesantiaEmp: import("@prisma/client/runtime/library").Decimal;
            iue: import("@prisma/client/runtime/library").Decimal;
            netSalary: import("@prisma/client/runtime/library").Decimal;
            afpEmployer: import("@prisma/client/runtime/library").Decimal;
            mutual: import("@prisma/client/runtime/library").Decimal;
            cesantiaEr: import("@prisma/client/runtime/library").Decimal;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        status: string;
        companyId: string;
        year: number;
        month: number;
        closedAt: Date | null;
        closedBy: string | null;
        createdBy: string | null;
        createdByName: string | null;
        postedAt: Date | null;
        postedBy: string | null;
        journalEntryId: string | null;
        uf: import("@prisma/client/runtime/library").Decimal;
        utm: import("@prisma/client/runtime/library").Decimal;
        imm: import("@prisma/client/runtime/library").Decimal;
        totalGross: import("@prisma/client/runtime/library").Decimal;
        totalNet: import("@prisma/client/runtime/library").Decimal;
        totalEmployer: import("@prisma/client/runtime/library").Decimal;
        employeeCount: number;
    }>;
    create(dto: CreatePayrollRunDto, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        status: string;
        companyId: string;
        year: number;
        month: number;
        closedAt: Date | null;
        closedBy: string | null;
        createdBy: string | null;
        createdByName: string | null;
        postedAt: Date | null;
        postedBy: string | null;
        journalEntryId: string | null;
        uf: import("@prisma/client/runtime/library").Decimal;
        utm: import("@prisma/client/runtime/library").Decimal;
        imm: import("@prisma/client/runtime/library").Decimal;
        totalGross: import("@prisma/client/runtime/library").Decimal;
        totalNet: import("@prisma/client/runtime/library").Decimal;
        totalEmployer: import("@prisma/client/runtime/library").Decimal;
        employeeCount: number;
    }>;
    process(id: string, dto: ProcessPayrollRunDto, req: any): Promise<{
        processed: number;
        totalGross: number;
        totalNet: number;
        totalEmployer: number;
    }>;
    post(id: string, dto: PostPayrollRunDto, req: any): Promise<{
        runId: string;
        journalEntryId: string;
        correlative: number;
        employeeCount: number;
    }>;
    close(id: string, dto: CloseRunDto, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        status: string;
        companyId: string;
        year: number;
        month: number;
        closedAt: Date | null;
        closedBy: string | null;
        createdBy: string | null;
        createdByName: string | null;
        postedAt: Date | null;
        postedBy: string | null;
        journalEntryId: string | null;
        uf: import("@prisma/client/runtime/library").Decimal;
        utm: import("@prisma/client/runtime/library").Decimal;
        imm: import("@prisma/client/runtime/library").Decimal;
        totalGross: import("@prisma/client/runtime/library").Decimal;
        totalNet: import("@prisma/client/runtime/library").Decimal;
        totalEmployer: import("@prisma/client/runtime/library").Decimal;
        employeeCount: number;
    }>;
}
export {};
