import { PrismaService } from '../prisma/prisma.service';
import { CreateExpenseClaimDto } from './dto/create-expense-claim.dto';
import { AddExpenseItemDto } from './dto/add-expense-item.dto';
import { NotificationsService } from '../notifications/notifications.service';
export declare class ExpensesService {
    private prisma;
    private notifications;
    constructor(prisma: PrismaService, notifications: NotificationsService);
    createClaim(employeeId: string, dto: CreateExpenseClaimDto): Promise<{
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
    addItem(claimId: string, employeeId: string, dto: AddExpenseItemDto, receiptPath?: string): Promise<{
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
    removeItem(claimId: string, itemId: string, employeeId: string): Promise<{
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
    submit(claimId: string, employeeId: string): Promise<{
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
    findAll(userId: string, role: string): Promise<({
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
    private getClaim;
    private recalcTotal;
}
