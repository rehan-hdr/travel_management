import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TravelRequestsModule } from './travel-requests/travel-requests.module';
import { ApprovalsModule } from './approvals/approvals.module';
import { ExpensesModule } from './expenses/expenses.module';
import { DocumentsModule } from './documents/documents.module';
import { NotificationsModule } from './notifications/notifications.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    TravelRequestsModule,
    ApprovalsModule,
    ExpensesModule,
    DocumentsModule,
    NotificationsModule,
    DashboardModule,
  ],
})
export class AppModule {}
