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
exports.FreightsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const simple_calculator_1 = require("./calculators/simple.calculator");
const advanced_calculator_1 = require("./calculators/advanced.calculator");
const TAX_REGIME_MAP = {
    'lucro-real': client_1.TaxRegime.LUCRO_REAL,
    'lucro-presumido': client_1.TaxRegime.LUCRO_PRESUMIDO,
    'simples': client_1.TaxRegime.SIMPLES_NACIONAL,
    'mei': client_1.TaxRegime.MEI,
    'LUCRO_REAL': client_1.TaxRegime.LUCRO_REAL,
    'LUCRO_PRESUMIDO': client_1.TaxRegime.LUCRO_PRESUMIDO,
    'SIMPLES_NACIONAL': client_1.TaxRegime.SIMPLES_NACIONAL,
    'MEI': client_1.TaxRegime.MEI,
};
let FreightsService = class FreightsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll(userId) {
        return this.prisma.freight.findMany({
            where: { userId },
            include: { result: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id, userId) {
        const freight = await this.prisma.freight.findFirst({
            where: { id, userId },
            include: { driverCost: true, capex: true, variableCost: true, result: true, vehicle: true },
        });
        if (!freight)
            throw new common_1.NotFoundException('Frete não encontrado');
        return freight;
    }
    async createSimple(userId, dto) {
        const result = (0, simple_calculator_1.calcSimple)({
            kmTotal: dto.kmTotal,
            capacity: dto.capacity,
            dieselPrice: dto.dieselPrice,
            averageConsumption: dto.averageConsumption,
            toll: dto.toll,
            fixedCostMonth: dto.fixedCostMonth,
            markup: dto.markup,
        });
        return this.prisma.freight.create({
            data: {
                userId,
                description: dto.description,
                type: client_1.FreightType.SIMPLES,
                taxRegime: TAX_REGIME_MAP[dto.taxRegime] ?? client_1.TaxRegime.LUCRO_REAL,
                markup: dto.markup,
                pisCofins: 0,
                icms: 0,
                distanceOutward: dto.kmTotal / 2,
                distanceReturn: dto.kmTotal / 2,
                tripsPerMonth: 1,
                capacity: dto.capacity,
                result: {
                    create: {
                        grossRevenue: result.netRevenue,
                        netRevenue: result.netRevenue,
                        totalFixedCost: dto.fixedCostMonth,
                        totalVariableCost: result.dieselCostTotal + dto.toll,
                        totalCost: result.totalCost,
                        taxes: 0,
                        contributionMarginAbs: result.netProfit,
                        contributionMarginPct: result.netProfitPct,
                        breakEven: dto.fixedCostMonth,
                        operationalResult: result.netProfit,
                        irpjCsll: 0,
                        netProfit: result.netProfit,
                        netProfitPct: result.netProfitPct,
                        grossRevenuePerTrip: result.netRevenue,
                        netRevenuePerTrip: result.netRevenue,
                        revenuePerKm: result.revenuePerKm,
                        fixedCostPerKm: dto.kmTotal > 0 ? dto.fixedCostMonth / dto.kmTotal : 0,
                        totalCostPerKm: dto.kmTotal > 0 ? result.totalCost / dto.kmTotal : 0,
                        kmPerMonth: dto.kmTotal,
                        totalVolume: dto.capacity,
                    },
                },
            },
            include: { result: true },
        });
    }
    async createAdvanced(userId, dto) {
        const result = (0, advanced_calculator_1.calcAdvanced)({
            distanceOutward: dto.distanceOutward,
            distanceReturn: dto.distanceReturn,
            tripsPerMonth: dto.tripsPerMonth,
            capacity: dto.capacity,
            pisCofins: dto.pisCofins,
            icms: dto.icms,
            markup: dto.markup,
            driver: dto.driver,
            capex: dto.capex,
            variable: dto.variable,
        });
        return this.prisma.freight.create({
            data: {
                userId,
                vehicleId: dto.vehicleId ?? null,
                description: dto.description,
                type: client_1.FreightType.AVANCADO,
                taxRegime: TAX_REGIME_MAP[dto.taxRegime] ?? client_1.TaxRegime.LUCRO_REAL,
                markup: dto.markup,
                pisCofins: dto.pisCofins,
                icms: dto.icms,
                distanceOutward: dto.distanceOutward,
                distanceReturn: dto.distanceReturn,
                tripsPerMonth: dto.tripsPerMonth,
                capacity: dto.capacity,
                driverCost: {
                    create: {
                        calculateDriver: dto.driver.calculateDriver,
                        salary: dto.driver.salary,
                        hazardPay: dto.driver.hazardPay,
                        dailyAllowance: dto.driver.dailyAllowance,
                        healthInsurance: dto.driver.healthInsurance,
                        foodAllowance: dto.driver.foodAllowance,
                        lifeInsurance: dto.driver.lifeInsurance,
                        bonus: dto.driver.bonus,
                        productivityBonus: dto.driver.productivityBonus,
                    },
                },
                capex: {
                    create: { ...dto.capex },
                },
                variableCost: {
                    create: { ...dto.variable },
                },
                result: {
                    create: {
                        grossRevenue: result.fatBrutoMes,
                        netRevenue: result.fatLiqMes,
                        totalFixedCost: result.custoFixoMes,
                        totalVariableCost: result.totalVarMes,
                        totalCost: result.custoTotalMes,
                        taxes: result.impostos,
                        contributionMarginAbs: result.mcAbs,
                        contributionMarginPct: result.mcRel,
                        breakEven: result.breakEven,
                        operationalResult: result.resOp,
                        irpjCsll: result.impLucro,
                        netProfit: result.lucroLiq,
                        netProfitPct: result.lucroLiqPct,
                        grossRevenuePerTrip: result.fatBrutoViagem,
                        netRevenuePerTrip: result.fatLiqViagem,
                        revenuePerKm: result.rsKm,
                        fixedCostPerKm: result.custoFixoKm,
                        totalCostPerKm: result.custoTotalKm,
                        kmPerMonth: result.kmMes,
                        totalVolume: result.volumeTotal,
                    },
                },
            },
            include: { driverCost: true, capex: true, variableCost: true, result: true },
        });
    }
    async calculateAdvancedPreview(dto) {
        return (0, advanced_calculator_1.calcAdvanced)({
            distanceOutward: dto.distanceOutward,
            distanceReturn: dto.distanceReturn,
            tripsPerMonth: dto.tripsPerMonth,
            capacity: dto.capacity,
            pisCofins: dto.pisCofins,
            icms: dto.icms,
            markup: dto.markup,
            driver: dto.driver,
            capex: dto.capex,
            variable: dto.variable,
        });
    }
    async remove(id, userId) {
        await this.findOne(id, userId);
        return this.prisma.freight.delete({ where: { id } });
    }
};
exports.FreightsService = FreightsService;
exports.FreightsService = FreightsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FreightsService);
//# sourceMappingURL=freights.service.js.map