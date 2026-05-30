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
exports.FreightsController = void 0;
const common_1 = require("@nestjs/common");
const freights_service_1 = require("./freights.service");
const create_freight_simple_dto_1 = require("./dto/create-freight-simple.dto");
const create_freight_advanced_dto_1 = require("./dto/create-freight-advanced.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let FreightsController = class FreightsController {
    freightsService;
    constructor(freightsService) {
        this.freightsService = freightsService;
    }
    findAll(req) {
        return this.freightsService.findAll(req.user.id);
    }
    findOne(id, req) {
        return this.freightsService.findOne(id, req.user.id);
    }
    createSimple(dto, req) {
        return this.freightsService.createSimple(req.user.id, dto);
    }
    createAdvanced(dto, req) {
        return this.freightsService.createAdvanced(req.user.id, dto);
    }
    calculatePreview(dto) {
        return this.freightsService.calculateAdvancedPreview(dto);
    }
    remove(id, req) {
        return this.freightsService.remove(id, req.user.id);
    }
};
exports.FreightsController = FreightsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], FreightsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], FreightsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)('simple'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_freight_simple_dto_1.CreateFreightSimpleDto, Object]),
    __metadata("design:returntype", void 0)
], FreightsController.prototype, "createSimple", null);
__decorate([
    (0, common_1.Post)('advanced'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_freight_advanced_dto_1.CreateFreightAdvancedDto, Object]),
    __metadata("design:returntype", void 0)
], FreightsController.prototype, "createAdvanced", null);
__decorate([
    (0, common_1.Post)('advanced/preview'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_freight_advanced_dto_1.CreateFreightAdvancedDto]),
    __metadata("design:returntype", void 0)
], FreightsController.prototype, "calculatePreview", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], FreightsController.prototype, "remove", null);
exports.FreightsController = FreightsController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('freights'),
    __metadata("design:paramtypes", [freights_service_1.FreightsService])
], FreightsController);
//# sourceMappingURL=freights.controller.js.map