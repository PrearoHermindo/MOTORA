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

export function calcSimple(i: SimpleInput): SimpleResult {
  const dieselCostPerKm = i.averageConsumption > 0 ? i.dieselPrice / i.averageConsumption : 0;
  const dieselCostTotal = dieselCostPerKm * i.kmTotal;
  const totalCost = i.fixedCostMonth + dieselCostTotal + i.toll;
  const markupDec = i.markup / 100;
  const netRevenue = markupDec < 1 ? totalCost / (1 - markupDec) : 0;
  const netProfit = netRevenue - totalCost;
  const netProfitPct = netRevenue > 0 ? netProfit / netRevenue : 0;
  const revenuePerKm = i.kmTotal > 0 ? netRevenue / i.kmTotal : 0;

  return {
    kmTotal: i.kmTotal,
    dieselCostPerKm,
    dieselCostTotal,
    totalCost,
    netRevenue,
    netProfit,
    netProfitPct,
    revenuePerKm,
  };
}
