import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getEmployeeDashboard(userId: string) {
    const [requests, expenses, upcoming] = await Promise.all([
      this.prisma.travelRequest.groupBy({
        by: ['status'],
        where: { employeeId: userId },
        _count: true,
      }),
      this.prisma.expenseClaim.findMany({
        where: { employeeId: userId },
        select: { id: true, status: true, totalAmount: true, currency: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      this.prisma.travelRequest.findMany({
        where: { employeeId: userId, startDate: { gte: new Date() }, status: 'APPROVED' },
        orderBy: { startDate: 'asc' },
        take: 3,
        select: { id: true, destinations: true, startDate: true, endDate: true, status: true, travelType: true },
      }),
    ]);

    const statusMap = Object.fromEntries(requests.map(r => [r.status, r._count]));
    return {
      requestCounts: statusMap,
      totalRequests: requests.reduce((s, r) => s + r._count, 0),
      upcomingTrips: upcoming,
      recentExpenses: expenses,
    };
  }

  async getManagerDashboard(managerId: string) {
    const subordinates = await this.prisma.user.findMany({
      where: { managerId },
      select: { id: true },
    });
    const subIds = subordinates.map(s => s.id);

    const [pendingApprovals, teamRequests, teamBudget] = await Promise.all([
      this.prisma.approval.findMany({
        where: { approverId: managerId, action: null },
        include: {
          request: {
            include: { employee: { select: { firstName: true, lastName: true, department: true } } },
          },
        },
        orderBy: { createdAt: 'asc' },
        take: 10,
      }),
      this.prisma.travelRequest.groupBy({
        by: ['status'],
        where: { employeeId: { in: subIds } },
        _count: true,
      }),
      this.prisma.travelRequest.aggregate({
        where: { employeeId: { in: subIds }, status: 'APPROVED' },
        _sum: { estimatedBudget: true },
      }),
    ]);

    return {
      pendingApprovals,
      teamStatusCounts: Object.fromEntries(teamRequests.map(r => [r.status, r._count])),
      totalTeamApprovedBudget: teamBudget._sum.estimatedBudget ?? 0,
    };
  }

  async getHrDashboard() {
    const [allRequests, pendingHr, byDepartment] = await Promise.all([
      this.prisma.travelRequest.groupBy({ by: ['status'], _count: true }),
      this.prisma.approval.count({ where: { level: 'HR', action: null } }),
      this.prisma.travelRequest.groupBy({
        by: ['travelType'],
        _count: true,
      }),
    ]);

    const recentRequests = await this.prisma.travelRequest.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        employee: { select: { firstName: true, lastName: true, department: true } },
      },
    });

    return {
      statusCounts: Object.fromEntries(allRequests.map(r => [r.status, r._count])),
      pendingHrCount: pendingHr,
      byTravelType: Object.fromEntries(byDepartment.map(r => [r.travelType, r._count])),
      recentRequests,
    };
  }

  async getFinanceDashboard() {
    const [pendingFinance, expenseStats, monthlyCost] = await Promise.all([
      this.prisma.approval.count({ where: { level: 'FINANCE', action: null } }),
      this.prisma.expenseClaim.groupBy({ by: ['status'], _count: true, _sum: { totalAmount: true } }),
      this.prisma.travelRequest.aggregate({
        where: { status: 'APPROVED' },
        _sum: { estimatedBudget: true },
        _count: true,
      }),
    ]);

    const pendingClaims = await this.prisma.expenseClaim.findMany({
      where: { status: { in: ['SUBMITTED', 'MANAGER_APPROVED'] } },
      include: {
        employee: { select: { firstName: true, lastName: true } },
        request: { select: { destinations: true } },
      },
      orderBy: { submittedAt: 'asc' },
      take: 10,
    });

    return {
      pendingFinanceApprovals: pendingFinance,
      expenseByStatus: Object.fromEntries(
        expenseStats.map(e => [e.status, { count: e._count, total: e._sum.totalAmount }])
      ),
      totalApprovedBudget: monthlyCost._sum.estimatedBudget ?? 0,
      totalApprovedTrips: monthlyCost._count,
      pendingClaims,
    };
  }
}
