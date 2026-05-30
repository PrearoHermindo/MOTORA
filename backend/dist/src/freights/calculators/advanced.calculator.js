"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calcAdvanced = calcAdvanced;
function calcCapexOne(valor, pis, icms, deprec, selic) {
    const exImp = valor - pis - icms;
    const deprecAno = exImp * (deprec / 100);
    const remAno = exImp * (selic / 100);
    return { exImp, deprecAno, remAno, mensal: (deprecAno + remAno) / 12 };
}
function calcDriver(d) {
    if (!d.calculateDriver) {
        return {
            salBruto: 0, diariaTotal: 0, decimo: 0, ferias: 0,
            tercoFerias: 0, sub1: 0, previdencia: 0, fgts: 0, multa: 0, total: 0,
        };
    }
    const salBruto = d.salary + d.hazardPay;
    const diariaTotal = d.dailyAllowance * 26;
    const decimo = salBruto / 12;
    const ferias = salBruto / 12;
    const tercoFerias = ferias / 3;
    const sub1 = salBruto + diariaTotal + d.healthInsurance + d.foodAllowance + d.lifeInsurance + decimo + ferias + tercoFerias;
    const previdencia = sub1 * 0.2168;
    const fgts = (salBruto + diariaTotal) * 0.08;
    const multa = fgts * 0.4;
    const total = sub1 + previdencia + fgts + multa + d.bonus + d.productivityBonus;
    return { salBruto, diariaTotal, decimo, ferias, tercoFerias, sub1, previdencia, fgts, multa, total };
}
function calcAdvanced(i) {
    const totalKm = i.distanceOutward + i.distanceReturn;
    const kmMes = totalKm * i.tripsPerMonth;
    const volumeTotal = i.capacity * i.tripsPerMonth;
    const motorista = calcDriver(i.driver);
    const cavalo = calcCapexOne(i.capex.truckValue, i.capex.truckPis, i.capex.truckIcms, i.capex.truckDepreciation, i.capex.truckSelic);
    const semi = calcCapexOne(i.capex.trailerValue, i.capex.trailerPis, i.capex.trailerIcms, i.capex.trailerDepreciation, i.capex.trailerSelic);
    const capexMes = cavalo.mensal + semi.mensal;
    const outrosFixos = i.capex.adminCost + i.capex.ipvaInsurance + i.capex.licensing;
    const custoFixoMes = motorista.total + capexMes + outrosFixos;
    const custoFixoKm = kmMes > 0 ? custoFixoMes / kmMes : 0;
    const dieselKm = i.variable.averageConsumption > 0 ? i.variable.dieselPrice / i.variable.averageConsumption : 0;
    const pneusKm = i.variable.costPerTireKm * i.variable.tiresQuantity;
    const totalVarKm = dieselKm + pneusKm + i.variable.maintenancePerKm;
    const dieselMes = dieselKm * kmMes;
    const pneusMes = pneusKm * kmMes;
    const manutMes = i.variable.maintenancePerKm * kmMes;
    const totalVarMes = totalVarKm * kmMes +
        i.variable.lubricants +
        i.variable.cargoInsurance +
        i.variable.riskManagement +
        i.variable.washing +
        i.variable.packaging;
    const pedagioMes = i.capex.tollPerTrip * i.tripsPerMonth;
    const custoTotalMes = custoFixoMes + totalVarMes + pedagioMes;
    const custoTotalKm = kmMes > 0 ? custoTotalMes / kmMes : 0;
    const markupDec = i.markup / 100;
    const fatLiqMes = markupDec < 1 ? custoTotalMes / (1 - markupDec) : 0;
    const impPct = (i.pisCofins + i.icms) / 100;
    const impostos = impPct < 1 ? fatLiqMes / (1 - impPct) - fatLiqMes : 0;
    const fatBrutoMes = fatLiqMes + impostos;
    const fatBrutoViagem = i.tripsPerMonth > 0 ? fatBrutoMes / i.tripsPerMonth : 0;
    const fatLiqViagem = i.tripsPerMonth > 0 ? fatLiqMes / i.tripsPerMonth : 0;
    const rsTon = volumeTotal > 0 ? fatBrutoMes / volumeTotal : 0;
    const rsKm = kmMes > 0 ? fatBrutoMes / kmMes : 0;
    const mcAbs = fatBrutoMes - totalVarMes - impostos;
    const mcRel = fatBrutoMes > 0 ? mcAbs / fatBrutoMes : 0;
    const breakEven = mcRel > 0 ? custoFixoMes / mcRel : 0;
    const resOp = fatBrutoMes - impostos - custoTotalMes;
    const aliqIrpj = resOp < 20000 ? 0.15 : 0.25;
    const aliqCsll = 0.09;
    const impLucro = Math.max(0, resOp) * (aliqIrpj + aliqCsll);
    const lucroLiq = resOp - impLucro;
    return {
        totalKm, kmMes, volumeTotal,
        motorista,
        cavalo, semi, capexMes,
        outrosFixos, custoFixoMes, custoFixoKm,
        dieselKm, pneusKm, totalVarKm,
        dieselMes, pneusMes, manutMes,
        totalVarMes, pedagioMes,
        custoTotalMes, custoTotalKm,
        fatLiqMes, impostos, fatBrutoMes,
        fatBrutoViagem, fatLiqViagem, rsTon, rsKm,
        mcAbs, mcRel, breakEven,
        resOp,
        resOpPct: fatBrutoMes > 0 ? resOp / fatBrutoMes : 0,
        aliqIrpj, aliqCsll, impLucro,
        lucroLiq,
        lucroLiqPct: fatBrutoMes > 0 ? lucroLiq / fatBrutoMes : 0,
    };
}
//# sourceMappingURL=advanced.calculator.js.map