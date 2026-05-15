import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DocumentType } from '@prisma/client';

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) {}

  async upload(
    requestId: string,
    userId: string,
    role: string,
    file: Express.Multer.File,
    type: DocumentType,
  ) {
    const request = await this.prisma.travelRequest.findUnique({ where: { id: requestId } });
    if (!request) throw new NotFoundException('Travel request not found');

    if (role === 'EMPLOYEE' && request.employeeId !== userId) throw new ForbiddenException();

    return this.prisma.document.create({
      data: {
        requestId,
        type,
        fileName: file.originalname,
        filePath: file.path,
        mimeType: file.mimetype,
        sizeBytes: file.size,
      },
    });
  }

  async findForRequest(requestId: string) {
    return this.prisma.document.findMany({
      where: { requestId },
      orderBy: { uploadedAt: 'desc' },
    });
  }

  async delete(documentId: string, userId: string, role: string) {
    const doc = await this.prisma.document.findUnique({
      where: { id: documentId },
      include: { request: true },
    });
    if (!doc) throw new NotFoundException('Document not found');
    if (role === 'EMPLOYEE' && doc.request.employeeId !== userId) throw new ForbiddenException();

    await this.prisma.document.delete({ where: { id: documentId } });
    return { message: 'Document deleted' };
  }
}
