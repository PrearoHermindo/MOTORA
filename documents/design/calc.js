/* ============================================
   MOTORA — Calculation engine
   Implements all formulas from ARQ.txt
   ============================================ */

window.MOTORA = window.MOTORA || {};

// ---- Formatters (pt-BR R$) ----
MOTORA.fmt = (n, dec = 2) => {
  if (!isFinite(n) || isNaN(n)) return '—';
  const s = Math.abs(n).toFixed(dec);
  const [int, frac] = s.split('.');
  const intF = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sign = n < 0 ? '-' : '';
  return sign + 'R$ ' + (frac ? intF + ',' + frac : intF);
};
MOTORA.fmtKm = (n, dec = 2) => {
  if (!isFinite(n) || isNaN(n)) return '—';
  const s = n.toFixed(dec).replace('.', ',');
  return 'R$ ' + s.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '/km';
};
MOTORA.fmtN = (n, dec = 0) => {
  if (!isFinite(n) || isNaN(n)) return '—';
  const s = n.toFixed(dec);
  const [int, frac] = s.split('.');
  const intF = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return frac ? intF + ',' + frac : intF;
};
MOTORA.pct = (n, dec = 2) => {
  if (!isFinite(n) || isNaN(n)) return '—';
  return (n * 100).toFixed(dec).replace('.', ',') + '%';
};
MOTORA.pctRaw = (n, dec = 1) => {
  if (!isFinite(n) || isNaN(n)) return '—';
  return n.toFixed(dec).replace('.', ',') + '%';
};

// ---- Default inputs (representative numbers from screenshots) ----
MOTORA.defaultInput = () => ({
  // parâmetros
  descricao: 'Operação Cuiabá → Santos',
  regime: 'lucro-real',
  kmIda: 960,
  kmRetorno: 960,
  viagensMes: 4.8,
  capacidade: 48,
  pisCofins: 9.25,
  icms: 0,
  markup: 12.5,

  // motorista
  calcMotorista: true,
  salario: 2270.52,
  periculosidade: 2,
  diaria: 110,
  convenio: 467.05,
  alimentacao: 365,
  seguroVida: 18.62,
  premiacao: 500,
  bonificacao: 2000,

  // capex - cavalo
  cvValor: 820000,
  cvPis: 75850,
  cvIcms: 98400,
  cvDeprec: 15,
  cvSelic: 14.75,

  // capex - semi
  ctValor: 350000,
  ctPis: 32375,
  ctIcms: 42000,
  ctDeprec: 15,
  ctSelic: 14.75,

  // outros fixos
  custoAdmin: 4500,
  ipvaSeguro: 1019.50,
  licenciamento: 25,
  pedagio: 0,

  // variáveis
  dieselLitro: 7.17,
  consumo: 1.9,
  manutKm: 0.80,
  qtdPneus: 36,
  pneuKm: 0.015,
  lubrificantes: 0,
  seguroCarga: 250,
  taxasRisco: 120,
  lavagem: 0,
  embalagens: 0,
});

// ---- Main calculation ----
MOTORA.calc = (i) => {
  // A. Parâmetros base
  const totalKm = (i.kmIda || 0) + (i.kmRetorno || 0);
  const kmMes = totalKm * (i.viagensMes || 0);
  const volumeTotal = (i.capacidade || 0) * (i.viagensMes || 0);

  // B. Motorista
  let motorista = {
    salBruto: 0, diariaTotal: 0, decimo: 0, ferias: 0, tercoFerias: 0,
    sub1: 0, previdencia: 0, fgts: 0, multa: 0, total: 0
  };
  if (i.calcMotorista) {
    const salBruto = (i.salario || 0) + (i.periculosidade || 0);
    const diariaTotal = (i.diaria || 0) * 26;
    const decimo = salBruto / 12;
    const ferias = salBruto / 12;
    const tercoFerias = ferias / 3;
    const sub1 = salBruto + diariaTotal + (i.convenio||0) + (i.alimentacao||0) + (i.seguroVida||0) + decimo + ferias + tercoFerias;
    const previdencia = sub1 * 0.2168;
    const fgts = (salBruto + diariaTotal) * 0.08;
    const multa = fgts * 0.4;
    const total = sub1 + previdencia + fgts + multa + (i.premiacao||0) + (i.bonificacao||0);
    motorista = { salBruto, diariaTotal, decimo, ferias, tercoFerias, sub1, previdencia, fgts, multa, total };
  }

  // C. CAPEX
  const capexOne = (valor, pis, icms, deprec, selic) => {
    const exImp = (valor||0) - (pis||0) - (icms||0);
    const deprecAno = exImp * ((deprec||0)/100);
    const remAno = exImp * ((selic||0)/100);
    return { exImp, deprecAno, remAno, mensal: (deprecAno + remAno) / 12 };
  };
  const cavalo = capexOne(i.cvValor, i.cvPis, i.cvIcms, i.cvDeprec, i.cvSelic);
  const semi = capexOne(i.ctValor, i.ctPis, i.ctIcms, i.ctDeprec, i.ctSelic);
  const capexMes = cavalo.mensal + semi.mensal;

  // D. Custo fixo total
  const outrosFixos = (i.custoAdmin||0) + (i.ipvaSeguro||0) + (i.licenciamento||0);
  const custoFixoMes = motorista.total + capexMes + outrosFixos;
  const custoFixoKm = kmMes > 0 ? custoFixoMes / kmMes : 0;

  // E. Variáveis
  const dieselKm = (i.consumo||0) > 0 ? (i.dieselLitro||0) / i.consumo : 0;
  const pneusKm = (i.pneuKm||0) * (i.qtdPneus||0);
  const totalVarKm = dieselKm + pneusKm + (i.manutKm||0);
  const dieselOperacao = dieselKm * totalKm;
  const dieselMes = dieselKm * kmMes;
  const pneusMes = pneusKm * kmMes;
  const manutMes = (i.manutKm||0) * kmMes;
  const totalVarMes = (totalVarKm * kmMes)
    + (i.lubrificantes||0) + (i.seguroCarga||0) + (i.taxasRisco||0)
    + (i.lavagem||0) + (i.embalagens||0);

  // F. Precificação final
  const pedagioMes = (i.pedagio||0) * (i.viagensMes||0);
  const custoTotalMes = custoFixoMes + totalVarMes + pedagioMes;
  const custoTotalKm = kmMes > 0 ? custoTotalMes / kmMes : 0;
  const markupDec = (i.markup||0) / 100;
  const fatLiqMes = markupDec < 1 ? custoTotalMes / (1 - markupDec) : 0;
  const impPct = ((i.pisCofins||0) + (i.icms||0)) / 100;
  const impostos = impPct < 1 ? (fatLiqMes / (1 - impPct)) - fatLiqMes : 0;
  const fatBrutoMes = fatLiqMes + impostos;
  const fatBrutoViagem = (i.viagensMes||0) > 0 ? fatBrutoMes / i.viagensMes : 0;
  const fatLiqViagem = (i.viagensMes||0) > 0 ? fatLiqMes / i.viagensMes : 0;
  const rsTon = volumeTotal > 0 ? fatBrutoMes / volumeTotal : 0;
  const rsKm = kmMes > 0 ? fatBrutoMes / kmMes : 0;

  // G. Margem
  const mcAbs = fatBrutoMes - totalVarMes - impostos;
  const mcRel = fatBrutoMes > 0 ? mcAbs / fatBrutoMes : 0;
  const breakEven = mcRel > 0 ? custoFixoMes / mcRel : 0;

  // H. Resultado operacional / lucro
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
    dieselOperacao, dieselMes, pneusMes, manutMes,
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
    _markup: i.markup, _descricao: i.descricao,
  };
};

// ---- Mock scenarios for histórico / comparison ----
MOTORA.scenarios = () => {
  const base = MOTORA.defaultInput();
  return [
    {
      id: 's1', name: 'Cuiabá → Santos · Soja a granel',
      type: 'Avançada', date: '2026-05-12', client: 'AgroTrans LTDA',
      input: { ...base, descricao: 'Cuiabá → Santos · Soja a granel' }
    },
    {
      id: 's2', name: 'Goiânia → Pecém · Cont. seco', type: 'Avançada',
      date: '2026-05-10', client: 'Norte Log Express',
      input: { ...base, descricao: 'Goiânia → Pecém · Cont. seco', kmIda: 2280, kmRetorno: 2280, viagensMes: 2.6, markup: 14, dieselLitro: 7.35 }
    },
    {
      id: 's3', name: 'Pelotas → Itajaí · Frigorificado', type: 'Avançada',
      date: '2026-05-08', client: 'Cargo Frio S/A',
      input: { ...base, descricao: 'Pelotas → Itajaí · Frigorificado', kmIda: 720, kmRetorno: 720, viagensMes: 6.4, markup: 18, capacidade: 28 }
    },
    {
      id: 's4', name: 'São Paulo → Belo Horizonte', type: 'Simples',
      date: '2026-05-05', client: 'Trans Minas',
      input: { ...base, descricao: 'SP → BH · Carga geral', kmIda: 580, kmRetorno: 580, viagensMes: 8, markup: 9 }
    },
    {
      id: 's5', name: 'Manaus → Boa Vista · Eletro', type: 'Avançada',
      date: '2026-05-02', client: 'Amazon Cargo',
      input: { ...base, descricao: 'Manaus → Boa Vista · Eletro', kmIda: 760, kmRetorno: 760, viagensMes: 3.2, markup: 22, dieselLitro: 8.10 }
    },
    {
      id: 's6', name: 'Recife → Salvador · Cimento', type: 'Avançada',
      date: '2026-04-28', client: 'CimentoBr', input: { ...base, descricao: 'Recife → Salvador · Cimento', kmIda: 840, kmRetorno: 840, viagensMes: 5.2, markup: 7 }
    },
    {
      id: 's7', name: 'Curitiba → Porto Alegre', type: 'Simples',
      date: '2026-04-24', client: 'Sul Logística',
      input: { ...base, descricao: 'Curitiba → POA · Mistos', kmIda: 720, kmRetorno: 720, viagensMes: 7.0, markup: 11 }
    },
    {
      id: 's8', name: 'Rio de Janeiro → Vitória', type: 'Avançada',
      date: '2026-04-20', client: 'Atlântico Trans',
      input: { ...base, descricao: 'RJ → Vitória · Granel', kmIda: 520, kmRetorno: 520, viagensMes: 9.0, markup: 13 }
    },
  ];
};

// ---- Mock fleet ----
MOTORA.fleet = () => ([
  { id: 'v1', placa: 'BRA-2E19', modelo: 'Scania R 450 6x2', ano: 2022, tipo: 'Cavalo Mecânico', valor: 820000, km: 184320, status: 'Ativo' },
  { id: 'v2', placa: 'RGS-8K42', modelo: 'Randon SR Graneleiro', ano: 2021, tipo: 'Semirreboque', valor: 350000, km: 184320, status: 'Ativo' },
  { id: 'v3', placa: 'BRA-3F77', modelo: 'Volvo FH 540 6x4', ano: 2023, tipo: 'Cavalo Mecânico', valor: 940000, km: 87600, status: 'Ativo' },
  { id: 'v4', placa: 'PRA-1B29', modelo: 'Librelato Frigorífico', ano: 2024, tipo: 'Semirreboque', valor: 480000, km: 32100, status: 'Ativo' },
  { id: 'v5', placa: 'SCB-9K11', modelo: 'Mercedes Actros 2651', ano: 2020, tipo: 'Cavalo Mecânico', valor: 720000, km: 312400, status: 'Manutenção' },
  { id: 'v6', placa: 'BRA-7G55', modelo: 'Guerra SR Graneleiro', ano: 2020, tipo: 'Semirreboque', valor: 310000, km: 312400, status: 'Manutenção' },
]);
