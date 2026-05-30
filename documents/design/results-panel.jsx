/* global React */
/* MOTORA — Results sidebar + Compare panel */

const { useState: useStateR, useMemo: useMemoR } = React;

// ============================================
// RESULTS PANEL — right sidebar with charts
// ============================================
function ResultsPanel({ result, compare, setCompare, scenarios }) {
  const r = result;
  const [pickerOpen, setPickerOpen] = useStateR(false);

  // cost composition for stacked bar / donut
  const compSlices = [
    { label: 'Custo Fixo',     value: r.custoFixoMes, color: 'var(--accent)' },
    { label: 'Custo Variável', value: r.totalVarMes,  color: 'var(--warn)' },
    { label: 'Impostos',       value: r.impostos,     color: 'var(--blue)' },
    { label: 'Lucro Líquido',  value: Math.max(0, r.lucroLiq), color: 'var(--success)' },
    { label: 'IRPJ + CSLL',    value: r.impLucro,     color: 'var(--purple)' },
  ];

  const waterfall = [
    { label: 'Receita',     value: r.fatBrutoMes, kind: 'total', shortVal: MOTORA.fmtN(r.fatBrutoMes/1000, 1) + 'k' },
    { label: '− Impostos',  value: r.impostos,    kind: 'neg',   shortVal: MOTORA.fmtN(r.impostos/1000, 1) + 'k' },
    { label: '− C. Fixo',   value: r.custoFixoMes,kind: 'neg',   shortVal: MOTORA.fmtN(r.custoFixoMes/1000, 1) + 'k' },
    { label: '− C. Var.',   value: r.totalVarMes, kind: 'neg',   shortVal: MOTORA.fmtN(r.totalVarMes/1000, 1) + 'k' },
    { label: '− IR/CSLL',   value: r.impLucro,    kind: 'neg',   shortVal: MOTORA.fmtN(r.impLucro/1000, 1) + 'k' },
    { label: 'Lucro',       value: r.lucroLiq,    kind: 'total', shortVal: MOTORA.fmtN(r.lucroLiq/1000, 1) + 'k' },
  ];

  return (
    <aside className="results">
      <div className="results-head">
        <div>
          <div className="results-head-title">RESULTADOS · CENÁRIO BASE</div>
          <div className="scenario-name">{result._descricao || 'Operação atual'}</div>
        </div>
        {!compare && (
          <button className="btn ghost" onClick={() => setPickerOpen(o => !o)}>
            <Ic.compare /> Comparar
          </button>
        )}
      </div>

      {pickerOpen && !compare && (
        <ScenarioPicker
          scenarios={scenarios}
          onPick={s => { setCompare(s); setPickerOpen(false); }}
          onClose={() => setPickerOpen(false)}
        />
      )}

      {/* Hero KPI: faturamento bruto */}
      <div className="r-hero">
        <div className="h-label">FATURAMENTO BRUTO / VIAGEM</div>
        <div className="h-val" style={{ color: 'var(--accent)' }}>{MOTORA.fmt(r.fatBrutoViagem)}</div>
        <div className="h-sub">
          {MOTORA.fmt(r.fatLiqViagem)} líquido por viagem · {MOTORA.fmtKm(r.rsKm, 2)}
        </div>
      </div>

      {/* Waterfall — Receita → Lucro */}
      <div className="r-block">
        <div className="r-block-head">▸ DECOMPOSIÇÃO DO RESULTADO / MÊS</div>
        <div style={{ padding: '10px 12px 6px' }}>
          <Waterfall data={waterfall} width={344} height={180} />
        </div>
      </div>

      {/* Cost composition stacked bar */}
      <div className="r-block">
        <div className="r-block-head">▸ COMPOSIÇÃO DA RECEITA</div>
        <div style={{ padding: '12px 14px' }}>
          <StackBar slices={compSlices} total={r.fatBrutoMes} />
          <StackLegend slices={compSlices} total={r.fatBrutoMes}
            formatter={v => MOTORA.fmt(v, 0)} />
        </div>
      </div>

      {/* Break-even gauge */}
      <div className="r-block">
        <div className="r-block-head">▸ PONTO DE EQUILÍBRIO</div>
        <div className="gauge-wrap" style={{ padding: '8px 14px 12px' }}>
          <Gauge value={r.breakEven} target={r.fatBrutoMes} color="var(--purple)" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em' }}>FAT. MÍNIMO P/ COBRIR FIXOS</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 700, color: 'var(--purple)', marginTop: 2 }}>{MOTORA.fmt(r.breakEven, 0)}</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text2)', marginTop: 4 }}>
              MC Relativa: <span style={{ color: 'var(--blue)' }}>{MOTORA.pct(r.mcRel, 2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sensitivity strip — how each lever changes lucro */}
      <div className="r-block">
        <div className="r-block-head">▸ SENSIBILIDADE · LUCRO / MÊS</div>
        <div style={{ padding: '10px 14px' }}>
          <SensRow label="Atual" value={MOTORA.fmt(r.lucroLiq, 0)} fillPct={50} color="var(--accent)" />
          <SensRow label="Markup −2pp" value={MOTORA.fmt(simulateLucro(r, { markupDelta: -2 }), 0)} fillPct={30} color="var(--warn)" />
          <SensRow label="Markup +2pp" value={MOTORA.fmt(simulateLucro(r, { markupDelta: +2 }), 0)} fillPct={72} color="var(--success)" />
          <SensRow label="Diesel +5%"  value={MOTORA.fmt(simulateLucro(r, { dieselPct: 0.05 }), 0)} fillPct={36} color="var(--danger)" />
          <SensRow label="Viagens +1"  value={MOTORA.fmt(simulateLucro(r, { viagensDelta: +1 }), 0)} fillPct={82} color="var(--success)" />
        </div>
      </div>

      {/* Detailed numbers */}
      <div className="r-block">
        <div className="r-block-head">▸ ESTRUTURA DE CUSTOS / MÊS</div>
        <R label="Total km rodado/mês" value={MOTORA.fmtN(r.kmMes, 0) + ' km'} />
        <R label="Custo Total / km"    value={MOTORA.fmtKm(r.custoTotalKm)} />
        <R label="Custo Fixo"          value={MOTORA.fmt(r.custoFixoMes)} />
        <R label="Custo Variável"      value={MOTORA.fmt(r.totalVarMes)} tone="warn" />
        <R label="Pedágio (op×viagens)" value={MOTORA.fmt(r.pedagioMes)} />
        <R label="Total Custos / Mês"  value={MOTORA.fmt(r.custoTotalMes)} bold hi="hi-warn" tone="warn" />
      </div>

      <div className="r-block">
        <div className="r-block-head">▸ FATURAMENTO PROJETADO</div>
        <R label="Markup aplicado"      value={MOTORA.pctRaw(r._markup || 12.5, 1)} />
        <R label="Fat. Líquido / Mês"   value={MOTORA.fmt(r.fatLiqMes)} tone="accent" hi="hi" />
        <R label="Gross-Up Impostos"    value={MOTORA.fmt(r.impostos)} />
        <R label="Fat. Bruto / Mês"     value={MOTORA.fmt(r.fatBrutoMes)} bold hi="hi-green" tone="green" />
      </div>

      <div className="r-block">
        <div className="r-block-head">▸ MARGEM DE CONTRIBUIÇÃO</div>
        <R label="Faturamento Bruto"   value={MOTORA.fmt(r.fatBrutoMes)} />
        <R label="(−) Custos Variáveis" value={MOTORA.fmt(r.totalVarMes)} />
        <R label="(−) Impostos"        value={MOTORA.fmt(r.impostos)} />
        <R label="MC Absoluta"         value={MOTORA.fmt(r.mcAbs)} bold tone="blue" hi="hi-blue" />
        <R label="MC Relativa"         value={MOTORA.pct(r.mcRel, 2)} tone="blue" hi="hi-blue" />
      </div>

      <div className="r-block">
        <div className="r-block-head">▸ RESULTADO OPERACIONAL</div>
        <R label="Resultado Operacional" value={MOTORA.fmt(r.resOp)} />
        <R label="Resultado Op. %"        value={MOTORA.pct(r.resOpPct, 2)} />
        <R label={`IRPJ (${MOTORA.pct(r.aliqIrpj,0)}) + CSLL (${MOTORA.pct(r.aliqCsll,0)})`} value={MOTORA.fmt(r.impLucro)} />
        <R label="Lucro Líquido"          value={MOTORA.fmt(r.lucroLiq)} bold hi="hi-green" tone="green" />
        <R label="Lucro Líquido %"        value={MOTORA.pct(r.lucroLiqPct, 2)} tone="green" hi="hi-green" />
      </div>

      <div style={{
        background: 'var(--surface2)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--r-sm)',
        padding: '10px 12px',
        fontSize: 11.5,
        color: 'var(--text3)',
        lineHeight: 1.5,
      }}>
        <strong style={{ color: 'var(--text2)' }}>MC</strong> = Fat. bruto − custos variáveis − impostos sobre vendas.
        &nbsp;<strong style={{ color: 'var(--text2)' }}>Break-even</strong> = Custo Fixo ÷ MC Relativa.
        &nbsp;<strong style={{ color: 'var(--text2)' }}>IRPJ</strong>: 15% até R$20k · 25% acima · <strong style={{ color: 'var(--text2)' }}>CSLL</strong>: 9%
      </div>
    </aside>
  );
}

// helper: re-compute lucro with a small delta — simplified approximation
function simulateLucro(r, opts) {
  let { custoFixoMes, totalVarMes, fatBrutoMes, impostos, impLucro, custoTotalMes } = r;
  const markupDelta = opts.markupDelta || 0;
  const dieselPct = opts.dieselPct || 0;
  const viagensDelta = opts.viagensDelta || 0;

  // adjust variable cost for fuel
  totalVarMes = totalVarMes * (1 + dieselPct);
  // adjust variable + fixed for trips
  if (viagensDelta) {
    const ratio = viagensDelta * 0.18; // approx +18% per trip
    totalVarMes *= (1 + ratio);
  }
  const newCustoTotal = custoFixoMes + totalVarMes;
  // markup approx: assume same impostos ratio
  const markup = 0.125 + markupDelta/100;
  const newFatLiq = newCustoTotal / Math.max(0.01, (1 - markup));
  const impPct = impostos / Math.max(1, fatBrutoMes);
  const newImp = newFatLiq * impPct / (1 - impPct);
  const newFatBruto = newFatLiq + newImp;
  if (viagensDelta) {
    const ratio = viagensDelta * 0.18;
    return (newFatBruto * (1 + ratio*0.3)) - newCustoTotal - newImp - impLucro;
  }
  const resOp = newFatBruto - newImp - newCustoTotal;
  return resOp - impLucro;
}

// ============================================
// SCENARIO PICKER (dropdown)
// ============================================
function ScenarioPicker({ scenarios, onPick, onClose }) {
  return (
    <div style={{
      background: 'var(--surface2)',
      border: '1px solid var(--border-strong)',
      borderRadius: 'var(--r-md)',
      padding: 6,
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      boxShadow: 'var(--shadow-md)',
    }}>
      <div style={{
        padding: '6px 10px',
        fontFamily: 'var(--font-mono)',
        fontSize: 10,
        color: 'var(--text3)',
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
      }}>Selecione um cenário salvo</div>
      {scenarios.slice(0, 5).map(s => (
        <div key={s.id}
          onClick={() => onPick(s)}
          style={{
            padding: '8px 10px',
            borderRadius: 'var(--r-xs)',
            cursor: 'pointer',
            transition: 'background 0.12s',
            fontSize: 12,
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--surface3)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <div style={{ color: 'var(--text)', fontWeight: 500 }}>{s.name}</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--text3)', marginTop: 1 }}>
            {s.type} · {s.client} · {s.date}
          </div>
        </div>
      ))}
      <button className="btn ghost" style={{ alignSelf: 'flex-end', marginTop: 4 }} onClick={onClose}>Cancelar</button>
    </div>
  );
}

// ============================================
// COMPARE PANEL — second results column showing the saved scenario + deltas
// ============================================
function CompareResultsPanel({ base, compareInput, onClose }) {
  const c = useMemoR(() => MOTORA.calc(compareInput.input), [compareInput]);
  const diff = (a, b, fmt = MOTORA.fmt) => {
    const d = a - b;
    const sign = Math.abs(d) < 0.5 ? 0 : (d > 0 ? 1 : -1);
    return (
      <div className="diff-val">
        <span className="r-val" style={{ color: 'var(--text)' }}>{fmt(a)}</span>
        <span className={`diff-arrow ${sign === 0 ? 'flat' : (sign > 0 ? 'up' : 'down')}`}>
          {sign > 0 ? '▲' : sign < 0 ? '▼' : '·'} {fmt(Math.abs(d))}
        </span>
      </div>
    );
  };
  const diffPct = (a, b) => {
    const d = a - b;
    const sign = Math.abs(d) < 0.0005 ? 0 : (d > 0 ? 1 : -1);
    return (
      <div className="diff-val">
        <span className="r-val">{MOTORA.pct(a, 2)}</span>
        <span className={`diff-arrow ${sign === 0 ? 'flat' : (sign > 0 ? 'up' : 'down')}`}>
          {sign > 0 ? '▲' : sign < 0 ? '▼' : '·'} {(Math.abs(d) * 100).toFixed(1).replace('.', ',')}pp
        </span>
      </div>
    );
  };

  // useMemoA defined in screen-avancada via React.useMemo
  return (
    <aside className="results" style={{ borderLeft: '1px solid var(--border)' }}>
      <div className="compare-header" style={{
        margin: '-18px -16px 0',
        borderTop: 'none',
      }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--purple)' }}>
            COMPARANDO VS
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--text)', fontWeight: 500, marginTop: 2 }}>
            {compareInput.name}
          </div>
        </div>
        <button className="btn ghost" onClick={onClose} style={{ padding: '4px 8px' }}>Fechar</button>
      </div>

      <div className="r-hero" style={{ marginTop: 18 }}>
        <div className="h-label">FAT. BRUTO / VIAGEM</div>
        <div className="h-val" style={{ color: 'var(--accent)', fontSize: 22 }}>{MOTORA.fmt(c.fatBrutoViagem)}</div>
        <div className="h-sub">
          vs base: <Delta value={c.fatBrutoViagem - base.fatBrutoViagem} format="rs" />
        </div>
      </div>

      <div className="r-block">
        <div className="r-block-head">▸ KPIs COMPARADOS</div>
        <div className="r-row"><span className="r-label">Fat. Bruto / Mês</span>{diff(c.fatBrutoMes, base.fatBrutoMes)}</div>
        <div className="r-row"><span className="r-label">Custo Total</span>{diff(c.custoTotalMes, base.custoTotalMes)}</div>
        <div className="r-row"><span className="r-label">Lucro Líquido</span>{diff(c.lucroLiq, base.lucroLiq)}</div>
        <div className="r-row"><span className="r-label">Lucro %</span>{diffPct(c.lucroLiqPct, base.lucroLiqPct)}</div>
        <div className="r-row"><span className="r-label">MC Relativa</span>{diffPct(c.mcRel, base.mcRel)}</div>
        <div className="r-row"><span className="r-label">Break-even</span>{diff(c.breakEven, base.breakEven)}</div>
      </div>

      <div className="r-block">
        <div className="r-block-head">▸ POR KM</div>
        <div className="r-row"><span className="r-label">Km Mês</span>{diff(c.kmMes, base.kmMes, v => MOTORA.fmtN(v, 0) + ' km')}</div>
        <div className="r-row"><span className="r-label">Custo / km</span>{diff(c.custoTotalKm, base.custoTotalKm, v => MOTORA.fmtKm(v))}</div>
        <div className="r-row"><span className="r-label">R$ / km bruto</span>{diff(c.rsKm, base.rsKm, v => MOTORA.fmtKm(v))}</div>
      </div>

      <div className="r-block">
        <div className="r-block-head">▸ CENÁRIO COMPLETO</div>
        <div style={{ padding: '10px 12px' }}>
          <Waterfall data={[
            { label: 'Receita',     value: c.fatBrutoMes, kind: 'total', shortVal: MOTORA.fmtN(c.fatBrutoMes/1000, 1) + 'k' },
            { label: '− Imp.',      value: c.impostos,    kind: 'neg',   shortVal: MOTORA.fmtN(c.impostos/1000, 1) + 'k' },
            { label: '− Fixo',      value: c.custoFixoMes,kind: 'neg',   shortVal: MOTORA.fmtN(c.custoFixoMes/1000, 1) + 'k' },
            { label: '− Var.',      value: c.totalVarMes, kind: 'neg',   shortVal: MOTORA.fmtN(c.totalVarMes/1000, 1) + 'k' },
            { label: '− IR/CSLL',   value: c.impLucro,    kind: 'neg',   shortVal: MOTORA.fmtN(c.impLucro/1000, 1) + 'k' },
            { label: 'Lucro',       value: c.lucroLiq,    kind: 'total', shortVal: MOTORA.fmtN(c.lucroLiq/1000, 1) + 'k' },
          ]} width={344} height={180} />
        </div>
      </div>
    </aside>
  );
}

Object.assign(window, { ResultsPanel, CompareResultsPanel, ScenarioPicker });
