import { Role } from '@prisma/client';
export declare class RegisterDto {
    employeeId: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: Role;
    department?: string;
    managerId?: string;
}
