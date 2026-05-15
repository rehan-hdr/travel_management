import { Module } from '@nestjs/common';
import { TravelRequestsService } from './travel-requests.service';
import { TravelRequestsController } from './travel-requests.controller';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [NotificationsModule],
  providers: [TravelRequestsService],
  controllers: [TravelRequestsController],
  exports: [TravelRequestsService],
})
export class TravelRequestsModule {}
