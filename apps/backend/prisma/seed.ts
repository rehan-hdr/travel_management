import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hash = (pw: string) => bcrypt.hash(pw, 12);

  console.log('🌱 Seeding database...');

  // Finance user
  const finance = await prisma.user.upsert({
    where: { email: 'finance@tms.com' },
    update: {},
    create: {
      employeeId: 'EMP-FIN-001',
      email: 'finance@tms.com',
      passwordHash: await hash('Finance@123'),
      firstName: 'Zaid',
      lastName: 'Ali',
      role: 'FINANCE',
      department: 'Finance',
    },
  });

  // HR Admin
  const hr = await prisma.user.upsert({
    where: { email: 'hr@tms.com' },
    update: {},
    create: {
      employeeId: 'EMP-HR-001',
      email: 'hr@tms.com',
      passwordHash: await hash('HrAdmin@123'),
      firstName: 'Sana',
      lastName: 'Khan',
      role: 'HR_ADMIN',
      department: 'Human Resources',
    },
  });

  // Manager
  const manager = await prisma.user.upsert({
    where: { email: 'manager@tms.com' },
    update: {},
    create: {
      employeeId: 'EMP-MGR-001',
      email: 'manager@tms.com',
      passwordHash: await hash('Manager@123'),
      firstName: 'Bilal',
      lastName: 'Hussain',
      role: 'MANAGER',
      department: 'Engineering',
    },
  });

  // Employee
  await prisma.user.upsert({
    where: { email: 'employee@tms.com' },
    update: {},
    create: {
      employeeId: 'EMP-001',
      email: 'employee@tms.com',
      passwordHash: await hash('Employee@123'),
      firstName: 'Ahmed',
      lastName: 'Raza',
      role: 'EMPLOYEE',
      department: 'Engineering',
      managerId: manager.id,
    },
  });

  console.log('✅ Seeded users:');
  console.log('  employee@tms.com  / Employee@123  (Employee)');
  console.log('  manager@tms.com   / Manager@123   (Manager)');
  console.log('  hr@tms.com        / HrAdmin@123   (HR Admin)');
  console.log('  finance@tms.com   / Finance@123   (Finance)');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
