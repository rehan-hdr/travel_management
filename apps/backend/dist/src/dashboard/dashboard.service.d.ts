import { PrismaService } from '../prisma/prisma.service';
export declare class DashboardService {
    private prisma;
    constructor(prisma: PrismaService);
    getEmployeeDashboard(userId: string): Promise<{
        requestCounts: {
            [k: string]: number;
        };
        totalRequests: number;
        upcomingTrips: {
            id: string;
            travelType: import(".prisma/client").$Enums.TravelType;
            destinations: string[];
            startDate: Date;
            endDate: Date;
            status: import(".prisma/client").$Enums.RequestStatus;
        }[];
        recentExpenses: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.ExpenseStatus;
            currency: string;
            totalAmount: import("@prisma/client/runtime/library").Decimal;
        }[];
    }>;
    getManagerDashboard(managerId: string): Promise<{
        pendingApprovals: ({
            request: {
                employee: {
                    firstName: string;
                    lastName: string;
                    department: string | null;
                };
            } & {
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
            createdAt: Date;
            requestId: string;
            level: import(".prisma/client").$Enums.ApprovalLevel;
            action: import(".prisma/client").$Enums.ApprovalAction | null;
            comments: string | null;
            actedAt: Date | null;
            approverId: string;
        })[];
        teamStatusCounts: {
            [k: string]: number;
        };
        totalTeamApprovedBudget: number | import("@prisma/client/runtime/library").Decimal;
    }>;
    getHrDashboard(): Promise<{
        statusCounts: {
            [k: string]: number;
        };
        pendingHrCount: number;
        byTravelType: {
            [k: string]: number;
        };
        recentRequests: ({
            employee: {
                firstName: string;
                lastName: string;
                department: string | null;
            };
        } & {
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
        })[];
    }>;
    getFinanceDashboard(): Promise<{
        pendingFinanceApprovals: number;
        expenseByStatus: {
            [k: string]: {
                count: number;
                total: import("@prisma/client/runtime/library").Decimal | null;
            };
        };
        totalApprovedBudget: number | import("@prisma/client/runtime/library").Decimal;
        totalApprovedTrips: number;
        pendingClaims: ({
            request: {
                destinations: string[];
            };
            employee: {
                firstName: string;
                lastName: string;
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
        })[];
    }>;
}
