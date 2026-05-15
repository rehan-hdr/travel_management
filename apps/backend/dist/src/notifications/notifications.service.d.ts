import { PrismaService } from '../prisma/prisma.service';
export declare class NotificationsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(userId: string, requestId: string | null, title: string, message: string): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        message: string;
        isRead: boolean;
        userId: string;
        requestId: string | null;
    }>;
    findAll(userId: string): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        message: string;
        isRead: boolean;
        userId: string;
        requestId: string | null;
    }[]>;
    markRead(id: string, userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    markAllRead(userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getUnreadCount(userId: string): Promise<{
        count: number;
    }>;
}
