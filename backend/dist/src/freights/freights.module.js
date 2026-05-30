"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FreightsModule = void 0;
const common_1 = require("@nestjs/common");
const freights_service_1 = require("./freights.service");
const freights_controller_1 = require("./freights.controller");
let FreightsModule = class FreightsModule {
};
exports.FreightsModule = FreightsModule;
exports.FreightsModule = FreightsModule = __decorate([
    (0, common_1.Module)({
        providers: [freights_service_1.FreightsService],
        controllers: [freights_controller_1.FreightsController],
    })
], FreightsModule);
//# sourceMappingURL=freights.module.js.map