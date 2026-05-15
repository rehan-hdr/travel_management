import { PrismaService } from '../prisma/prisma.service';
import { DocumentType } from '@prisma/client';
export declare class DocumentsService {
    private prisma;
    constructor(prisma: PrismaService);
    upload(requestId: string, userId: string, role: string, file: Express.Multer.File, type: DocumentType): Promise<{
        id: string;
        requestId: string;
        type: import(".prisma/client").$Enums.DocumentType;
        fileName: string;
        filePath: string;
        mimeType: string;
        sizeBytes: number;
        uploadedAt: Date;
    }>;
    findForRequest(requestId: string): Promise<{
        id: string;
        requestId: string;
        type: import(".prisma/client").$Enums.DocumentType;
        fileName: string;
        filePath: string;
        mimeType: string;
        sizeBytes: number;
        uploadedAt: Date;
    }[]>;
    delete(documentId: string, userId: string, role: string): Promise<{
        message: string;
    }>;
}
