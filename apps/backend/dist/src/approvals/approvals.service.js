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
exports.ApprovalsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notifications_service_1 = require("../notifications/notifications.service");
let ApprovalsService = class ApprovalsService {
    prisma;
    notifications;
    constructor(prisma, notifications) {
        this.prisma = prisma;
        this.notifications = notifications;
    }
    async getPendingForApprover(approverId) {
        return this.prisma.approval.findMany({
            where: { approverId, action: null },
            include: {
                request: {
                    include: {
                        employee: { select: { id: true, firstName: true, lastName: true, email: true, department: true } },
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });
    }
    async act(approvalId, approverId, dto) {
        const approval = await this.prisma.approval.findUnique({
            where: { id: approvalId },
            include: { request: { include: { employee: true } } },
        });
        if (!approval)
            throw new common_1.NotFoundException('Approval record not found');
        if (approval.approverId !== approverId)
            throw new common_1.ForbiddenException();
        if (approval.action !== null)
            throw new common_1.BadRequestException('Already acted on this approval');
        await this.prisma.approval.update({
            where: { id: approvalId },
            data: { action: dto.action, comments: dto.comments, actedAt: new Date() },
        });
        const request = approval.request;
        const employee = request.employee;
        if (dto.action === 'REJECT') {
            await this.prisma.travelRequest.update({
                where: { id: request.id },
                data: { status: 'REJECTED', rejectionReason: dto.comments },
            });
            await this.notifications.create(employee.id, request.id, 'Travel Request Rejected', `Your travel request to ${request.destinations.join(', ')} was rejected. Reason: ${dto.comments ?? 'No reason provided'}`);
            return { message: 'Request rejected' };
        }
        if (dto.action === 'REQUEST_CHANGES') {
            await this.prisma.travelRequest.update({
                where: { id: request.id },
                data: { status: 'CHANGES_REQUESTED', changesRequested: dto.comments },
            });
            await this.notifications.create(employee.id, request.id, 'Changes Requested', `Changes were requested on your travel request. Notes: ${dto.comments}`);
            return { message: 'Changes requested' };
        }
        if (dto.action === 'APPROVE') {
            return this.handleApprove(approval.level, request, employee);
        }
        if (dto.action === 'ESCALATE') {
            await this.notifications.create(employee.id, request.id, 'Request Escalated', 'Your travel request has been escalated to a higher authority.');
            return { message: 'Request escalated' };
        }
    }
    async handleApprove(level, request, employee) {
        if (level === 'MANAGER') {
            const hrUsers = await this.prisma.user.findMany({ where: { role: 'HR_ADMIN' } });
            if (hrUsers.length === 0) {
                throw new common_1.BadRequestException('No HR admin users found. All requests must go through HR before Finance.');
            }
            await this.prisma.travelRequest.update({ where: { id: request.id }, data: { status: 'PENDING_HR' } });
            for (const hr of hrUsers) {
                await this.prisma.approval.create({ data: { requestId: request.id, approverId: hr.id, level: 'HR' } });
                await this.notifications.create(hr.id, request.id, 'HR Verification Needed', `Travel request from ${employee.firstName} ${employee.lastName} requires HR verification.`);
            }
        }
        else if (level === 'HR') {
            await this.routeToFinance(request, employee);
        }
        else if (level === 'FINANCE') {
            await this.prisma.travelRequest.update({ where: { id: request.id }, data: { status: 'APPROVED' } });
            await this.notifications.create(employee.id, request.id, 'Travel Request Approved', 'Your travel request has been fully approved!');
        }
        return { message: 'Approved and routed to next stage' };
    }
    async routeToFinance(request, employee) {
        const financeUsers = await this.prisma.user.findMany({ where: { role: 'FINANCE' } });
        if (financeUsers.length === 0) {
            throw new common_1.BadRequestException('No Finance users found. All requests must go through Finance for final approval.');
        }
        await this.prisma.travelRequest.update({ where: { id: request.id }, data: { status: 'PENDING_FINANCE' } });
        for (const f of financeUsers) {
            await this.prisma.approval.create({ data: { requestId: request.id, approverId: f.id, level: 'FINANCE' } });
            await this.notifications.create(f.id, request.id, 'Budget Approval Needed', `Travel request from ${employee.firstName} ${employee.lastName} needs finance approval.`);
        }
    }
    async getForRequest(requestId) {
        return this.prisma.approval.findMany({
            where: { requestId },
            include: { approver: { select: { id: true, firstName: true, lastName: true, role: true } } },
            orderBy: { createdAt: 'asc' },
        });
    }
};
exports.ApprovalsService = ApprovalsService;
exports.ApprovalsService = ApprovalsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], ApprovalsService);
//# sourceMappingURL=approvals.service.js.map