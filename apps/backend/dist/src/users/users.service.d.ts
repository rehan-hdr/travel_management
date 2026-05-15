import { PrismaService } from '../prisma/prisma.service';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<{
        id: string;
        employeeId: string;
        email: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
        department: string | null;
        managerId: string | null;
        createdAt: Date;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        employeeId: string;
        email: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
        department: string | null;
        managerId: string | null;
        createdAt: Date;
        manager: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        } | null;
        subordinates: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import(".prisma/client").$Enums.Role;
        }[];
    }>;
    findManagers(): Promise<{
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        department: string | null;
    }[]>;
    getProfile(userId: string): Promise<{
        id: string;
        employeeId: string;
        email: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
        department: string | null;
        managerId: string | null;
        createdAt: Date;
        manager: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        } | null;
        subordinates: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import(".prisma/client").$Enums.Role;
        }[];
    }>;
}
