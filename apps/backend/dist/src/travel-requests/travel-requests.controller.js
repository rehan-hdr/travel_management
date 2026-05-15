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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TravelRequestsController = void 0;
const common_1 = require("@nestjs/common");
const travel_requests_service_1 = require("./travel-requests.service");
const create_travel_request_dto_1 = require("./dto/create-travel-request.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_guard_1 = require("../auth/roles.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
let TravelRequestsController = class TravelRequestsController {
    service;
    constructor(service) {
        this.service = service;
    }
    create(req, dto) {
        return this.service.create(req.user.id, dto);
    }
    submit(req, id) {
        return this.service.submit(id, req.user.id);
    }
    update(req, id, dto) {
        return this.service.update(id, req.user.id, dto);
    }
    cancel(req, id) {
        return this.service.cancel(id, req.user.id);
    }
    findAll(req) {
        return this.service.findAll(req.user.id, req.user.role);
    }
    findOne(req, id) {
        return this.service.findOne(id, req.user.id, req.user.role);
    }
};
exports.TravelRequestsController = TravelRequestsController;
__decorate([
    (0, roles_decorator_1.Roles)('EMPLOYEE'),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_travel_request_dto_1.CreateTravelRequestDto]),
    __metadata("design:returntype", void 0)
], TravelRequestsController.prototype, "create", null);
__decorate([
    (0, roles_decorator_1.Roles)('EMPLOYEE'),
    (0, common_1.Post)(':id/submit'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TravelRequestsController.prototype, "submit", null);
__decorate([
    (0, roles_decorator_1.Roles)('EMPLOYEE'),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, create_travel_request_dto_1.CreateTravelRequestDto]),
    __metadata("design:returntype", void 0)
], TravelRequestsController.prototype, "update", null);
__decorate([
    (0, roles_decorator_1.Roles)('EMPLOYEE'),
    (0, common_1.Patch)(':id/cancel'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TravelRequestsController.prototype, "cancel", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TravelRequestsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TravelRequestsController.prototype, "findOne", null);
exports.TravelRequestsController = TravelRequestsController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('travel-requests'),
    __metadata("design:paramtypes", [travel_requests_service_1.TravelRequestsService])
], TravelRequestsController);
//# sourceMappingURL=travel-requests.controller.js.map