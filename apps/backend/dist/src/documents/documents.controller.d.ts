import { DocumentsService } from './documents.service';
import { DocumentType } from '@prisma/client';
export declare class DocumentsController {
    private service;
    constructor(service: DocumentsService);
    upload(req: any, requestId: string, type: DocumentType, file: Express.Multer.File): Promise<{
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
    delete(req: any, id: string): Promise<{
        message: string;
    }>;
}
