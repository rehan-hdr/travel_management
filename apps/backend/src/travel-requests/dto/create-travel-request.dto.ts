import {
  IsEnum, IsString, IsDateString, IsBoolean,
  IsOptional, IsNumber, IsArray, Min
} from 'class-validator';
import { Type } from 'class-transformer';
import { TravelType, TripType, TravelMode, TravelPurpose, HotelCategory } from '@prisma/client';

export class CreateTravelRequestDto {
  @IsEnum(TravelType)
  travelType: TravelType;

  @IsEnum(TripType)
  tripType: TripType;

  @IsArray()
  @IsString({ each: true })
  destinations: string[];

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsEnum(TravelPurpose)
  purpose: TravelPurpose;

  @IsString()
  @IsOptional()
  purposeDetails?: string;

  @IsString()
  @IsOptional()
  projectId?: string;

  @IsString()
  @IsOptional()
  projectName?: string;

  @IsString()
  @IsOptional()
  costCenter?: string;

  @IsEnum(TravelMode)
  travelMode: TravelMode;

  @IsBoolean()
  @IsOptional()
  accommodationReq?: boolean;

  @IsEnum(HotelCategory)
  @IsOptional()
  hotelCategory?: HotelCategory;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  estimatedBudget: number;

  @IsBoolean()
  @IsOptional()
  advanceRequired?: boolean;

  @IsDateString()
  @IsOptional()
  passportExpiry?: string;

  @IsString()
  @IsOptional()
  visaStatus?: string;
}
