import { IsEnum, IsString, IsOptional } from 'class-validator';
import { ApprovalAction } from '@prisma/client';

export class ApprovalActionDto {
  @IsEnum(ApprovalAction)
  action: ApprovalAction;

  @IsString()
  @IsOptional()
  comments?: string;
}
