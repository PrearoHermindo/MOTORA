/* global React */
/* MOTORA — Shared UI components */

const { useState: useStateC, useEffect: useEffectC } = React;

// ============================================
// ICONS — line icons drawn as SVG
// ============================================
const Ic = {
  dashboard: () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/><rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/><rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/><rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/></svg>,
  calcSimple: () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2.5" y="2" width="11" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><path d="M5 5h6M5 8h2M9 8h2M5 11h2M9 11h2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
  calcAdv: () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8l3-5h6l3 5-3 5H5l-3-5z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><circle cx="8" cy="8" r="1.6" stroke="currentColor" strokeWidth="1.4"/></svg>,
  history: () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4"/><path d="M8 4v4l3 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
  truck: () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="5" width="8" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/><path d="M9 7h3l2 2v2H9" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><circle cx="4" cy="12" r="1.4" stroke="currentColor" strokeWidth="1.4"/><circle cx="11.5" cy="12" r="1.4" stroke="currentColor" strokeWidth="1.4"/></svg>,
  map: () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4l4-2 4 2 4-2v10l-4 2-4-2-4 2V4z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="M6 2v12M10 4v12" stroke="currentColor" strokeWidth="1.4"/></svg>,
  driver: () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.4"/><path d="M3 14c0-2.8 2.2-5 5-5s5 2.2 5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
  fuel: () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2.5" y="2" width="7" height="12" rx="1" stroke="currentColor" strokeWidth="1.4"/><path d="M9.5 5l3 3v4.5a1.5 1.5 0 01-3 0V8" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="M4 5h4" stroke="currentColor" strokeWidth="1.4"/></svg>,
  search: () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.4"/><path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
  plus: () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>,
  copy: () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="4" y="4" width="9" height="9" rx="1" stroke="currentColor" strokeWidth="1.4"/><path d="M3 11V3a1 1 0 011-1h7" stroke="currentColor" strokeWidth="1.4"/></svg>,
  trash: () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 4h10M6 4V2.5a1 1 0 011-1h2a1 1 0 011 1V4M5 4l.5 9a1 1 0 001 1h3a1 1 0 001-1L11 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
  compare: () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 2v12M4 5L2 7l2 2M12 5l2 2-2 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  save: () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 3v10a1 1 0 001 1h8a1 1 0 001-1V5l-2-2H4a1 1 0 00-1 1z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="M5 3v3h5V3M5 14v-4h6v4" stroke="currentColor" strokeWidth="1.4"/></svg>,
  chevR: () => <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M3 1l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  arrow: () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  cog: () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.2 3.2l1.4 1.4M11.4 11.4l1.4 1.4M3.2 12.8l1.4-1.4M11.4 4.6l1.4-1.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
  bolt: () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8.5 1L3 9h4l-1 6 6-8H8l.5-6z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>,
  download: () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 2v9M4 7l4 4 4-4M2 14h12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  filter: () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M2 3h12l-4.5 6V14L6.5 12V9L2 3z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>,
};

// ============================================
// SIDEBAR NAV
// ============================================
function Sidenav({ route, setRoute, counts }) {
  const items = [
    { key: 'dashboard', label: 'Dashboard', icon: Ic.dashboard },
    { key: 'simples', label: 'Simulação Simples', icon: Ic.calcSimple },
    { key: 'avancada', label: 'Simulação Avançada', icon: Ic.calcAdv },
    { key: 'historico', label: 'Histórico', icon: Ic.history, count: counts.historico },
    { key: 'veiculos', label: 'Veículos', icon: Ic.truck, count: counts.veiculos },
  ];
  return (
    <aside className="sidenav">
      <div className="brand">
        <div className="brand-mark">M</div>
        <div>
          <div className="brand-name">MOTORA</div>
          <div className="brand-tag">FRETE PRICING</div>
        </div>
      </div>

      <div className="nav-section-label">Operação</div>
      {items.map(it => (
        <div key={it.key}
          className={`nav-item ${route === it.key ? 'active' : ''}`}
          onClick={() => setRoute(it.key)}>
          <span className="nav-icon"><it.icon /></span>
          <span>{it.label}</span>
          {it.count != null && <span className="nav-count">{it.count}</span>}
        </div>
      ))}

      <div className="nav-section-label">Conta</div>
      <div className="nav-item">
        <span className="nav-icon"><Ic.cog /></span>
        <span>Configurações</span>
      </div>

      <div className="sidenav-footer">
        <div className="user-card">
          <div className="user-avatar">LM</div>
          <div className="user-info">
            <div className="user-name">Lucas Moreira</div>
            <div className="user-meta">FROTISTA · PRO</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

// ============================================
// TOPBAR
// ============================================
function Topbar({ crumbs, status, actions }) {
  return (
    <div className="topbar">
      <div className="topbar-crumb">
        <span>MOTORA</span>
        {crumbs.map((c, i) => (
          <React.Fragment key={i}>
            <span className="sep">/</span>
            <span className={i === crumbs.length - 1 ? 'current' : ''}>{c}</span>
          </React.Fragment>
        ))}
      </div>
      <div className="topbar-status">
        {status !== false && <span className="live-dot">Cálculos em tempo real</span>}
        {actions}
      </div>
    </div>
  );
}

// ============================================
// FIELD — labeled number input with unit
// ============================================
function Field({ label, value, onChange, unit, step = 1, hint, readonly, mono = true }) {
  return (
    <div className="field">
      <div className="label-row">
        <label>{label}</label>
        {hint && <span className="hint">{hint}</span>}
      </div>
      <div className={`input-wrap ${unit ? 'pad' : ''}`}>
        <input
          type="number"
          value={value}
          step={step}
          readOnly={readonly}
          onChange={e => onChange(parseFloat(e.target.value) || 0)}
          className="right"
        />
        {unit && <span className="unit">{unit}</span>}
      </div>
    </div>
  );
}

// ============================================
// CARD with header
// ============================================
function Card({ icon, title, sub, children, action }) {
  return (
    <div className="card">
      <div className="card-head">
        <div className="card-head-glyph">{icon}</div>
        <div className="card-head-title">{title}</div>
        {sub && <div className="card-head-sub">{sub}</div>}
        {action && <div style={{ marginLeft: 'auto' }}>{action}</div>}
      </div>
      <div className="card-body">{children}</div>
    </div>
  );
}

// ============================================
// Toggle
// ============================================
function Toggle({ on, onChange, label }) {
  return (
    <div className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)}>
      <div className="toggle-track" />
      {label && <span className="toggle-label">{label}</span>}
    </div>
  );
}

// ============================================
// KPI STRIP — sticky top
// ============================================
function KpiStrip({ result, prev }) {
  const cells = [
    { tone: 'acc',  label: 'Fat. Bruto / Mês',     val: MOTORA.fmt(result.fatBrutoMes, 0),  sub: 'com impostos · gross-up' },
    { tone: 'grn',  label: 'Lucro Líquido / Mês',  val: MOTORA.fmt(result.lucroLiq, 0),     sub: `${MOTORA.pct(result.lucroLiqPct, 1)} da receita` },
    { tone: 'prp',  label: 'Break-even / Mês',     val: MOTORA.fmt(result.breakEven, 0),    sub: 'faturamento mínimo' },
    { tone: 'blu',  label: 'Margem de Contrib.',   val: MOTORA.pct(result.mcRel, 1),        sub: MOTORA.fmt(result.mcAbs, 0) + ' absoluta' },
  ];
  return (
    <div className="kpi-strip">
      {cells.map((c, i) => (
        <div key={i} className={`kpi-cell ${c.tone}`}>
          <div className="kpi-label">{c.label}</div>
          <div className="kpi-val">{c.val}</div>
          <div className="kpi-sub">{c.sub}</div>
        </div>
      ))}
    </div>
  );
}

// ============================================
// Result row helper
// ============================================
function R({ label, value, tone, bold, hi }) {
  return (
    <div className={`r-row ${hi || ''}`}>
      <span className={`r-label ${bold ? 'bold' : ''}`}>{label}</span>
      <span className={`r-val ${tone || ''} ${bold ? 'big' : ''}`}>{value}</span>
    </div>
  );
}

// ============================================
// Page header
// ============================================
function PageHead({ title, sub, actions }) {
  return (
    <div className="page-head">
      <div>
        <div className="page-h">{title}</div>
        {sub && <div className="page-sub">{sub}</div>}
      </div>
      {actions && <div className="page-head-actions">{actions}</div>}
    </div>
  );
}

Object.assign(window, { Ic, Sidenav, Topbar, Field, Card, Toggle, KpiStrip, R, PageHead });
