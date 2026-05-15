import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true, employeeId: true, email: true,
        firstName: true, lastName: true, role: true,
        department: true, managerId: true, createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true, employeeId: true, email: true,
        firstName: true, lastName: true, role: true,
        department: true, managerId: true, createdAt: true,
        manager: { select: { id: true, firstName: true, lastName: true, email: true } },
        subordinates: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findManagers() {
    return this.prisma.user.findMany({
      where: { role: 'MANAGER' },
      select: { id: true, firstName: true, lastName: true, email: true, department: true },
    });
  }

  async getProfile(userId: string) {
    return this.findOne(userId);
  }
}
