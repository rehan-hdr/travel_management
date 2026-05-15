import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private service;
    constructor(service: NotificationsService);
    findAll(req: any): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        message: string;
        isRead: boolean;
        userId: string;
        requestId: string | null;
    }[]>;
    unreadCount(req: any): Promise<{
        count: number;
    }>;
    markRead(req: any, id: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    markAllRead(req: any): Promise<import(".prisma/client").Prisma.BatchPayload>;
}
