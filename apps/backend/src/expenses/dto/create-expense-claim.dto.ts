import { IsString, IsOptional } from 'class-validator';

export class CreateExpenseClaimDto {
  @IsString()
  requestId: string;

  @IsString()
  @IsOptional()
  currency?: string;
}
