import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private service: DashboardService) {}

  @Roles('EMPLOYEE')
  @Get('employee')
  employee(@Request() req) {
    return this.service.getEmployeeDashboard(req.user.id);
  }

  @Roles('MANAGER')
  @Get('manager')
  manager(@Request() req) {
    return this.service.getManagerDashboard(req.user.id);
  }

  @Roles('HR_ADMIN')
  @Get('hr')
  hr() {
    return this.service.getHrDashboard();
  }

  @Roles('FINANCE')
  @Get('finance')
  finance() {
    return this.service.getFinanceDashboard();
  }
}
