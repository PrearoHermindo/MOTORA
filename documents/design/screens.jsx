/* global React */
/* MOTORA — Dashboard, Simples, Histórico, Veículos screens */

const { useState: useStateS, useMemo: useMemoS } = React;

// ============================================
// DASHBOARD
// ============================================
function ScreenDashboard({ goto, scenarios }) {
  // mock trend data
  const lucroSpark = [8200, 9100, 8800, 9600, 9300, 10100, 9421];
  const fatSpark   = [82000, 89000, 91000, 99000, 95000, 108000, 109280];
  const breakSpark = [78000, 80000, 79000, 84000, 81000, 84000, 83066];

  return (
    <div className="page bg-grid">
      <PageHead title="Olá, Lucas." sub="Aqui está um resumo da sua operação de Maio/2026."
        actions={
          <>
            <button className="btn"><Ic.download /> Exportar resumo</button>
            <button className="btn primary" onClick={() => goto('avancada')}>
              <Ic.plus /> Nova simulação
            </button>
          </>
        } />

      {/* HERO + quickstart */}
      <div className="dash-grid" style={{ marginBottom: 18 }}>
        <div className="hero-card">
          <div className="hero-eyebrow">▸ MOTORA / SIMULADOR DE FRETE</div>
          <div className="hero-title">Precifique cada operação com clareza cirúrgica.</div>
          <div className="hero-sub">
            Combine custo fixo, CAPEX, variáveis e impostos em tempo real.
            Salve cenários, compare propostas e decida com a margem na mão.
          </div>
          <div className="qs-grid">
            <div className="qs-card" onClick={() => goto('simples')}>
              <div className="qs-glyph"><Ic.calcSimple /></div>
              <div className="qs-title">Simulação Simples</div>
              <div className="qs-desc">Cálculo rápido com poucos parâmetros · ideal para cotação ao vivo.</div>
            </div>
            <div className="qs-card" onClick={() => goto('avancada')}>
              <div className="qs-glyph"><Ic.calcAdv /></div>
              <div className="qs-title">Simulação Avançada</div>
              <div className="qs-desc">Motorista, CAPEX, variáveis · resultado por viagem, mês, m³ e km.</div>
            </div>
          </div>
        </div>

        {/* Stats panel */}
        <div className="hero-card" style={{ background: 'var(--surface)' }}>
          <div className="hero-eyebrow" style={{ color: 'var(--text3)' }}>▸ ÚLTIMA SEMANA · 7D</div>
          <div className="hero-title" style={{ fontSize: 18, margin: '6px 0 14px' }}>Métricas operacionais</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <StatLine label="Faturamento bruto / mês" val={MOTORA.fmt(109282)} delta="+8,2%" tone="green" spark={fatSpark} sparkColor="var(--success)" />
            <StatLine label="Lucro líquido / mês"     val={MOTORA.fmt(9421)}   delta="+1,1%" tone="green" spark={lucroSpark} sparkColor="var(--accent)" />
            <StatLine label="Break-even / mês"        val={MOTORA.fmt(83066)}  delta="−2,4%" tone="green" spark={breakSpark} sparkColor="var(--purple)" />
            <StatLine label="Cenários salvos"         val="24"                  delta="+5 esta semana" tone="muted" />
          </div>
        </div>
      </div>

      {/* Recent + breakdown */}
      <div className="dash-grid">
        <Card icon={<Ic.history />} title="Simulações Recentes" sub="últimos 5 cenários"
          action={<button className="btn ghost" onClick={() => goto('historico')}>Ver tudo →</button>}>
          <table className="table" style={{ margin: '-16px' }}>
            <thead>
              <tr>
                <th>Operação</th>
                <th>Tipo</th>
                <th style={{ textAlign: 'right' }}>Fat. Bruto</th>
                <th style={{ textAlign: 'right' }}>Lucro %</th>
              </tr>
            </thead>
            <tbody>
              {scenarios.slice(0, 5).map(s => {
                const r = MOTORA.calc(s.input);
                return (
                  <tr key={s.id} className="row-link" onClick={() => goto('historico')}>
                    <td>
                      <div className="desc">{s.input.descricao}</div>
                      <div className="desc-sub">{s.client} · {s.date}</div>
                    </td>
                    <td><span className={`badge ${s.type === 'Avançada' ? 'badge-acc' : 'badge-blue'}`}>{s.type}</span></td>
                    <td className="num">{MOTORA.fmt(r.fatBrutoMes, 0)}</td>
                    <td className="num">
                      <span style={{ color: r.lucroLiqPct >= 0.08 ? 'var(--success)' : r.lucroLiqPct >= 0.04 ? 'var(--warn)' : 'var(--danger)' }}>
                        {MOTORA.pct(r.lucroLiqPct, 1)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>

        <Card icon={<Ic.calcAdv />} title="Composição Média da Receita" sub="cenários ativos">
          <DashCompCard scenarios={scenarios} />
        </Card>
      </div>
    </div>
  );
}

function StatLine({ label, val, delta, tone, spark, sparkColor }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '8px 0',
      borderBottom: '1px dashed var(--border)',
      gap: 12,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--text3)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{label}</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 600, color: 'var(--text)', marginTop: 2 }}>{val}</div>
      </div>
      {spark && <Sparkline points={spark} color={sparkColor} width={80} height={26} />}
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: tone === 'green' ? 'var(--success)' : 'var(--text3)' }}>{delta}</div>
    </div>
  );
}

function DashCompCard({ scenarios }) {
  const totals = useMemoS(() => {
    const acc = { fixo: 0, var: 0, imp: 0, lucro: 0 };
    scenarios.slice(0, 5).forEach(s => {
      const r = MOTORA.calc(s.input);
      acc.fixo += r.custoFixoMes;
      acc.var += r.totalVarMes;
      acc.imp += r.impostos;
      acc.lucro += Math.max(0, r.lucroLiq);
    });
    return acc;
  }, [scenarios]);
  const total = totals.fixo + totals.var + totals.imp + totals.lucro;
  const slices = [
    { label: 'Custo Fixo',     value: totals.fixo,  color: 'var(--accent)' },
    { label: 'Custo Variável', value: totals.var,   color: 'var(--warn)' },
    { label: 'Impostos',       value: totals.imp,   color: 'var(--blue)' },
    { label: 'Lucro Líquido',  value: totals.lucro, color: 'var(--success)' },
  ];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <Donut slices={slices} size={140} thickness={20}
        centerLabel="MARGEM" centerValue={MOTORA.pct(totals.lucro / total, 1)} />
      <div style={{ flex: 1 }}>
        <StackLegend slices={slices} total={total} formatter={v => MOTORA.fmt(v, 0)} />
      </div>
    </div>
  );
}

// ============================================
// SIMPLES
// ============================================
function ScreenSimples() {
  const [inp, setInp] = useStateS({
    descricao: 'Frete SP → BH · Carga geral',
    kmTotal: 1160,
    capacidade: 28,
    diesel: 7.17,
    consumo: 2.4,
    pedagio: 320,
    custoFixoMes: 18500,
    markup: 12,
  });
  const set = (k, v) => setInp({ ...inp, [k]: v });
  const r = useMemoS(() => {
    const km = inp.kmTotal;
    const dieselKm = inp.consumo > 0 ? inp.diesel / inp.consumo : 0;
    const dieselTotal = dieselKm * km;
    const custoTotal = inp.custoFixoMes + dieselTotal + inp.pedagio;
    const markup = inp.markup / 100;
    const fatLiq = custoTotal / Math.max(0.01, 1 - markup);
    const lucro = fatLiq - custoTotal;
    return { km, dieselKm, dieselTotal, custoTotal, fatLiq, lucro, lucroPct: fatLiq > 0 ? lucro / fatLiq : 0 };
  }, [inp]);

  return (
    <div className="page">
      <PageHead title="Simulação Simples" sub="Cálculo rápido para cotação em campo · 7 variáveis"
        actions={
          <>
            <button className="btn"><Ic.bolt /> Migrar para Avançada</button>
            <button className="btn primary"><Ic.save /> Salvar</button>
          </>
        } />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <Card icon={<Ic.calcSimple />} title="Entradas" sub="preencha em segundos">
          <div className="field">
            <div className="label-row"><label>Descrição da Operação</label></div>
            <div className="input-wrap">
              <input type="text" value={inp.descricao}
                onChange={e => set('descricao', e.target.value)}
                style={{ fontFamily: 'var(--font-sans)' }} />
            </div>
          </div>
          <div className="g-2">
            <Field label="Distância (Km Total)" unit="km" value={inp.kmTotal} onChange={v => set('kmTotal', v)} />
            <Field label="Capacidade" unit="ton/m³" value={inp.capacidade} onChange={v => set('capacidade', v)} />
            <Field label="Custo Diesel / Litro" unit="R$" step={0.01} value={inp.diesel} onChange={v => set('diesel', v)} />
            <Field label="Consumo Médio" unit="km/l" step={0.1} value={inp.consumo} onChange={v => set('consumo', v)} />
            <Field label="Pedágio Total" unit="R$" value={inp.pedagio} onChange={v => set('pedagio', v)} />
            <Field label="Custo Fixo / Mês" unit="R$" value={inp.custoFixoMes} onChange={v => set('custoFixoMes', v)} />
          </div>
          <Field label="Markup (Margem desejada)" unit="%" step={0.5} value={inp.markup} onChange={v => set('markup', v)} />
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="simples-result">
            <div className="simples-hero">
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.15em', textTransform: 'uppercase', position: 'relative' }}>
                ▸ VALOR DO FRETE SUGERIDO
              </div>
              <div className="simples-num">{MOTORA.fmt(r.fatLiq, 2)}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text2)', marginTop: 6, position: 'relative' }}>
                Lucro líquido projetado: <span style={{ color: 'var(--success)' }}>{MOTORA.fmt(r.lucro, 2)} ({MOTORA.pct(r.lucroPct, 1)})</span>
              </div>
            </div>
            <div style={{ padding: 4 }}>
              <R label="Custo do Diesel total"  value={MOTORA.fmt(r.dieselTotal)} />
              <R label="Custo por km (combustível)" value={MOTORA.fmtKm(r.dieselKm)} />
              <R label="Custo Fixo do período"  value={MOTORA.fmt(inp.custoFixoMes)} />
              <R label="Pedágio"                value={MOTORA.fmt(inp.pedagio)} />
              <R label="Custo Total da Operação" value={MOTORA.fmt(r.custoTotal)} bold hi="hi-warn" tone="warn" />
              <R label="Fat. por km cobrado"    value={MOTORA.fmtKm(r.fatLiq / r.km)} tone="accent" />
            </div>
          </div>

          <Card icon={<Ic.bolt />} title="Quebra Visual">
            <StackBar slices={[
              { label: 'Custo Fixo',  value: inp.custoFixoMes, color: 'var(--accent)' },
              { label: 'Diesel',      value: r.dieselTotal,    color: 'var(--warn)' },
              { label: 'Pedágio',     value: inp.pedagio,      color: 'var(--blue)' },
              { label: 'Lucro',       value: Math.max(0, r.lucro), color: 'var(--success)' },
            ]} />
            <StackLegend slices={[
              { label: 'Custo Fixo',  value: inp.custoFixoMes, color: 'var(--accent)' },
              { label: 'Diesel',      value: r.dieselTotal,    color: 'var(--warn)' },
              { label: 'Pedágio',     value: inp.pedagio,      color: 'var(--blue)' },
              { label: 'Lucro',       value: Math.max(0, r.lucro), color: 'var(--success)' },
            ]} formatter={v => MOTORA.fmt(v, 0)} />
          </Card>
        </div>
      </div>
    </div>
  );
}

// ============================================
// HISTÓRICO
// ============================================
function ScreenHistorico({ scenarios, goto }) {
  const [filter, setFilter] = useStateS('todos');
  const [search, setSearch] = useStateS('');
  const filtered = scenarios.filter(s =>
    (filter === 'todos' || s.type.toLowerCase() === filter) &&
    (!search || s.input.descricao.toLowerCase().includes(search.toLowerCase()) || s.client.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="page">
      <PageHead title="Histórico de Fretes" sub={`${scenarios.length} simulações salvas · ordenadas por data`}
        actions={
          <>
            <button className="btn"><Ic.download /> Exportar CSV</button>
            <button className="btn primary" onClick={() => goto('avancada')}><Ic.plus /> Nova simulação</button>
          </>
        } />

      <div className="filter-row">
        <div className="search">
          <Ic.search />
          <input placeholder="Buscar por operação ou cliente..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className={`chip ${filter === 'todos' ? 'active' : ''}`} onClick={() => setFilter('todos')}>Todos · {scenarios.length}</div>
        <div className={`chip ${filter === 'avançada' ? 'active' : ''}`} onClick={() => setFilter('avançada')}>
          Avançada · {scenarios.filter(s => s.type === 'Avançada').length}
        </div>
        <div className={`chip ${filter === 'simples' ? 'active' : ''}`} onClick={() => setFilter('simples')}>
          Simples · {scenarios.filter(s => s.type === 'Simples').length}
        </div>
        <button className="btn"><Ic.filter /> Filtros</button>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: '32%' }}>Operação</th>
              <th>Tipo</th>
              <th>Data</th>
              <th>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>Lucro % · 6 meses</span>
                  <span title="Evolução da margem líquida dessa operação nos últimos 6 meses. Verde se terminou em alta, vermelho se em queda." style={{
                    width: 14, height: 14, borderRadius: '50%',
                    border: '1px solid var(--border2)', display: 'inline-flex',
                    alignItems: 'center', justifyContent: 'center',
                    fontSize: 9, color: 'var(--text3)', cursor: 'help',
                  }}>?</span>
                </div>
              </th>
              <th style={{ textAlign: 'right' }}>Fat. Bruto</th>
              <th style={{ textAlign: 'right' }}>Custo Total</th>
              <th style={{ textAlign: 'right' }}>Lucro %</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => {
              const r = MOTORA.calc(s.input);
              // Stable per-scenario 6-month lucro % history landing on current value
              const seed = s.id.charCodeAt(s.id.length - 1);
              const cur = r.lucroLiqPct * 100;
              const wobble = ((seed * 9301 + 49297) % 233280) / 233280; // 0..1
              const spark = Array.from({ length: 6 }, (_, i) => {
                // months ago: drift toward current with sin wave
                const t = i / 5;
                const noise = Math.sin((i + seed) * 1.7) * 1.8;
                return cur - (1 - t) * (1.5 + wobble * 2) + noise;
              });
              spark[5] = cur; // anchor last point
              const trend = spark[5] - spark[0];
              const trendColor = trend > 0.3 ? 'var(--success)' : trend < -0.3 ? 'var(--danger)' : 'var(--text2)';
              return (
                <tr key={s.id} className="row-link">
                  <td>
                    <div className="desc">{s.input.descricao}</div>
                    <div className="desc-sub">{s.client} · {MOTORA.fmtN(r.totalKm, 0)} km/viagem · {MOTORA.fmtN(s.input.viagensMes, 1)} viagens</div>
                  </td>
                  <td><span className={`badge ${s.type === 'Avançada' ? 'badge-acc' : 'badge-blue'}`}>{s.type}</span></td>
                  <td><span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--text2)' }}>{s.date}</span></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Sparkline points={spark} color={trendColor} width={64} height={22} />
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: trendColor }}>
                        {trend > 0 ? '+' : ''}{trend.toFixed(1).replace('.', ',')}pp
                      </span>
                    </div>
                  </td>
                  <td className="num">{MOTORA.fmt(r.fatBrutoMes, 0)}</td>
                  <td className="num" style={{ color: 'var(--warn)' }}>{MOTORA.fmt(r.custoTotalMes, 0)}</td>
                  <td className="num">
                    <span style={{ color: r.lucroLiqPct >= 0.08 ? 'var(--success)' : r.lucroLiqPct >= 0.04 ? 'var(--warn)' : 'var(--danger)' }}>
                      {MOTORA.pct(r.lucroLiqPct, 1)}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-btn" title="Comparar"><Ic.compare /></button>
                      <button className="icon-btn" title="Duplicar"><Ic.copy /></button>
                      <button className="icon-btn danger" title="Excluir"><Ic.trash /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================
// VEÍCULOS
// ============================================
function ScreenVeiculos() {
  const fleet = MOTORA.fleet();
  return (
    <div className="page">
      <PageHead title="Veículos" sub={`${fleet.length} ativos na frota · CAPEX total ${MOTORA.fmt(fleet.reduce((s,v)=>s+v.valor,0), 0)}`}
        actions={
          <>
            <button className="btn"><Ic.download /> Exportar</button>
            <button className="btn primary"><Ic.plus /> Cadastrar veículo</button>
          </>
        } />

      <div className="veic-grid">
        {fleet.map(v => {
          // mock depreciation curve
          const age = 2026 - v.ano;
          const dep = Array.from({ length: 6 }, (_, i) => v.valor * Math.max(0, 1 - 0.15 * (i + Math.max(0, age - 5))));
          return (
            <div key={v.id} className="veic-card">
              <div className="veic-card-head">
                <div className="veic-thumb">
                  <Ic.truck />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 13, letterSpacing: '0.05em' }}>{v.placa}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text2)', marginTop: 2 }}>{v.modelo}</div>
                  <div style={{ marginTop: 6, display: 'flex', gap: 6 }}>
                    <span className={`badge ${v.tipo === 'Cavalo Mecânico' ? 'badge-blue' : 'badge-purple'}`}>
                      {v.tipo === 'Cavalo Mecânico' ? 'CAVALO' : 'SEMI'}
                    </span>
                    <span className={`badge ${v.status === 'Ativo' ? 'badge-green' : 'badge-warn'}`}>{v.status}</span>
                  </div>
                </div>
              </div>
              <div className="veic-body">
                <div className="veic-row"><span className="lbl">VALOR</span><span className="val" style={{ color: 'var(--accent)' }}>{MOTORA.fmt(v.valor, 0)}</span></div>
                <div className="veic-row"><span className="lbl">ANO</span><span className="val">{v.ano} · {age} {age === 1 ? 'ano' : 'anos'}</span></div>
                <div className="veic-row"><span className="lbl">KM RODADO</span><span className="val">{MOTORA.fmtN(v.km, 0)} km</span></div>
                <div style={{ marginTop: 4 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em', marginBottom: 4 }}>CURVA DE DEPRECIAÇÃO · 6 ANOS</div>
                  <Sparkline points={dep} color={v.tipo === 'Cavalo Mecânico' ? 'var(--blue)' : 'var(--purple)'} width={240} height={36} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

Object.assign(window, { ScreenDashboard, ScreenSimples, ScreenHistorico, ScreenVeiculos });
