"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    const hash = (pw) => bcrypt.hash(pw, 12);
    console.log('🌱 Seeding database...');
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
//# sourceMappingURL=seed.js.map