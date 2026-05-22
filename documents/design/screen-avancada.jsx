/* global React */
/* MOTORA — Simulação Avançada screen + Results sidebar */

const { useState: useStateA, useMemo: useMemoA } = React;

// ============================================
// AVANÇADA — full form
// ============================================
function ScreenAvancada({ input, setInput, result, compare, setCompare, scenarios }) {
  const set = (k, v) => setInput({ ...input, [k]: v });
  const fld = (k, label, unit, step) => (
    <Field label={label} unit={unit} step={step || 1}
      value={input[k]} onChange={v => set(k, v)} />
  );

  return (
    <div className={`workspace ${compare ? 'with-compare' : ''}`}>
      <div className="workspace-main">
        <KpiStrip result={result} />

        <div className="workspace-content">
          {/* Descrição + regime */}
          <Card icon={<Ic.bolt />} title="Identificação da Operação"
            sub="campo obrigatório para salvar no histórico"
            action={
              <button className="btn primary" onClick={() => alert('Simulação salva no histórico')}>
                <Ic.save /> Salvar simulação
              </button>
            }>
            <div className="g-2">
              <div className="field">
                <div className="label-row"><label>Descrição da Operação</label></div>
                <div className="input-wrap">
                  <input type="text" value={input.descricao}
                    onChange={e => set('descricao', e.target.value)}
                    style={{ fontFamily: 'var(--font-sans)' }} />
                </div>
              </div>
              <div className="field">
                <div className="label-row"><label>Regime Tributário</label></div>
                <select className="select" value={input.regime} onChange={e => set('regime', e.target.value)}>
                  <option value="lucro-real">Lucro Real</option>
                  <option value="lucro-presumido">Lucro Presumido</option>
                  <option value="simples">Simples Nacional</option>
                  <option value="mei">MEI</option>
                </select>
              </div>
            </div>
          </Card>

          {/* Parâmetros */}
          <Card icon={<Ic.map />} title="Parâmetros da Operação" sub="rota · viagens · impostos">
            <div className="g-4">
              {fld('kmIda', 'Km Ida', 'km')}
              {fld('kmRetorno', 'Km Retorno', 'km')}
              {fld('viagensMes', 'Nº Viagens / Mês', 'viagens', 0.1)}
              {fld('capacidade', 'Capacidade', 'm³/ton')}
            </div>
            <div className="g-3">
              {fld('pisCofins', 'PIS / Cofins', '%', 0.01)}
              {fld('icms', 'ICMS', '%', 0.01)}
              {fld('markup', 'Markup (Margem)', '%', 0.5)}
            </div>
            <div className="g-3" style={{ marginTop: 4 }}>
              <Snippet label="Total Km" value={MOTORA.fmtN(result.totalKm, 0) + ' km'} />
              <Snippet label="Km Mês" value={MOTORA.fmtN(result.kmMes, 0) + ' km'} />
              <Snippet label="Volume Total" value={MOTORA.fmtN(result.volumeTotal, 1) + ' m³'} />
            </div>
          </Card>

          {/* Motorista */}
          <Card icon={<Ic.driver />} title="Custo Fixo — Motoristas"
            sub={input.calcMotorista ? 'calculado · CLT' : 'pulado'}
            action={
              <Toggle on={input.calcMotorista}
                onChange={v => set('calcMotorista', v)}
                label="Calcular motorista" />
            }>
            <div className={input.calcMotorista ? '' : 'faded'}>
              <div className="g-2">
                {fld('salario', 'Salário Motorista', 'R$', 0.01)}
                {fld('periculosidade', 'Adicional Periculosidade', 'R$', 0.01)}
                {fld('diaria', 'Diária (por dia)', 'R$', 0.01)}
                {fld('convenio', 'Convênio', 'R$', 0.01)}
                {fld('alimentacao', 'Alimentação', 'R$', 0.01)}
                {fld('seguroVida', 'Seguro de Vida', 'R$', 0.01)}
                {fld('premiacao', 'Premiação', 'R$', 0.01)}
                {fld('bonificacao', 'Bonificação Produtividade', 'R$', 0.01)}
              </div>
              <div className="sec-label" style={{ marginTop: 8 }}>Encargos calculados</div>
              <div className="g-3">
                <Snippet label="Salário Bruto" value={MOTORA.fmt(result.motorista.salBruto)} />
                <Snippet label="Diária Total (26 dias)" value={MOTORA.fmt(result.motorista.diariaTotal)} />
                <Snippet label="13º + Férias + ⅓" value={MOTORA.fmt(result.motorista.decimo + result.motorista.ferias + result.motorista.tercoFerias)} />
                <Snippet label="Previdência (21,68%)" value={MOTORA.fmt(result.motorista.previdencia)} />
                <Snippet label="FGTS (8%)" value={MOTORA.fmt(result.motorista.fgts)} />
                <Snippet label="Multa 40%" value={MOTORA.fmt(result.motorista.multa)} />
              </div>
              <SummaryStrip
                label="TOTAL Motorista / Mês"
                value={MOTORA.fmt(result.motorista.total)}
                tone="accent"
              />
            </div>
          </Card>

          {/* CAPEX */}
          <Card icon={<Ic.truck />} title="CAPEX — Depreciação e Custo de Oportunidade"
            sub="Cavalo + Semirreboque">
            <table className="capex">
              <thead>
                <tr>
                  <th>Item</th>
                  <th><span className="col-tag cavalo">CAVALO</span></th>
                  <th><span className="col-tag semi">SEMIRREB.</span></th>
                </tr>
              </thead>
              <tbody>
                <CapexRow label="Valor Total Equip. (R$)">
                  <CapexInp val={input.cvValor} on={v => set('cvValor', v)} />
                  <CapexInp val={input.ctValor} on={v => set('ctValor', v)} />
                </CapexRow>
                <CapexRow label="PIS / Cofins (R$)">
                  <CapexInp val={input.cvPis} on={v => set('cvPis', v)} />
                  <CapexInp val={input.ctPis} on={v => set('ctPis', v)} />
                </CapexRow>
                <CapexRow label="ICMS (R$)">
                  <CapexInp val={input.cvIcms} on={v => set('cvIcms', v)} />
                  <CapexInp val={input.ctIcms} on={v => set('ctIcms', v)} />
                </CapexRow>
                <CapexRow label="Equip. Ex-impostos" calc>
                  <td className="calc">{MOTORA.fmt(result.cavalo.exImp)}</td>
                  <td className="calc">{MOTORA.fmt(result.semi.exImp)}</td>
                </CapexRow>
                <CapexRow label="Depreciação Ano (%)">
                  <CapexInp val={input.cvDeprec} on={v => set('cvDeprec', v)} step={0.5} />
                  <CapexInp val={input.ctDeprec} on={v => set('ctDeprec', v)} step={0.5} />
                </CapexRow>
                <CapexRow label="Depreciação Ano (R$)" calc>
                  <td className="calc">{MOTORA.fmt(result.cavalo.deprecAno)}</td>
                  <td className="calc">{MOTORA.fmt(result.semi.deprecAno)}</td>
                </CapexRow>
                <CapexRow label="Taxa Selic (% aa)">
                  <CapexInp val={input.cvSelic} on={v => set('cvSelic', v)} step={0.25} />
                  <CapexInp val={input.ctSelic} on={v => set('ctSelic', v)} step={0.25} />
                </CapexRow>
                <CapexRow label="Remuneração Ano (R$)" calc>
                  <td className="calc">{MOTORA.fmt(result.cavalo.remAno)}</td>
                  <td className="calc">{MOTORA.fmt(result.semi.remAno)}</td>
                </CapexRow>
                <tr className="summary">
                  <td>Depr + Remuneração / Mês</td>
                  <td className="calc">{MOTORA.fmt(result.cavalo.mensal)}</td>
                  <td className="calc">{MOTORA.fmt(result.semi.mensal)}</td>
                </tr>
              </tbody>
            </table>

            <div className="sec-label" style={{ marginTop: 6 }}>Outros custos fixos mensais</div>
            <div className="g-4">
              {fld('custoAdmin', 'Custo Administrativo', 'R$', 1)}
              {fld('ipvaSeguro', 'IPVA + Seguro', 'R$', 1)}
              {fld('licenciamento', 'Licenciamento', 'R$', 1)}
              {fld('pedagio', 'Pedágio / Operação', 'R$', 1)}
            </div>
            <SummaryStrip
              label="TOTAL Custo Fixo / Mês"
              value={MOTORA.fmt(result.custoFixoMes)}
              sub={MOTORA.fmtKm(result.custoFixoKm)}
              tone="accent"
            />
          </Card>

          {/* Variáveis */}
          <Card icon={<Ic.fuel />} title="Custos Variáveis"
            sub="combustível · pneus · manutenção">
            <div className="g-2">
              {fld('dieselLitro', 'Custo Diesel / Litro', 'R$', 0.01)}
              {fld('consumo', 'Média Consumo', 'km/l', 0.1)}
              {fld('manutKm', 'Manutenção / km', 'R$/km', 0.01)}
              {fld('qtdPneus', 'Quantidade de Pneus', '', 1)}
              {fld('pneuKm', 'Custo por Pneu / km', 'R$/km', 0.001)}
              {fld('lubrificantes', 'Lubrificantes / Fluídos', 'R$', 1)}
              {fld('seguroCarga', 'Seguro de Carga / Mês', 'R$', 1)}
              {fld('taxasRisco', 'Taxas / Gerenc. Risco', 'R$', 1)}
              {fld('lavagem', 'Lavagem e Limpeza', 'R$', 1)}
              {fld('embalagens', 'Despesas com Embalagens', 'R$', 1)}
            </div>
            <div className="sec-label" style={{ marginTop: 8 }}>Resumo por km</div>
            <div className="g-3">
              <Snippet label="Diesel / km" value={MOTORA.fmtKm(result.dieselKm)} />
              <Snippet label="Pneus / km"  value={MOTORA.fmtKm(result.pneusKm, 4)} />
              <Snippet label="Total Var. / km" value={MOTORA.fmtKm(result.totalVarKm)} tone="warn" />
            </div>
            <SummaryStrip
              label="TOTAL Variável / Mês"
              value={MOTORA.fmt(result.totalVarMes)}
              tone="warn"
            />
          </Card>
        </div>
      </div>

      <ResultsPanel result={result} compare={compare} setCompare={setCompare} scenarios={scenarios} />

      {compare && (
        <CompareResultsPanel
          base={result}
          compareInput={compare}
          onClose={() => setCompare(null)}
        />
      )}
    </div>
  );
}

// ============================================
// Small atoms
// ============================================
function Snippet({ label, value, tone }) {
  return (
    <div style={{
      background: 'var(--surface2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--r-sm)',
      padding: '8px 12px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 8,
    }}>
      <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)', letterSpacing: '0.05em' }}>{label}</span>
      <span className={`r-val ${tone || ''}`}>{value}</span>
    </div>
  );
}

function SummaryStrip({ label, value, sub, tone }) {
  return (
    <div style={{
      background: tone === 'accent' ? 'var(--accent-dim)' : tone === 'warn' ? 'var(--warn-dim)' : 'var(--surface3)',
      border: `1px solid ${tone === 'accent' ? 'rgba(0,212,170,0.3)' : tone === 'warn' ? 'rgba(255,179,64,0.3)' : 'var(--border)'}`,
      borderRadius: 'var(--r-sm)',
      padding: '10px 14px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 6,
    }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{label}</span>
      <div className="flex aic gap-12">
        {sub && <span style={{ fontSize: 11.5, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{sub}</span>}
        <span className={`r-val ${tone || ''} huge`}>{value}</span>
      </div>
    </div>
  );
}

function CapexRow({ label, children, calc }) {
  return (
    <tr>
      <td>{label}</td>
      {children}
    </tr>
  );
}
function CapexInp({ val, on, step = 1 }) {
  return (
    <td>
      <input type="number" value={val} step={step}
        onChange={e => on(parseFloat(e.target.value) || 0)} />
    </td>
  );
}

Object.assign(window, { ScreenAvancada, Snippet, SummaryStrip });
