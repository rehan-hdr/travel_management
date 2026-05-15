import {
  Controller, Post, Get, Delete, Patch, Param, Body, UseGuards, Request, UseInterceptors, UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { ExpensesService } from './expenses.service';
import { CreateExpenseClaimDto } from './dto/create-expense-claim.dto';
import { AddExpenseItemDto } from './dto/add-expense-item.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

const receiptStorage = diskStorage({
  destination: './uploads/receipts',
  filename: (_, file, cb) => cb(null, `${uuidv4()}${extname(file.originalname)}`),
});

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('expenses')
export class ExpensesController {
  constructor(private service: ExpensesService) {}

  @Roles('EMPLOYEE')
  @Post()
  create(@Request() req, @Body() dto: CreateExpenseClaimDto) {
    return this.service.createClaim(req.user.id, dto);
  }

  @Roles('EMPLOYEE')
  @Post(':claimId/items')
  @UseInterceptors(FileInterceptor('receipt', { storage: receiptStorage }))
  addItem(
    @Request() req,
    @Param('claimId') claimId: string,
    @Body() dto: AddExpenseItemDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.addItem(claimId, req.user.id, dto, file?.path);
  }

  @Roles('EMPLOYEE')
  @Delete(':claimId/items/:itemId')
  removeItem(@Request() req, @Param('claimId') claimId: string, @Param('itemId') itemId: string) {
    return this.service.removeItem(claimId, itemId, req.user.id);
  }

  @Roles('EMPLOYEE')
  @Post(':claimId/submit')
  submit(@Request() req, @Param('claimId') claimId: string) {
    return this.service.submit(claimId, req.user.id);
  }

  @Roles('FINANCE')
  @Patch(':claimId/approve')
  approveByFinance(@Param('claimId') claimId: string) {
    return this.service.approveByFinance(claimId);
  }

  @Roles('FINANCE')
  @Patch(':claimId/reimburse')
  markReimbursed(@Param('claimId') claimId: string) {
    return this.service.markReimbursed(claimId);
  }

  @Get()
  findAll(@Request() req) {
    return this.service.findAll(req.user.id, req.user.role);
  }

  @Get(':claimId')
  findOne(@Param('claimId') claimId: string) {
    return this.service.findOne(claimId);
  }
}
