import { PrismaService } from '../prisma/prisma.service';
import { ApprovalActionDto } from './dto/approval-action.dto';
import { NotificationsService } from '../notifications/notifications.service';
export declare class ApprovalsService {
    private prisma;
    private notifications;
    constructor(prisma: PrismaService, notifications: NotificationsService);
    getPendingForApprover(approverId: string): Promise<({
        request: {
            employee: {
                id: string;
                email: string;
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
    })[]>;
    act(approvalId: string, approverId: string, dto: ApprovalActionDto): Promise<{
        message: string;
    } | undefined>;
    private handleApprove;
    private routeToFinance;
    getForRequest(requestId: string): Promise<({
        approver: {
            id: string;
            firstName: string;
            lastName: string;
            role: import(".prisma/client").$Enums.Role;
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
    })[]>;
}
