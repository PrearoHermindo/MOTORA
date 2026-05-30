/* global React */
/* MOTORA — Charts (pure SVG, no deps) */

const { useMemo } = React;

// ---------- helpers ----------
const path = (...d) => d.join(' ');

// =================================================
// WATERFALL — Faturamento → Custos → Lucro
// =================================================
function Waterfall({ data, width = 340, height = 180 }) {
  // data: [{label, value, kind: 'pos'|'neg'|'total'}]
  const steps = useMemo(() => {
    let running = 0;
    const out = [];
    let maxTop = 0, minBot = 0;
    data.forEach((d, i) => {
      let start, end;
      if (d.kind === 'total') {
        start = 0; end = d.value;
      } else if (d.kind === 'pos') {
        start = running; end = running + d.value; running = end;
      } else {
        start = running; end = running - Math.abs(d.value); running = end;
      }
      maxTop = Math.max(maxTop, start, end);
      minBot = Math.min(minBot, start, end);
      out.push({ ...d, start, end, idx: i });
    });
    return { steps: out, maxTop, minBot };
  }, [data]);

  const padX = 12, padTop = 18, padBot = 30;
  const span = Math.max(1, steps.maxTop - steps.minBot);
  const innerH = height - padTop - padBot;
  const innerW = width - padX * 2;
  const barW = Math.min(50, (innerW - (data.length - 1) * 10) / data.length);
  const gap = (innerW - barW * data.length) / Math.max(1, data.length - 1);
  const y = (v) => padTop + ((steps.maxTop - v) / span) * innerH;

  const colorOf = (kind) => kind === 'pos' ? 'var(--success)' : kind === 'neg' ? 'var(--danger)' : 'var(--accent)';

  return (
    <svg className="spark" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {/* baseline */}
      <line x1={padX} x2={width - padX} y1={y(0)} y2={y(0)} stroke="var(--border2)" strokeDasharray="2 3" />
      {steps.steps.map((s, i) => {
        const x = padX + i * (barW + gap);
        const yTop = y(Math.max(s.start, s.end));
        const yBot = y(Math.min(s.start, s.end));
        const h = Math.max(2, yBot - yTop);
        const color = colorOf(s.kind);
        return (
          <g key={i}>
            <rect x={x} y={yTop} width={barW} height={h} rx="2" fill={color} opacity="0.85" />
            {/* connector to next */}
            {i < steps.steps.length - 1 && s.kind !== 'total' && (
              <line
                x1={x + barW} x2={x + barW + gap}
                y1={y(s.end)} y2={y(s.end)}
                stroke="var(--border-strong)" strokeDasharray="2 2"
              />
            )}
            <text x={x + barW / 2} y={yTop - 5} textAnchor="middle"
              fontFamily="var(--font-mono)" fontSize="9.5" fill="var(--text2)">
              {s.shortVal}
            </text>
            <text x={x + barW / 2} y={height - 14} textAnchor="middle"
              fontFamily="var(--font-mono)" fontSize="9" fill="var(--text3)">
              {s.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// =================================================
// DONUT — Cost composition (Fixo / Variável / Impostos)
// =================================================
function Donut({ slices, size = 130, thickness = 18, centerLabel, centerValue }) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const r = size / 2 - thickness / 2 - 4;
  const cx = size / 2, cy = size / 2;
  let acc = -Math.PI / 2;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--bg)" strokeWidth={thickness} />
      {slices.map((s, i) => {
        const frac = s.value / total;
        const a1 = acc;
        const a2 = acc + frac * Math.PI * 2;
        acc = a2;
        const large = frac > 0.5 ? 1 : 0;
        const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
        const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
        // tiny inset for gap
        return (
          <path key={i}
            d={path(`M ${x1} ${y1}`, `A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`)}
            fill="none" stroke={s.color} strokeWidth={thickness} strokeLinecap="butt"
          />
        );
      })}
      <text x={cx} y={cy - 4} textAnchor="middle"
        fontFamily="var(--font-mono)" fontSize="9.5" fill="var(--text3)"
        letterSpacing="0.1em">
        {centerLabel}
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle"
        fontFamily="var(--font-mono)" fontSize="14" fontWeight="600" fill="var(--text)">
        {centerValue}
      </text>
    </svg>
  );
}

// =================================================
// GAUGE — Break-even progress
// =================================================
function Gauge({ value, target, color = 'var(--purple)', width = 110, height = 64 }) {
  const pct = Math.min(1, Math.max(0, value / Math.max(1, target)));
  const cx = width / 2, cy = height - 6, r = Math.min(width / 2, height) - 8;
  // semicircle from 180° to 0°
  const a = Math.PI - pct * Math.PI;
  const x = cx + r * Math.cos(a);
  const y = cy - r * Math.sin(a);

  // ticks
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(t => {
    const ang = Math.PI - t * Math.PI;
    return {
      x1: cx + (r - 4) * Math.cos(ang), y1: cy - (r - 4) * Math.sin(ang),
      x2: cx + r * Math.cos(ang), y2: cy - r * Math.sin(ang),
    };
  });

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="var(--bg)" strokeWidth="8" strokeLinecap="round" />
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${x} ${y}`} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" />
      {ticks.map((t, i) => (
        <line key={i} {...t} stroke="var(--border-strong)" strokeWidth="1" />
      ))}
      <text x={cx} y={cy - 4} textAnchor="middle"
        fontFamily="var(--font-mono)" fontSize="13" fontWeight="700" fill={color}>
        {Math.round(pct * 100)}%
      </text>
    </svg>
  );
}

// =================================================
// SPARKLINE — small line chart
// =================================================
function Sparkline({ points, width = 80, height = 24, color = 'var(--accent)', area = true }) {
  if (!points || !points.length) return null;
  const max = Math.max(...points), min = Math.min(...points);
  const range = Math.max(1, max - min);
  const step = width / (points.length - 1 || 1);
  const coords = points.map((v, i) => [i * step, height - ((v - min) / range) * (height - 4) - 2]);
  const linePath = coords.map((c, i) => (i === 0 ? 'M' : 'L') + c[0].toFixed(1) + ' ' + c[1].toFixed(1)).join(' ');
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg className="spark" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {area && (
        <path d={areaPath} fill={color} opacity="0.14" />
      )}
      <path d={linePath} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={coords[coords.length - 1][0]} cy={coords[coords.length - 1][1]} r="2" fill={color} />
    </svg>
  );
}

// =================================================
// HORIZONTAL STACKED BAR
// =================================================
function StackBar({ slices, total }) {
  const sum = total || slices.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <div className="stack-bar">
      {slices.map((s, i) => (
        <div key={i} style={{ width: `${(s.value / sum) * 100}%`, background: s.color }} title={s.label} />
      ))}
    </div>
  );
}
function StackLegend({ slices, total, formatter }) {
  const sum = total || slices.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <div className="stack-legend">
      {slices.map((s, i) => (
        <div key={i} className="stack-legend-row">
          <span className="dot" style={{ background: s.color }} />
          <span className="lbl">{s.label}</span>
          <span className="pct">{((s.value / sum) * 100).toFixed(1).replace('.', ',')}%</span>
          <span className="val">{formatter ? formatter(s.value) : s.value}</span>
        </div>
      ))}
    </div>
  );
}

// =================================================
// SENSITIVITY ROW — bar showing range of an input's effect
// =================================================
function SensRow({ label, value, fillPct, color = 'var(--accent)' }) {
  return (
    <div className="sens-row">
      <div className="sens-label">{label}</div>
      <div className="sens-track">
        <div className="sens-fill" style={{ width: `${Math.min(100, Math.max(0, fillPct))}%`, background: color }} />
      </div>
      <div className="sens-val" style={{ color }}>{value}</div>
    </div>
  );
}

// =================================================
// DELTA — diff indicator
// =================================================
function Delta({ value, neutral = 0, format = 'pct', invert = false }) {
  const d = value - neutral;
  const sign = Math.abs(d) < 0.0001 ? 0 : (d > 0 ? 1 : -1);
  const isGood = invert ? sign < 0 : sign > 0;
  const cls = sign === 0 ? 'flat' : (isGood ? 'up' : 'down');
  const arrow = sign === 0 ? '·' : (sign > 0 ? '▲' : '▼');
  let text;
  if (format === 'pct') {
    text = (Math.abs(d) * 100).toFixed(1).replace('.', ',') + '%';
  } else if (format === 'rs') {
    text = MOTORA.fmt(Math.abs(d), 0);
  } else {
    text = MOTORA.fmtN(Math.abs(d), 2);
  }
  return (
    <span className={`diff-arrow ${cls}`}>{arrow} {text}</span>
  );
}

// Export to window
Object.assign(window, { Waterfall, Donut, Gauge, Sparkline, StackBar, StackLegend, SensRow, Delta });
