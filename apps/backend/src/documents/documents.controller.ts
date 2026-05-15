import {
  Controller, Post, Get, Delete, Param, Query, UseGuards, Request,
  UseInterceptors, UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DocumentType } from '@prisma/client';

const documentStorage = diskStorage({
  destination: './uploads/documents',
  filename: (_, file, cb) => cb(null, `${uuidv4()}${extname(file.originalname)}`),
});

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

@UseGuards(JwtAuthGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private service: DocumentsService) {}

  @Post('request/:requestId')
  @UseInterceptors(FileInterceptor('file', {
    storage: documentStorage,
    limits: { fileSize: MAX_FILE_SIZE },
    fileFilter: (_, file, cb) => {
      const allowed = ['.pdf', '.jpg', '.jpeg', '.png'];
      const ext = extname(file.originalname).toLowerCase();
      cb(null, allowed.includes(ext));
    },
  }))
  upload(
    @Request() req,
    @Param('requestId') requestId: string,
    @Query('type') type: DocumentType,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.service.upload(requestId, req.user.id, req.user.role, file, type || 'OTHER');
  }

  @Get('request/:requestId')
  findForRequest(@Param('requestId') requestId: string) {
    return this.service.findForRequest(requestId);
  }

  @Delete(':id')
  delete(@Request() req, @Param('id') id: string) {
    return this.service.delete(id, req.user.id, req.user.role);
  }
}
