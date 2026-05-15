import { ExpensesService } from './expenses.service';
import { CreateExpenseClaimDto } from './dto/create-expense-claim.dto';
import { AddExpenseItemDto } from './dto/add-expense-item.dto';
export declare class ExpensesController {
    private service;
    constructor(service: ExpensesService);
    create(req: any, dto: CreateExpenseClaimDto): Promise<{
        items: {
            id: string;
            currency: string;
            category: import(".prisma/client").$Enums.ExpenseCategory;
            description: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            incurredAt: Date;
            receiptPath: string | null;
            claimId: string;
        }[];
    } & {
        id: string;
        employeeId: string;
        createdAt: Date;
        updatedAt: Date;
        requestId: string;
        status: import(".prisma/client").$Enums.ExpenseStatus;
        currency: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        submittedAt: Date | null;
    }>;
    addItem(req: any, claimId: string, dto: AddExpenseItemDto, file?: Express.Multer.File): Promise<{
        items: {
            id: string;
            currency: string;
            category: import(".prisma/client").$Enums.ExpenseCategory;
            description: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            incurredAt: Date;
            receiptPath: string | null;
            claimId: string;
        }[];
    } & {
        id: string;
        employeeId: string;
        createdAt: Date;
        updatedAt: Date;
        requestId: string;
        status: import(".prisma/client").$Enums.ExpenseStatus;
        currency: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        submittedAt: Date | null;
    }>;
    removeItem(req: any, claimId: string, itemId: string): Promise<{
        items: {
            id: string;
            currency: string;
            category: import(".prisma/client").$Enums.ExpenseCategory;
            description: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            incurredAt: Date;
            receiptPath: string | null;
            claimId: string;
        }[];
    } & {
        id: string;
        employeeId: string;
        createdAt: Date;
        updatedAt: Date;
        requestId: string;
        status: import(".prisma/client").$Enums.ExpenseStatus;
        currency: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        submittedAt: Date | null;
    }>;
    submit(req: any, claimId: string): Promise<{
        request: {
            id: string;
            employeeId: string;
            createdAt: Date;
            updatedAt: Date;
            travelType: import(".prisma/client").$Enums.TravelType;
            tripType: import(".prisma/client").$Enums.TripType;
            destinations: string[];
            startDate: Date;
            endDate: Date;
            purpose: import(".prisma/client").$Enums.TravelPurpose;
            purposeDetails: string | null;
            projectId: string | null;
            projectName: string | null;
            costCenter: string | null;
            travelMode: import(".prisma/client").$Enums.TravelMode;
            accommodationReq: boolean;
            hotelCategory: import(".prisma/client").$Enums.HotelCategory | null;
            estimatedBudget: import("@prisma/client/runtime/library").Decimal;
            advanceRequired: boolean;
            passportExpiry: Date | null;
            visaStatus: string | null;
            durationDays: number;
            status: import(".prisma/client").$Enums.RequestStatus;
            rejectionReason: string | null;
            changesRequested: string | null;
        };
    } & {
        id: string;
        employeeId: string;
        createdAt: Date;
        updatedAt: Date;
        requestId: string;
        status: import(".prisma/client").$Enums.ExpenseStatus;
        currency: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        submittedAt: Date | null;
    }>;
    approveByFinance(claimId: string): Promise<{
        id: string;
        employeeId: string;
        createdAt: Date;
        updatedAt: Date;
        requestId: string;
        status: import(".prisma/client").$Enums.ExpenseStatus;
        currency: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        submittedAt: Date | null;
    }>;
    markReimbursed(claimId: string): Promise<{
        id: string;
        employeeId: string;
        createdAt: Date;
        updatedAt: Date;
        requestId: string;
        status: import(".prisma/client").$Enums.ExpenseStatus;
        currency: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        submittedAt: Date | null;
    }>;
    findAll(req: any): Promise<({
        request: {
            id: string;
            destinations: string[];
            startDate: Date;
            endDate: Date;
            estimatedBudget: import("@prisma/client/runtime/library").Decimal;
        };
        employee: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
        items: {
            id: string;
            currency: string;
            category: import(".prisma/client").$Enums.ExpenseCategory;
            description: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            incurredAt: Date;
            receiptPath: string | null;
            claimId: string;
        }[];
    } & {
        id: string;
        employeeId: string;
        createdAt: Date;
        updatedAt: Date;
        requestId: string;
        status: import(".prisma/client").$Enums.ExpenseStatus;
        currency: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        submittedAt: Date | null;
    })[]>;
    findOne(claimId: string): Promise<{
        request: {
            id: string;
            travelType: import(".prisma/client").$Enums.TravelType;
            destinations: string[];
            startDate: Date;
            endDate: Date;
            estimatedBudget: import("@prisma/client/runtime/library").Decimal;
        };
        employee: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
        items: {
            id: string;
            currency: string;
            category: import(".prisma/client").$Enums.ExpenseCategory;
            description: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            incurredAt: Date;
            receiptPath: string | null;
            claimId: string;
        }[];
    } & {
        id: string;
        employeeId: string;
        createdAt: Date;
        updatedAt: Date;
        requestId: string;
        status: import(".prisma/client").$Enums.ExpenseStatus;
        currency: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        submittedAt: Date | null;
    }>;
}
