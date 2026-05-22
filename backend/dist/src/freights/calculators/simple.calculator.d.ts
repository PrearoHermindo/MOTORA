export interface SimpleInput {
    kmTotal: number;
    capacity: number;
    dieselPrice: number;
    averageConsumption: number;
    toll: number;
    fixedCostMonth: number;
    markup: number;
}
export interface SimpleResult {
    kmTotal: number;
    dieselCostPerKm: number;
    dieselCostTotal: number;
    totalCost: number;
    netRevenue: number;
    netProfit: number;
    netProfitPct: number;
    revenuePerKm: number;
}
export declare function calcSimple(i: SimpleInput): SimpleResult;
