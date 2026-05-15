"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TravelRequestsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notifications_service_1 = require("../notifications/notifications.service");
const ADVANCE_NOTICE_DAYS = 7;
let TravelRequestsService = class TravelRequestsService {
    prisma;
    notifications;
    constructor(prisma, notifications) {
        this.prisma = prisma;
        this.notifications = notifications;
    }
    async create(employeeId, dto) {
        const start = new Date(dto.startDate);
        const end = new Date(dto.endDate);
        const now = new Date();
        if (start <= now)
            throw new common_1.BadRequestException('Start date must be in the future');
        if (end < start)
            throw new common_1.BadRequestException('End date must be after start date');
        const daysUntilTravel = Math.ceil((start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        if (daysUntilTravel < ADVANCE_NOTICE_DAYS) {
            throw new common_1.BadRequestException(`Travel requests require at least ${ADVANCE_NOTICE_DAYS} days advance notice`);
        }
        const durationDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        const request = await this.prisma.travelRequest.create({
            data: {
                employeeId,
                travelType: dto.travelType,
                tripType: dto.tripType,
                destinations: dto.destinations,
                startDate: start,
                endDate: end,
                durationDays,
                purpose: dto.purpose,
                purposeDetails: dto.purposeDetails,
                projectId: dto.projectId,
                projectName: dto.projectName,
                costCenter: dto.costCenter,
                travelMode: dto.travelMode,
                accommodationReq: dto.accommodationReq ?? false,
                hotelCategory: dto.hotelCategory,
                estimatedBudget: dto.estimatedBudget,
                advanceRequired: dto.advanceRequired ?? false,
                passportExpiry: dto.passportExpiry ? new Date(dto.passportExpiry) : null,
                visaStatus: dto.visaStatus,
                status: 'DRAFT',
            },
        });
        return request;
    }
    async submit(requestId, employeeId) {
        const request = await this.findOneOwned(requestId, employeeId);
        if (!['DRAFT', 'CHANGES_REQUESTED'].includes(request.status)) {
            throw new common_1.BadRequestException('Only draft or changes-requested requests can be submitted');
        }
        const employee = await this.prisma.user.findUnique({ where: { id: employeeId } });
        if (!employee?.managerId)
            throw new common_1.BadRequestException('No manager assigned to your account');
        const updated = await this.prisma.travelRequest.update({
            where: { id: requestId },
            data: { status: 'PENDING_MANAGER' },
        });
        await this.prisma.approval.create({
            data: { requestId, approverId: employee.managerId, level: 'MANAGER' },
        });
        await this.notifications.create(employee.managerId, requestId, 'New Travel Request', `${employee.firstName} ${employee.lastName} submitted a travel request for approval.`);
        return updated;
    }
    async findAll(userId, role) {
        const where = {};
        if (role === 'EMPLOYEE')
            where.employeeId = userId;
        if (role === 'MANAGER') {
            const subordinates = await this.prisma.user.findMany({
                where: { managerId: userId }, select: { id: true },
            });
            where.employeeId = { in: subordinates.map(s => s.id) };
        }
        return this.prisma.travelRequest.findMany({
            where,
            include: {
                employee: { select: { id: true, firstName: true, lastName: true, email: true, department: true } },
                approvals: { include: { approver: { select: { firstName: true, lastName: true, role: true } } } },
                _count: { select: { documents: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(requestId, userId, role) {
        const request = await this.prisma.travelRequest.findUnique({
            where: { id: requestId },
            include: {
                employee: { select: { id: true, firstName: true, lastName: true, email: true, department: true, managerId: true } },
                approvals: { include: { approver: { select: { id: true, firstName: true, lastName: true, role: true } } } },
                documents: true,
                expenseClaim: { include: { items: true } },
            },
        });
        if (!request)
            throw new common_1.NotFoundException('Travel request not found');
        if (role === 'EMPLOYEE' && request.employeeId !== userId) {
            throw new common_1.ForbiddenException();
        }
        return request;
    }
    async update(requestId, employeeId, dto) {
        const request = await this.findOneOwned(requestId, employeeId);
        if (!['DRAFT', 'CHANGES_REQUESTED'].includes(request.status)) {
            throw new common_1.BadRequestException('Only draft or changes-requested requests can be updated');
        }
        const start = dto.startDate ? new Date(dto.startDate) : undefined;
        const end = dto.endDate ? new Date(dto.endDate) : undefined;
        if (start && end && end < start)
            throw new common_1.BadRequestException('End date must be after start date');
        let durationDays;
        if (start && end) {
            durationDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        }
        return this.prisma.travelRequest.update({
            where: { id: requestId },
            data: {
                ...(dto.travelType && { travelType: dto.travelType }),
                ...(dto.tripType && { tripType: dto.tripType }),
                ...(dto.destinations && { destinations: dto.destinations }),
                ...(start && { startDate: start }),
                ...(end && { endDate: end }),
                ...(durationDays && { durationDays }),
                ...(dto.purpose && { purpose: dto.purpose }),
                purposeDetails: dto.purposeDetails,
                ...(dto.travelMode && { travelMode: dto.travelMode }),
                ...(dto.estimatedBudget !== undefined && { estimatedBudget: dto.estimatedBudget }),
                ...(dto.accommodationReq !== undefined && { accommodationReq: dto.accommodationReq }),
                hotelCategory: dto.accommodationReq ? dto.hotelCategory : null,
                ...(dto.advanceRequired !== undefined && { advanceRequired: dto.advanceRequired }),
            },
        });
    }
    async cancel(requestId, employeeId) {
        const request = await this.findOneOwned(requestId, employeeId);
        if (!['DRAFT', 'PENDING_MANAGER'].includes(request.status)) {
            throw new common_1.BadRequestException('Cannot cancel a request in its current state');
        }
        return this.prisma.travelRequest.update({
            where: { id: requestId },
            data: { status: 'CANCELLED' },
        });
    }
    async findOneOwned(requestId, employeeId) {
        const request = await this.prisma.travelRequest.findUnique({ where: { id: requestId } });
        if (!request)
            throw new common_1.NotFoundException('Travel request not found');
        if (request.employeeId !== employeeId)
            throw new common_1.ForbiddenException();
        return request;
    }
};
exports.TravelRequestsService = TravelRequestsService;
exports.TravelRequestsService = TravelRequestsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], TravelRequestsService);
//# sourceMappingURL=travel-requests.service.js.map