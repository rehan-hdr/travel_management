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
exports.ExpensesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notifications_service_1 = require("../notifications/notifications.service");
let ExpensesService = class ExpensesService {
    prisma;
    notifications;
    constructor(prisma, notifications) {
        this.prisma = prisma;
        this.notifications = notifications;
    }
    async createClaim(employeeId, dto) {
        const request = await this.prisma.travelRequest.findUnique({ where: { id: dto.requestId } });
        if (!request)
            throw new common_1.NotFoundException('Travel request not found');
        if (request.employeeId !== employeeId)
            throw new common_1.ForbiddenException();
        if (request.status !== 'APPROVED')
            throw new common_1.BadRequestException('Can only submit expenses for approved trips');
        const existing = await this.prisma.expenseClaim.findUnique({ where: { requestId: dto.requestId } });
        if (existing)
            throw new common_1.BadRequestException('Expense claim already exists for this trip');
        return this.prisma.expenseClaim.create({
            data: {
                requestId: dto.requestId,
                employeeId,
                currency: dto.currency ?? 'PKR',
                totalAmount: 0,
            },
            include: { items: true },
        });
    }
    async addItem(claimId, employeeId, dto, receiptPath) {
        const claim = await this.getClaim(claimId, employeeId);
        if (!['DRAFT', 'SUBMITTED'].includes(claim.status)) {
            throw new common_1.BadRequestException('Cannot modify a processed expense claim');
        }
        await this.prisma.expenseItem.create({
            data: {
                claimId,
                category: dto.category,
                description: dto.description,
                amount: dto.amount,
                currency: dto.currency ?? claim.currency,
                incurredAt: new Date(dto.incurredAt),
                receiptPath: receiptPath ?? null,
            },
        });
        return this.recalcTotal(claimId);
    }
    async removeItem(claimId, itemId, employeeId) {
        const claim = await this.getClaim(claimId, employeeId);
        if (claim.status !== 'DRAFT')
            throw new common_1.BadRequestException('Can only remove items from draft claims');
        await this.prisma.expenseItem.delete({ where: { id: itemId } });
        return this.recalcTotal(claimId);
    }
    async submit(claimId, employeeId) {
        const claim = await this.getClaim(claimId, employeeId);
        if (claim.status !== 'DRAFT')
            throw new common_1.BadRequestException('Claim is not in draft status');
        const updated = await this.prisma.expenseClaim.update({
            where: { id: claimId },
            data: { status: 'SUBMITTED', submittedAt: new Date() },
            include: { request: true },
        });
        const financeUsers = await this.prisma.user.findMany({ where: { role: 'FINANCE' } });
        for (const f of financeUsers) {
            await this.notifications.create(f.id, updated.requestId, 'Expense Claim Submitted', `An expense claim of ${updated.totalAmount} ${updated.currency} has been submitted for reimbursement.`);
        }
        return updated;
    }
    async approveByFinance(claimId) {
        const claim = await this.prisma.expenseClaim.findUnique({ where: { id: claimId } });
        if (!claim)
            throw new common_1.NotFoundException('Expense claim not found');
        if (!['SUBMITTED', 'MANAGER_APPROVED'].includes(claim.status)) {
            throw new common_1.BadRequestException('Claim is not in a state for finance approval');
        }
        const updated = await this.prisma.expenseClaim.update({
            where: { id: claimId },
            data: { status: 'FINANCE_APPROVED' },
        });
        await this.notifications.create(claim.employeeId, claim.requestId, 'Expense Approved', `Your expense claim of ${claim.totalAmount} ${claim.currency} has been approved for reimbursement.`);
        return updated;
    }
    async markReimbursed(claimId) {
        const claim = await this.prisma.expenseClaim.findUnique({ where: { id: claimId } });
        if (!claim)
            throw new common_1.NotFoundException('Expense claim not found');
        if (claim.status !== 'FINANCE_APPROVED')
            throw new common_1.BadRequestException('Claim must be finance-approved first');
        const updated = await this.prisma.expenseClaim.update({
            where: { id: claimId },
            data: { status: 'REIMBURSED' },
        });
        await this.notifications.create(claim.employeeId, claim.requestId, 'Reimbursement Processed', `Your reimbursement of ${claim.totalAmount} ${claim.currency} has been processed.`);
        return updated;
    }
    async findAll(userId, role) {
        const where = {};
        if (role === 'EMPLOYEE')
            where.employeeId = userId;
        return this.prisma.expenseClaim.findMany({
            where,
            include: {
                items: true,
                employee: { select: { id: true, firstName: true, lastName: true, email: true } },
                request: { select: { id: true, destinations: true, startDate: true, endDate: true, estimatedBudget: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(claimId) {
        const claim = await this.prisma.expenseClaim.findUnique({
            where: { id: claimId },
            include: {
                items: true,
                employee: { select: { id: true, firstName: true, lastName: true, email: true } },
                request: { select: { id: true, destinations: true, startDate: true, endDate: true, estimatedBudget: true, travelType: true } },
            },
        });
        if (!claim)
            throw new common_1.NotFoundException('Expense claim not found');
        return claim;
    }
    async getClaim(claimId, employeeId) {
        const claim = await this.prisma.expenseClaim.findUnique({
            where: { id: claimId },
            include: { items: true },
        });
        if (!claim)
            throw new common_1.NotFoundException('Expense claim not found');
        if (claim.employeeId !== employeeId)
            throw new common_1.ForbiddenException();
        return claim;
    }
    async recalcTotal(claimId) {
        const items = await this.prisma.expenseItem.findMany({ where: { claimId } });
        const total = items.reduce((sum, i) => sum + Number(i.amount), 0);
        return this.prisma.expenseClaim.update({
            where: { id: claimId },
            data: { totalAmount: total },
            include: { items: true },
        });
    }
};
exports.ExpensesService = ExpensesService;
exports.ExpensesService = ExpensesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], ExpensesService);
//# sourceMappingURL=expenses.service.js.map