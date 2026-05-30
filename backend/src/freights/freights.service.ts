import { Injectable, NotFoundException } from '@nestjs/common';
import { FreightType, TaxRegime } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFreightSimpleDto } from './dto/create-freight-simple.dto';
import { CreateFreightAdvancedDto } from './dto/create-freight-advanced.dto';
import { calcSimple } from './calculators/simple.calculator';
import { calcAdvanced } from './calculators/advanced.calculator';

const TAX_REGIME_MAP: Record<string, TaxRegime> = {
  'lucro-real': TaxRegime.LUCRO_REAL,
  'lucro-presumido': TaxRegime.LUCRO_PRESUMIDO,
  'simples': TaxRegime.SIMPLES_NACIONAL,
  'mei': TaxRegime.MEI,
  'LUCRO_REAL': TaxRegime.LUCRO_REAL,
  'LUCRO_PRESUMIDO': TaxRegime.LUCRO_PRESUMIDO,
  'SIMPLES_NACIONAL': TaxRegime.SIMPLES_NACIONAL,
  'MEI': TaxRegime.MEI,
};

@Injectable()
export class FreightsService {
  constructor(private prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.freight.findMany({
      where: { userId },
      include: { result: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const freight = await this.prisma.freight.findFirst({
      where: { id, userId },
      include: { driverCost: true, capex: true, variableCost: true, result: true, vehicle: true },
    });
    if (!freight) throw new NotFoundException('Frete não encontrado');
    return freight;
  }

  async createSimple(userId: string, dto: CreateFreightSimpleDto) {
    const result = calcSimple({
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
        type: FreightType.SIMPLES,
        taxRegime: TAX_REGIME_MAP[dto.taxRegime] ?? TaxRegime.LUCRO_REAL,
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

  async createAdvanced(userId: string, dto: CreateFreightAdvancedDto) {
    const result = calcAdvanced({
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
        type: FreightType.AVANCADO,
        taxRegime: TAX_REGIME_MAP[dto.taxRegime] ?? TaxRegime.LUCRO_REAL,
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

  async calculateAdvancedPreview(dto: CreateFreightAdvancedDto) {
    return calcAdvanced({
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

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.prisma.freight.delete({ where: { id } });
  }
}
