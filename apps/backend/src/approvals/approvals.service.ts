import {
  Injectable, NotFoundException, ForbiddenException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ApprovalActionDto } from './dto/approval-action.dto';
import { NotificationsService } from '../notifications/notifications.service';


@Injectable()
export class ApprovalsService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  /** Get all pending approvals for the current approver */
  async getPendingForApprover(approverId: string) {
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

  /** Act on an approval (approve / reject / request_changes / escalate) */
  async act(approvalId: string, approverId: string, dto: ApprovalActionDto) {
    const approval = await this.prisma.approval.findUnique({
      where: { id: approvalId },
      include: { request: { include: { employee: true } } },
    });

    if (!approval) throw new NotFoundException('Approval record not found');
    if (approval.approverId !== approverId) throw new ForbiddenException();
    if (approval.action !== null) throw new BadRequestException('Already acted on this approval');

    // Record the action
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

  private async handleApprove(level: string, request: any, employee: any) {
    if (level === 'MANAGER') {
      const hrUsers = await this.prisma.user.findMany({ where: { role: 'HR_ADMIN' } });
      if (hrUsers.length === 0) {
        throw new BadRequestException('No HR admin users found. All requests must go through HR before Finance.');
      }
      await this.prisma.travelRequest.update({ where: { id: request.id }, data: { status: 'PENDING_HR' } });
      for (const hr of hrUsers) {
        await this.prisma.approval.create({ data: { requestId: request.id, approverId: hr.id, level: 'HR' } });
        await this.notifications.create(hr.id, request.id, 'HR Verification Needed', `Travel request from ${employee.firstName} ${employee.lastName} requires HR verification.`);
      }
    } else if (level === 'HR') {
      await this.routeToFinance(request, employee);
    } else if (level === 'FINANCE') {
      await this.prisma.travelRequest.update({ where: { id: request.id }, data: { status: 'APPROVED' } });
      await this.notifications.create(employee.id, request.id, 'Travel Request Approved', 'Your travel request has been fully approved!');
    }

    return { message: 'Approved and routed to next stage' };
  }

  private async routeToFinance(request: any, employee: any) {
    const financeUsers = await this.prisma.user.findMany({ where: { role: 'FINANCE' } });
    if (financeUsers.length === 0) {
      throw new BadRequestException('No Finance users found. All requests must go through Finance for final approval.');
    }
    await this.prisma.travelRequest.update({ where: { id: request.id }, data: { status: 'PENDING_FINANCE' } });
    for (const f of financeUsers) {
      await this.prisma.approval.create({ data: { requestId: request.id, approverId: f.id, level: 'FINANCE' } });
      await this.notifications.create(f.id, request.id, 'Budget Approval Needed', `Travel request from ${employee.firstName} ${employee.lastName} needs finance approval.`);
    }
  }

  /** Get all approvals for a specific request */
  async getForRequest(requestId: string) {
    return this.prisma.approval.findMany({
      where: { requestId },
      include: { approver: { select: { id: true, firstName: true, lastName: true, role: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }
}
