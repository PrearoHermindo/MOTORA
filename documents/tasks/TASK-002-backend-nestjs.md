# TASK-002 — Backend NestJS: Estrutura Completa

**Data:** 2026-05-21  
**Status:** ✅ Concluído  
**Depende de:** TASK-001

---

## O que foi feito

### Estrutura criada em `backend/`

```
backend/
├── docker-compose.yml         ← PostgreSQL 15 (porta 5432)
├── .env                       ← DATABASE_URL, JWT_SECRET, PORT
├── prisma/
│   └── schema.prisma          ← 8 models + 2 enums
├── prisma.config.ts           ← Config Prisma 7 (datasource URL)
└── src/
    ├── main.ts                ← Bootstrap: CORS, ValidationPipe, prefixo /api
    ├── app.module.ts          ← Root module (imports todos os módulos)
    ├── prisma/
    │   ├── prisma.service.ts  ← extends PrismaClient, OnModuleInit
    │   └── prisma.module.ts   ← @Global(), exporta PrismaService
    ├── auth/
    │   ├── auth.module.ts
    │   ├── auth.service.ts    ← register() + login() com bcrypt
    │   ├── auth.controller.ts ← POST /api/auth/register, POST /api/auth/login
    │   ├── dto/
    │   │   ├── login.dto.ts
    │   │   └── register.dto.ts
    │   ├── guards/
    │   │   └── jwt-auth.guard.ts
    │   └── strategies/
    │       └── jwt.strategy.ts
    ├── users/
    │   ├── users.module.ts
    │   └── users.service.ts
    ├── vehicles/
    │   ├── vehicles.module.ts
    │   ├── vehicles.controller.ts ← CRUD protegido por JWT
    │   ├── vehicles.service.ts
    │   └── dto/create-vehicle.dto.ts
    └── freights/
        ├── freights.module.ts
        ├── freights.controller.ts
        ├── freights.service.ts    ← lógica de salvar + chamar calculators
        ├── dto/
        │   ├── create-freight-simple.dto.ts
        │   └── create-freight-advanced.dto.ts
        └── calculators/
            ├── simple.calculator.ts   ← cálculo simples (7 variáveis)
            └── advanced.calculator.ts ← cálculo completo (fórmulas A–H do ARQ.txt)
```

## Endpoints da API

| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| POST | /api/auth/register | Criar conta | ❌ |
| POST | /api/auth/login | Fazer login | ❌ |
| GET  | /api/vehicles | Listar frota | ✅ JWT |
| POST | /api/vehicles | Cadastrar veículo | ✅ JWT |
| PATCH | /api/vehicles/:id | Atualizar veículo | ✅ JWT |
| DELETE | /api/vehicles/:id | Excluir veículo | ✅ JWT |
| GET  | /api/freights | Listar histórico | ✅ JWT |
| GET  | /api/freights/:id | Detalhar frete | ✅ JWT |
| POST | /api/freights/simple | Criar simulação simples | ✅ JWT |
| POST | /api/freights/advanced | Criar simulação avançada | ✅ JWT |
| POST | /api/freights/advanced/preview | Calcular sem salvar | ✅ JWT |
| DELETE | /api/freights/:id | Excluir simulação | ✅ JWT |

## Fórmulas implementadas (advanced.calculator.ts)

Todas as fórmulas do documento ARQ.txt foram implementadas:
- **A.** Parâmetros base (totalKm, kmMes, volumeTotal)
- **B.** Custo Motorista com flag `calculateDriver` (salBruto, FGTS, multa, previdência, etc.)
- **C.** CAPEX cavalo + semirreboque (depreciação, Selic, valor ex-impostos)
- **D.** Custo Fixo Total (motorista + CAPEX + outros fixos)
- **E.** Custo Variável Total (diesel/km, pneus/km, manutenção, mensais)
- **F.** Precificação Final com Gross-Up de impostos (markup, PIS/Cofins, ICMS)
- **G.** Margem de Contribuição e Break-even
- **H.** Resultado Operacional, IRPJ (15%/25%), CSLL (9%), Lucro Líquido

## Comandos para rodar

```bash
# 1. Subir banco de dados
docker compose up -d

# 2. Gerar cliente Prisma
npx prisma generate

# 3. Aplicar migrations
npx prisma migrate dev --name init

# 4. Iniciar backend
npm run start:dev
```
