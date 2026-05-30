# TASK-003 — Frontend Angular 19: Estrutura Completa

**Data:** 2026-05-21  
**Status:** ✅ Concluído  
**Depende de:** TASK-001, TASK-002

---

## O que foi feito

### Stack Frontend

| Item | Versão |
|------|--------|
| Angular | 19 (Standalone Components) |
| PrimeNG | 17+ |
| Estilo | SCSS Custom (Dark Mode — IBM Plex Sans/Mono) |
| Autenticação | JWT via localStorage + Interceptor HTTP |

### Estrutura criada em `frontend/src/app/`

```
frontend/src/app/
├── app.ts                    ← Root component (apenas <router-outlet>)
├── app.config.ts             ← provideRouter + provideHttpClient + authInterceptor
├── app.routes.ts             ← Lazy loading + authGuard nas rotas protegidas
├── core/
│   ├── models/
│   │   ├── user.model.ts
│   │   ├── vehicle.model.ts
│   │   └── freight.model.ts  ← AdvancedInput + AdvancedResult + interfaces
│   ├── services/
│   │   ├── auth.service.ts   ← Signal currentUser, login/register/logout
│   │   ├── vehicle.service.ts
│   │   └── freight.service.ts ← previewAdvanced() retorna cálculo sem salvar
│   ├── guards/
│   │   └── auth.guard.ts     ← redireciona para /auth/login se sem token
│   └── interceptors/
│       └── auth.interceptor.ts ← injeta Bearer token em todas as requests
├── layout/
│   ├── sidebar/              ← Sidebar com logo MOTORA, nav items, user info
│   ├── topbar/               ← Breadcrumb + live dot + slot para ações
│   └── main-layout/          ← Shell: sidebar + <router-outlet>
└── features/
    ├── auth/
    │   ├── login.component.ts    ← Form login + erro inline
    │   └── register.component.ts ← Form registro
    ├── dashboard/
    │   └── dashboard.component.ts ← Resumo + quickstart + simulações recentes
    ├── vehicles/
    │   └── vehicles.component.ts ← Tabela + modal de cadastro
    ├── freights/
    │   └── freights.component.ts ← Tabela + filtros + busca
    ├── pricing-simple/
    │   └── pricing-simple.component.ts ← Cálculo local em tempo real
    └── pricing-advanced/
        └── pricing-advanced.component.ts ← Form completo + painel de resultados sticky
```

## Telas implementadas

| Rota | Tela | Descrição |
|------|------|-----------|
| /auth/login | Login | Form JWT |
| /auth/register | Registro | Novo usuário |
| /dashboard | Dashboard | KPIs + quickstart + recentes |
| /vehicles | Veículos | Frota + modal cadastro |
| /freights | Histórico | Tabela + filtros tipo/busca |
| /pricing/simple | Simulação Simples | 7 variáveis, resultado inline |
| /pricing/advanced | Simulação Avançada | Form completo + sidebar de resultados |

## Design System (dark mode)

Cores do protótipo (`DESIGN.txt`) implementadas em `styles.scss`:
- `--accent: #00d4aa` (verde/cyan primário)
- `--success: #3fb950` (lucro/faturamento)
- `--warn: #ffb340` (alertas/variáveis)
- `--blue: #58a6ff` (CAPEX/margem)
- `--purple: #bc8cff` (break-even/resultado)
- Fontes: IBM Plex Sans (texto) + IBM Plex Mono (números)

## Funcionalidades da tela Avançada

- Cálculo em tempo real via `debounceTime(300)` + `POST /api/freights/advanced/preview`
- KPI strip fixa no topo (Fat. Bruto, Lucro, Break-even, MC)
- Sidebar de resultados sticky com blocos: custos, faturamento, margem, resultado operacional
- Toggle "Calcular motorista?" habilita/desabilita seção com encargos calculados
- Tabela CAPEX com campos Cavalo + Semirreboque
- Salvar simulação persiste no banco via `POST /api/freights/advanced`

## Comandos para rodar

```bash
npm start
# ou
npx ng serve
# Abre em http://localhost:4200
```
