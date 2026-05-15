import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTravelRequestDto } from './dto/create-travel-request.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { RequestStatus } from '@prisma/client';

const ADVANCE_NOTICE_DAYS = 7;

@Injectable()
export class TravelRequestsService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  async create(employeeId: string, dto: CreateTravelRequestDto) {
    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);
    const now = new Date();

    if (start <= now) throw new BadRequestException('Start date must be in the future');
    if (end < start) throw new BadRequestException('End date must be after start date');

    const daysUntilTravel = Math.ceil((start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntilTravel < ADVANCE_NOTICE_DAYS) {
      throw new BadRequestException(`Travel requests require at least ${ADVANCE_NOTICE_DAYS} days advance notice`);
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

  async submit(requestId: string, employeeId: string) {
    const request = await this.findOneOwned(requestId, employeeId);
    if (!['DRAFT', 'CHANGES_REQUESTED'].includes(request.status)) {
      throw new BadRequestException('Only draft or changes-requested requests can be submitted');
    }

    const employee = await this.prisma.user.findUnique({ where: { id: employeeId } });
    if (!employee?.managerId) throw new BadRequestException('No manager assigned to your account');

    const updated = await this.prisma.travelRequest.update({
      where: { id: requestId },
      data: { status: 'PENDING_MANAGER' },
    });

    // Create manager approval record
    await this.prisma.approval.create({
      data: { requestId, approverId: employee.managerId, level: 'MANAGER' },
    });

    // Notify manager
    await this.notifications.create(employee.managerId, requestId, 'New Travel Request', `${employee.firstName} ${employee.lastName} submitted a travel request for approval.`);

    return updated;
  }

  async findAll(userId: string, role: string) {
    const where: any = {};
    if (role === 'EMPLOYEE') where.employeeId = userId;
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

  async findOne(requestId: string, userId: string, role: string) {
    const request = await this.prisma.travelRequest.findUnique({
      where: { id: requestId },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, email: true, department: true, managerId: true } },
        approvals: { include: { approver: { select: { id: true, firstName: true, lastName: true, role: true } } } },
        documents: true,
        expenseClaim: { include: { items: true } },
      },
    });
    if (!request) throw new NotFoundException('Travel request not found');

    if (role === 'EMPLOYEE' && request.employeeId !== userId) {
      throw new ForbiddenException();
    }

    return request;
  }

  async update(requestId: string, employeeId: string, dto: Partial<CreateTravelRequestDto>) {
    const request = await this.findOneOwned(requestId, employeeId);
    if (!['DRAFT', 'CHANGES_REQUESTED'].includes(request.status)) {
      throw new BadRequestException('Only draft or changes-requested requests can be updated');
    }

    const start = dto.startDate ? new Date(dto.startDate) : undefined;
    const end = dto.endDate ? new Date(dto.endDate) : undefined;
    if (start && end && end < start) throw new BadRequestException('End date must be after start date');

    let durationDays: number | undefined;
    if (start && end) {
      durationDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    }

    return this.prisma.travelRequest.update({
      where: { id: requestId },
      data: {
        ...(dto.travelType    && { travelType: dto.travelType }),
        ...(dto.tripType      && { tripType: dto.tripType }),
        ...(dto.destinations  && { destinations: dto.destinations }),
        ...(start             && { startDate: start }),
        ...(end               && { endDate: end }),
        ...(durationDays      && { durationDays }),
        ...(dto.purpose       && { purpose: dto.purpose }),
        purposeDetails:   dto.purposeDetails,
        ...(dto.travelMode    && { travelMode: dto.travelMode }),
        ...(dto.estimatedBudget !== undefined && { estimatedBudget: dto.estimatedBudget }),
        ...(dto.accommodationReq !== undefined && { accommodationReq: dto.accommodationReq }),
        hotelCategory:    dto.accommodationReq ? dto.hotelCategory : null,
        ...(dto.advanceRequired !== undefined && { advanceRequired: dto.advanceRequired }),
      },
    });
  }

  async cancel(requestId: string, employeeId: string) {
    const request = await this.findOneOwned(requestId, employeeId);
    if (!['DRAFT', 'PENDING_MANAGER'].includes(request.status)) {
      throw new BadRequestException('Cannot cancel a request in its current state');
    }
    return this.prisma.travelRequest.update({
      where: { id: requestId },
      data: { status: 'CANCELLED' },
    });
  }

  private async findOneOwned(requestId: string, employeeId: string) {
    const request = await this.prisma.travelRequest.findUnique({ where: { id: requestId } });
    if (!request) throw new NotFoundException('Travel request not found');
    if (request.employeeId !== employeeId) throw new ForbiddenException();
    return request;
  }
}
