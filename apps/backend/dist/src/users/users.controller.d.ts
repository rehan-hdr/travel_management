import { UsersService } from './users.service';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    getProfile(req: any): Promise<{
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
    getManagers(): Promise<{
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        department: string | null;
    }[]>;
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
}
