import {
  Injectable, NotFoundException, ForbiddenException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExpenseClaimDto } from './dto/create-expense-claim.dto';
import { AddExpenseItemDto } from './dto/add-expense-item.dto';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ExpensesService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  async createClaim(employeeId: string, dto: CreateExpenseClaimDto) {
    const request = await this.prisma.travelRequest.findUnique({ where: { id: dto.requestId } });
    if (!request) throw new NotFoundException('Travel request not found');
    if (request.employeeId !== employeeId) throw new ForbiddenException();
    if (request.status !== 'APPROVED') throw new BadRequestException('Can only submit expenses for approved trips');

    const existing = await this.prisma.expenseClaim.findUnique({ where: { requestId: dto.requestId } });
    if (existing) throw new BadRequestException('Expense claim already exists for this trip');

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

  async addItem(claimId: string, employeeId: string, dto: AddExpenseItemDto, receiptPath?: string) {
    const claim = await this.getClaim(claimId, employeeId);
    if (!['DRAFT', 'SUBMITTED'].includes(claim.status)) {
      throw new BadRequestException('Cannot modify a processed expense claim');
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

  async removeItem(claimId: string, itemId: string, employeeId: string) {
    const claim = await this.getClaim(claimId, employeeId);
    if (claim.status !== 'DRAFT') throw new BadRequestException('Can only remove items from draft claims');
    await this.prisma.expenseItem.delete({ where: { id: itemId } });
    return this.recalcTotal(claimId);
  }

  async submit(claimId: string, employeeId: string) {
    const claim = await this.getClaim(claimId, employeeId);
    if (claim.status !== 'DRAFT') throw new BadRequestException('Claim is not in draft status');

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

  async approveByFinance(claimId: string) {
    const claim = await this.prisma.expenseClaim.findUnique({ where: { id: claimId } });
    if (!claim) throw new NotFoundException('Expense claim not found');
    if (!['SUBMITTED', 'MANAGER_APPROVED'].includes(claim.status)) {
      throw new BadRequestException('Claim is not in a state for finance approval');
    }

    const updated = await this.prisma.expenseClaim.update({
      where: { id: claimId },
      data: { status: 'FINANCE_APPROVED' },
    });

    await this.notifications.create(claim.employeeId, claim.requestId, 'Expense Approved', `Your expense claim of ${claim.totalAmount} ${claim.currency} has been approved for reimbursement.`);
    return updated;
  }

  async markReimbursed(claimId: string) {
    const claim = await this.prisma.expenseClaim.findUnique({ where: { id: claimId } });
    if (!claim) throw new NotFoundException('Expense claim not found');
    if (claim.status !== 'FINANCE_APPROVED') throw new BadRequestException('Claim must be finance-approved first');

    const updated = await this.prisma.expenseClaim.update({
      where: { id: claimId },
      data: { status: 'REIMBURSED' },
    });

    await this.notifications.create(claim.employeeId, claim.requestId, 'Reimbursement Processed', `Your reimbursement of ${claim.totalAmount} ${claim.currency} has been processed.`);
    return updated;
  }

  async findAll(userId: string, role: string) {
    const where: any = {};
    if (role === 'EMPLOYEE') where.employeeId = userId;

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

  async findOne(claimId: string) {
    const claim = await this.prisma.expenseClaim.findUnique({
      where: { id: claimId },
      include: {
        items: true,
        employee: { select: { id: true, firstName: true, lastName: true, email: true } },
        request: { select: { id: true, destinations: true, startDate: true, endDate: true, estimatedBudget: true, travelType: true } },
      },
    });
    if (!claim) throw new NotFoundException('Expense claim not found');
    return claim;
  }

  private async getClaim(claimId: string, employeeId: string) {
    const claim = await this.prisma.expenseClaim.findUnique({
      where: { id: claimId },
      include: { items: true },
    });
    if (!claim) throw new NotFoundException('Expense claim not found');
    if (claim.employeeId !== employeeId) throw new ForbiddenException();
    return claim;
  }

  private async recalcTotal(claimId: string) {
    const items = await this.prisma.expenseItem.findMany({ where: { claimId } });
    const total = items.reduce((sum, i) => sum + Number(i.amount), 0);
    return this.prisma.expenseClaim.update({
      where: { id: claimId },
      data: { totalAmount: total },
      include: { items: true },
    });
  }
}
