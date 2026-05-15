import { Controller, Post, Get, Param, Body, UseGuards, Request, Patch } from '@nestjs/common';
import { TravelRequestsService } from './travel-requests.service';
import { CreateTravelRequestDto } from './dto/create-travel-request.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('travel-requests')
export class TravelRequestsController {
  constructor(private service: TravelRequestsService) {}

  @Roles('EMPLOYEE')
  @Post()
  create(@Request() req, @Body() dto: CreateTravelRequestDto) {
    return this.service.create(req.user.id, dto);
  }

  @Roles('EMPLOYEE')
  @Post(':id/submit')
  submit(@Request() req, @Param('id') id: string) {
    return this.service.submit(id, req.user.id);
  }

  @Roles('EMPLOYEE')
  @Patch(':id')
  update(@Request() req, @Param('id') id: string, @Body() dto: CreateTravelRequestDto) {
    return this.service.update(id, req.user.id, dto);
  }

  @Roles('EMPLOYEE')
  @Patch(':id/cancel')
  cancel(@Request() req, @Param('id') id: string) {
    return this.service.cancel(id, req.user.id);
  }

  @Get()
  findAll(@Request() req) {
    return this.service.findAll(req.user.id, req.user.role);
  }

  @Get(':id')
  findOne(@Request() req, @Param('id') id: string) {
    return this.service.findOne(id, req.user.id, req.user.role);
  }
}
