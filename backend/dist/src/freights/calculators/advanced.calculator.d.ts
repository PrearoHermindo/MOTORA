export interface DriverInput {
    calculateDriver: boolean;
    salary: number;
    hazardPay: number;
    dailyAllowance: number;
    healthInsurance: number;
    foodAllowance: number;
    lifeInsurance: number;
    bonus: number;
    productivityBonus: number;
}
export interface CapexInput {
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
}
export interface VariableInput {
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
}
export interface AdvancedInput {
    distanceOutward: number;
    distanceReturn: number;
    tripsPerMonth: number;
    capacity: number;
    pisCofins: number;
    icms: number;
    markup: number;
    driver: DriverInput;
    capex: CapexInput;
    variable: VariableInput;
}
export interface CapexDetailResult {
    exImp: number;
    deprecAno: number;
    remAno: number;
    mensal: number;
}
export interface DriverResult {
    salBruto: number;
    diariaTotal: number;
    decimo: number;
    ferias: number;
    tercoFerias: number;
    sub1: number;
    previdencia: number;
    fgts: number;
    multa: number;
    total: number;
}
export interface AdvancedResult {
    totalKm: number;
    kmMes: number;
    volumeTotal: number;
    motorista: DriverResult;
    cavalo: CapexDetailResult;
    semi: CapexDetailResult;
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
export declare function calcAdvanced(i: AdvancedInput): AdvancedResult;
