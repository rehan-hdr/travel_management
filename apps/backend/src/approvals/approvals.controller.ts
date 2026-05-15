import { Controller, Get, Post, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ApprovalsService } from './approvals.service';
import { ApprovalActionDto } from './dto/approval-action.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('approvals')
export class ApprovalsController {
  constructor(private service: ApprovalsService) {}

  @Roles('MANAGER', 'HR_ADMIN', 'FINANCE')
  @Get('pending')
  getPending(@Request() req) {
    return this.service.getPendingForApprover(req.user.id);
  }

  @Roles('MANAGER', 'HR_ADMIN', 'FINANCE')
  @Post(':id/act')
  act(@Request() req, @Param('id') id: string, @Body() dto: ApprovalActionDto) {
    return this.service.act(id, req.user.id, dto);
  }

  @Get('request/:requestId')
  getForRequest(@Param('requestId') requestId: string) {
    return this.service.getForRequest(requestId);
  }
}
