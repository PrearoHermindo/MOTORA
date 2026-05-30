export type FreightType = 'SIMPLES' | 'AVANCADO';
export type TaxRegime = 'LUCRO_REAL' | 'LUCRO_PRESUMIDO' | 'SIMPLES_NACIONAL' | 'MEI';

export interface FreightResult {
  id: string;
  grossRevenue: number;
  netRevenue: number;
  totalFixedCost: number;
  totalVariableCost: number;
  totalCost: number;
  taxes: number;
  contributionMarginAbs: number;
  contributionMarginPct: number;
  breakEven: number;
  operationalResult: number;
  irpjCsll: number;
  netProfit: number;
  netProfitPct: number;
  grossRevenuePerTrip: number;
  netRevenuePerTrip: number;
  revenuePerKm: number;
  fixedCostPerKm: number;
  totalCostPerKm: number;
  kmPerMonth: number;
  totalVolume: number;
}

export interface Freight {
  id: string;
  description: string;
  type: FreightType;
  taxRegime: TaxRegime;
  markup: number;
  distanceOutward: number;
  distanceReturn: number;
  tripsPerMonth: number;
  capacity: number;
  createdAt: string;
  result?: FreightResult;
}

export interface AdvancedInput {
  description: string;
  taxRegime: string;
  vehicleId?: string;
  distanceOutward: number;
  distanceReturn: number;
  tripsPerMonth: number;
  capacity: number;
  pisCofins: number;
  icms: number;
  markup: number;
  driver: {
    calculateDriver: boolean;
    salary: number;
    hazardPay: number;
    dailyAllowance: number;
    healthInsurance: number;
    foodAllowance: number;
    lifeInsurance: number;
    bonus: number;
    productivityBonus: number;
  };
  capex: {
    truckValue: number;
    truckPis: number;
    truckIcms: number;
    truckDepreciation: number;
    truckSelic: number;
    trailerValue: number;
    trailerPis: number;
    trailerIcms: number;
    trailerDepreciation: number;
    trailerSelic: number;
    adminCost: number;
    ipvaInsurance: number;
    licensing: number;
    tollPerTrip: number;
  };
  variable: {
    dieselPrice: number;
    averageConsumption: number;
    maintenancePerKm: number;
    tiresQuantity: number;
    costPerTireKm: number;
    lubricants: number;
    cargoInsurance: number;
    riskManagement: number;
    washing: number;
    packaging: number;
  };
}

export interface AdvancedResult {
  totalKm: number;
  kmMes: number;
  volumeTotal: number;
  motorista: {
    salBruto: number; diariaTotal: number; decimo: number;
    ferias: number; tercoFerias: number; sub1: number;
    previdencia: number; fgts: number; multa: number; total: number;
  };
  cavalo: { exImp: number; deprecAno: number; remAno: number; mensal: number };
  semi: { exImp: number; deprecAno: number; remAno: number; mensal: number };
  capexMes: number;
  outrosFixos: number;
  custoFixoMes: number;
  custoFixoKm: number;
  dieselKm: number;
  pneusKm: number;
  totalVarKm: number;
  dieselMes: number;
  pneusMes: number;
  manutMes: number;
  totalVarMes: number;
  pedagioMes: number;
  custoTotalMes: number;
  custoTotalKm: number;
  fatLiqMes: number;
  impostos: number;
  fatBrutoMes: number;
  fatBrutoViagem: number;
  fatLiqViagem: number;
  rsTon: number;
  rsKm: number;
  mcAbs: number;
  mcRel: number;
  breakEven: number;
  resOp: number;
  resOpPct: number;
  aliqIrpj: number;
  aliqCsll: number;
  impLucro: number;
  lucroLiq: number;
  lucroLiqPct: number;
}
