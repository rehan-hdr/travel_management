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
exports.ExpensesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const path_1 = require("path");
const uuid_1 = require("uuid");
const expenses_service_1 = require("./expenses.service");
const create_expense_claim_dto_1 = require("./dto/create-expense-claim.dto");
const add_expense_item_dto_1 = require("./dto/add-expense-item.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_guard_1 = require("../auth/roles.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
const receiptStorage = (0, multer_1.diskStorage)({
    destination: './uploads/receipts',
    filename: (_, file, cb) => cb(null, `${(0, uuid_1.v4)()}${(0, path_1.extname)(file.originalname)}`),
});
let ExpensesController = class ExpensesController {
    service;
    constructor(service) {
        this.service = service;
    }
    create(req, dto) {
        return this.service.createClaim(req.user.id, dto);
    }
    addItem(req, claimId, dto, file) {
        return this.service.addItem(claimId, req.user.id, dto, file?.path);
    }
    removeItem(req, claimId, itemId) {
        return this.service.removeItem(claimId, itemId, req.user.id);
    }
    submit(req, claimId) {
        return this.service.submit(claimId, req.user.id);
    }
    approveByFinance(claimId) {
        return this.service.approveByFinance(claimId);
    }
    markReimbursed(claimId) {
        return this.service.markReimbursed(claimId);
    }
    findAll(req) {
        return this.service.findAll(req.user.id, req.user.role);
    }
    findOne(claimId) {
        return this.service.findOne(claimId);
    }
};
exports.ExpensesController = ExpensesController;
__decorate([
    (0, roles_decorator_1.Roles)('EMPLOYEE'),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_expense_claim_dto_1.CreateExpenseClaimDto]),
    __metadata("design:returntype", void 0)
], ExpensesController.prototype, "create", null);
__decorate([
    (0, roles_decorator_1.Roles)('EMPLOYEE'),
    (0, common_1.Post)(':claimId/items'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('receipt', { storage: receiptStorage })),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('claimId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, add_expense_item_dto_1.AddExpenseItemDto, Object]),
    __metadata("design:returntype", void 0)
], ExpensesController.prototype, "addItem", null);
__decorate([
    (0, roles_decorator_1.Roles)('EMPLOYEE'),
    (0, common_1.Delete)(':claimId/items/:itemId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('claimId')),
    __param(2, (0, common_1.Param)('itemId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], ExpensesController.prototype, "removeItem", null);
__decorate([
    (0, roles_decorator_1.Roles)('EMPLOYEE'),
    (0, common_1.Post)(':claimId/submit'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('claimId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ExpensesController.prototype, "submit", null);
__decorate([
    (0, roles_decorator_1.Roles)('FINANCE'),
    (0, common_1.Patch)(':claimId/approve'),
    __param(0, (0, common_1.Param)('claimId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ExpensesController.prototype, "approveByFinance", null);
__decorate([
    (0, roles_decorator_1.Roles)('FINANCE'),
    (0, common_1.Patch)(':claimId/reimburse'),
    __param(0, (0, common_1.Param)('claimId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ExpensesController.prototype, "markReimbursed", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ExpensesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':claimId'),
    __param(0, (0, common_1.Param)('claimId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ExpensesController.prototype, "findOne", null);
exports.ExpensesController = ExpensesController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('expenses'),
    __metadata("design:paramtypes", [expenses_service_1.ExpensesService])
], ExpensesController);
//# sourceMappingURL=expenses.controller.js.map