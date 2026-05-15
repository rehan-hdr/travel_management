import { TravelType, TripType, TravelMode, TravelPurpose, HotelCategory } from '@prisma/client';
export declare class CreateTravelRequestDto {
    travelType: TravelType;
    tripType: TripType;
    destinations: string[];
    startDate: string;
    endDate: string;
    purpose: TravelPurpose;
    purposeDetails?: string;
    projectId?: string;
    projectName?: string;
    costCenter?: string;
    travelMode: TravelMode;
    accommodationReq?: boolean;
    hotelCategory?: HotelCategory;
    estimatedBudget: number;
    advanceRequired?: boolean;
    passportExpiry?: string;
    visaStatus?: string;
}
