/* global React, ReactDOM, useTweaks, TweaksPanel, TweakRadio */
/* MOTORA — App root + routing + Tweaks */

const { useState, useEffect, useMemo } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "fontPairing": "ibm-plex"
}/*EDITMODE-END*/;

function App() {
  const [route, setRoute] = useState('avancada');
  const [input, setInput] = useState(MOTORA.defaultInput());
  const [compare, setCompare] = useState(null);
  const [scenarios] = useState(MOTORA.scenarios());

  const result = useMemo(() => MOTORA.calc(input), [input]);
  const [t, setT] = useTweaks(TWEAK_DEFAULTS);

  // Apply font tweak globally
  useEffect(() => {
    const root = document.documentElement;
    if (t.fontPairing === 'jetbrains') {
      root.style.setProperty('--font-mono', "'JetBrains Mono', ui-monospace, monospace");
    } else if (t.fontPairing === 'geist') {
      root.style.setProperty('--font-mono', "'Geist Mono', ui-monospace, monospace");
    } else {
      root.style.setProperty('--font-mono', "'IBM Plex Mono', ui-monospace, monospace");
    }
  }, [t.fontPairing]);

  // Inject Geist Mono if needed
  useEffect(() => {
    if (t.fontPairing === 'geist' && !document.getElementById('geist-mono-font')) {
      const link = document.createElement('link');
      link.id = 'geist-mono-font';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600;700&display=swap';
      document.head.appendChild(link);
    }
  }, [t.fontPairing]);

  const counts = { historico: scenarios.length, veiculos: MOTORA.fleet().length };

  // Crumbs per route
  const crumbs = {
    dashboard: ['Dashboard'],
    simples:   ['Simulação', 'Simples'],
    avancada:  ['Simulação', 'Avançada'],
    historico: ['Histórico'],
    veiculos:  ['Veículos'],
  }[route];

  // Topbar actions
  const topActions = {
    avancada: (
      <>
        <button className="btn"><Ic.download /> Exportar PDF</button>
      </>
    ),
    simples: null,
    historico: null,
    veiculos: null,
    dashboard: null,
  }[route];

  return (
    <div className="app" data-screen-label={route}>
      <Sidenav route={route} setRoute={(r) => { setRoute(r); if (r !== 'avancada') setCompare(null); }} counts={counts} />

      <div className="main-pane">
        <Topbar crumbs={crumbs} actions={topActions} status={route === 'avancada' || route === 'simples'} />

        <div className="page-body">
          {route === 'dashboard' && <ScreenDashboard goto={setRoute} scenarios={scenarios} />}
          {route === 'simples'   && <ScreenSimples />}
          {route === 'avancada'  && (
            <ScreenAvancada
              input={input} setInput={setInput}
              result={result}
              compare={compare} setCompare={setCompare}
              scenarios={scenarios}
            />
          )}
          {route === 'historico' && <ScreenHistorico scenarios={scenarios} goto={setRoute} />}
          {route === 'veiculos'  && <ScreenVeiculos />}
        </div>
      </div>

      <TweaksPanel title="Tweaks">
        <TweakRadio label="Fonte mono"
          value={t.fontPairing}
          onChange={v => setT('fontPairing', v)}
          options={[
            { value: 'ibm-plex',  label: 'IBM Plex' },
            { value: 'jetbrains', label: 'JetBrains' },
            { value: 'geist',     label: 'Geist' },
          ]} />
        <div style={{ fontSize: 11, color: 'var(--text3)', lineHeight: 1.5, marginTop: 4 }}>
          Aplicada em todos os números, inputs e labels mono. Texto corrido fica em IBM Plex Sans.
        </div>
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
