"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateTravelRequestDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const client_1 = require("@prisma/client");
class CreateTravelRequestDto {
    travelType;
    tripType;
    destinations;
    startDate;
    endDate;
    purpose;
    purposeDetails;
    projectId;
    projectName;
    costCenter;
    travelMode;
    accommodationReq;
    hotelCategory;
    estimatedBudget;
    advanceRequired;
    passportExpiry;
    visaStatus;
}
exports.CreateTravelRequestDto = CreateTravelRequestDto;
__decorate([
    (0, class_validator_1.IsEnum)(client_1.TravelType),
    __metadata("design:type", String)
], CreateTravelRequestDto.prototype, "travelType", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(client_1.TripType),
    __metadata("design:type", String)
], CreateTravelRequestDto.prototype, "tripType", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateTravelRequestDto.prototype, "destinations", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateTravelRequestDto.prototype, "startDate", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateTravelRequestDto.prototype, "endDate", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(client_1.TravelPurpose),
    __metadata("design:type", String)
], CreateTravelRequestDto.prototype, "purpose", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateTravelRequestDto.prototype, "purposeDetails", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateTravelRequestDto.prototype, "projectId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateTravelRequestDto.prototype, "projectName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateTravelRequestDto.prototype, "costCenter", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(client_1.TravelMode),
    __metadata("design:type", String)
], CreateTravelRequestDto.prototype, "travelMode", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateTravelRequestDto.prototype, "accommodationReq", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(client_1.HotelCategory),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateTravelRequestDto.prototype, "hotelCategory", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_transformer_1.Type)(() => Number),
    __metadata("design:type", Number)
], CreateTravelRequestDto.prototype, "estimatedBudget", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateTravelRequestDto.prototype, "advanceRequired", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateTravelRequestDto.prototype, "passportExpiry", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateTravelRequestDto.prototype, "visaStatus", void 0);
//# sourceMappingURL=create-travel-request.dto.js.map