# Estructura del Proyecto

## Repositorios

```
erp-chile/
├── apps/
│   ├── api/          → NestJS backend
│   └── web/          → Next.js frontend
├── packages/
│   ├── shared-types/ → Tipos TypeScript compartidos (DTOs, enums)
│   └── shared-utils/ → Utilidades (RUT validator, Money, formatters)
├── docker-compose.yml
├── docker-compose.dev.yml
└── README.md
```

Usamos **monorepo** (sin Turborepo aún — agregar cuando sea necesario).
Ventaja: los tipos compartidos garantizan contrato API ↔ Frontend.

---

## Estructura Backend (NestJS)

```
apps/api/
├── src/
│   ├── main.ts                    → Bootstrap, Swagger, cors, helmet
│   ├── app.module.ts              → Root module
│   │
│   ├── shared/                    → Infraestructura transversal
│   │   ├── database/
│   │   │   ├── prisma.service.ts  → PrismaClient + tenant search_path
│   │   │   └── prisma.module.ts
│   │   ├── tenant/
│   │   │   ├── tenant.middleware.ts
│   │   │   ├── tenant.context.ts  → AsyncLocalStorage
│   │   │   └── tenant.module.ts
│   │   ├── auth/
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── jwt.strategy.ts
│   │   │   ├── refresh-token.strategy.ts
│   │   │   └── guards/
│   │   │       ├── jwt.guard.ts
│   │   │       └── roles.guard.ts
│   │   ├── audit/
│   │   │   ├── audit.service.ts
│   │   │   └── audit.interceptor.ts
│   │   └── events/
│   │       └── event-bus.service.ts   → NestJS EventEmitter2
│   │
│   └── modules/
│       │
│       ├── accounting/            → BOUNDED CONTEXT: Core Accounting
│       │   ├── domain/
│       │   │   ├── entities/
│       │   │   │   ├── account.entity.ts
│       │   │   │   ├── journal-entry.entity.ts
│       │   │   │   ├── journal-entry-line.entity.ts
│       │   │   │   └── accounting-period.entity.ts
│       │   │   ├── value-objects/
│       │   │   │   ├── account-code.vo.ts
│       │   │   │   ├── money.vo.ts
│       │   │   │   └── tax-period.vo.ts
│       │   │   ├── events/
│       │   │   │   ├── journal-entry-posted.event.ts
│       │   │   │   └── period-closed.event.ts
│       │   │   └── repositories/
│       │   │       ├── account.repository.ts         (interface)
│       │   │       ├── journal-entry.repository.ts   (interface)
│       │   │       └── accounting-period.repository.ts (interface)
│       │   ├── application/
│       │   │   ├── commands/
│       │   │   │   ├── post-journal-entry.command.ts
│       │   │   │   ├── reverse-journal-entry.command.ts
│       │   │   │   └── close-period.command.ts
│       │   │   ├── queries/
│       │   │   │   ├── get-journal-entries.query.ts
│       │   │   │   ├── get-ledger-account.query.ts
│       │   │   │   └── get-balance-sheet.query.ts
│       │   │   ├── dtos/
│       │   │   │   ├── posting-request.dto.ts
│       │   │   │   └── journal-entry.dto.ts
│       │   │   └── services/
│       │   │       ├── accounting-posting.service.ts  ← EL CONTRATO CENTRAL
│       │   │       └── financial-statement.service.ts
│       │   ├── infrastructure/
│       │   │   ├── prisma/
│       │   │   │   ├── prisma-account.repository.ts
│       │   │   │   ├── prisma-journal-entry.repository.ts
│       │   │   │   └── prisma-accounting-period.repository.ts
│       │   │   └── http/
│       │   │       ├── accounting.controller.ts
│       │   │       ├── accounts.controller.ts
│       │   │       ├── periods.controller.ts
│       │   │       └── reports.controller.ts
│       │   └── accounting.module.ts
│       │
│       ├── projects/              → BOUNDED CONTEXT: Projects & Works
│       │   ├── domain/
│       │   ├── application/
│       │   ├── infrastructure/
│       │   └── projects.module.ts
│       │
│       ├── purchases/             → BOUNDED CONTEXT: Purchases
│       │   └── ...
│       │
│       ├── sales/                 → BOUNDED CONTEXT: Sales
│       │   └── ...
│       │
│       ├── treasury/              → BOUNDED CONTEXT: Treasury/Banks
│       │   └── ...
│       │
│       └── identity/              → BOUNDED CONTEXT: IAM
│           └── ...
│
├── prisma/
│   ├── schema.prisma              → Schema principal
│   ├── migrations/                → Migraciones versionadas
│   └── seeds/
│       ├── index.ts               → Runner de seeds
│       ├── templates/
│       │   ├── construccion/
│       │   │   ├── chart-of-accounts.seed.ts   ← Plan cuentas LCR
│       │   │   ├── accounting-rules.seed.ts
│       │   │   └── cost-centers.seed.ts
│       │   └── comercio/
│       │       └── chart-of-accounts.seed.ts
│       └── demo/
│           └── lcr-demo-data.seed.ts           ← datos demo para presentar
│
└── test/
    ├── unit/
    └── integration/
        └── accounting/
            ├── posting.spec.ts
            └── period-management.spec.ts
```

---

## Estructura Frontend (Next.js)

```
apps/web/
├── src/
│   ├── app/                          → Next.js App Router
│   │   ├── (public)/                 → Rutas sin auth
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── registro/
│   │   │       └── page.tsx
│   │   │
│   │   └── (app)/                    → Rutas autenticadas
│   │       ├── layout.tsx            → Shell con sidebar + header
│   │       ├── page.tsx              → Redirect a dashboard
│   │       │
│   │       ├── dashboard/
│   │       │   └── page.tsx          → Dashboard por rol
│   │       │
│   │       ├── obras/                → Proyectos/Obras
│   │       │   ├── page.tsx          → Lista de obras
│   │       │   ├── nueva/
│   │       │   │   └── page.tsx
│   │       │   └── [id]/
│   │       │       ├── page.tsx      → Detalle obra
│   │       │       ├── presupuesto/
│   │       │       ├── costos/
│   │       │       └── estados-pago/
│   │       │
│   │       ├── compras/
│   │       │   ├── page.tsx
│   │       │   ├── nueva/
│   │       │   └── [id]/
│   │       │
│   │       ├── ventas/
│   │       ├── bancos/
│   │       ├── inventario/
│   │       │
│   │       ├── contabilidad/         → Solo roles contables
│   │       │   ├── asientos/
│   │       │   ├── plan-cuentas/
│   │       │   ├── periodos/
│   │       │   └── cierres/
│   │       │
│   │       └── reportes/
│   │           ├── balance/
│   │           ├── resultados/
│   │           ├── libro-diario/
│   │           ├── libro-mayor/
│   │           └── obras/
│   │
│   ├── components/
│   │   ├── ui/                       → shadcn/ui base (no modificar)
│   │   ├── layout/
│   │   │   ├── sidebar.tsx
│   │   │   ├── header.tsx
│   │   │   └── mobile-nav.tsx
│   │   ├── forms/
│   │   │   ├── money-input.tsx       → Input formateo CLP
│   │   │   ├── rut-input.tsx         → Input con validación RUT
│   │   │   ├── account-combobox.tsx  → Selector de cuenta contable
│   │   │   ├── project-combobox.tsx  → Selector de obra
│   │   │   └── date-picker-accounting.tsx → Respeta período abierto
│   │   ├── tables/
│   │   │   └── data-table.tsx        → Tabla genérica con sort/filter
│   │   ├── charts/
│   │   │   ├── cash-flow-chart.tsx
│   │   │   └── project-margin-chart.tsx
│   │   ├── dashboard/
│   │   │   ├── kpi-card.tsx
│   │   │   └── project-progress-card.tsx
│   │   └── accounting/
│   │       ├── journal-entry-viewer.tsx
│   │       └── period-status-badge.tsx
│   │
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts             → Axios/fetch wrapper con interceptors
│   │   │   ├── accounting.api.ts
│   │   │   ├── projects.api.ts
│   │   │   └── purchases.api.ts
│   │   ├── stores/
│   │   │   ├── auth.store.ts         → Zustand: user, token, company actual
│   │   │   └── ui.store.ts           → Zustand: sidebar, modals
│   │   ├── hooks/
│   │   │   ├── use-current-period.ts → Hook: período contable activo
│   │   │   └── use-projects.ts
│   │   └── utils/
│   │       ├── format-clp.ts         → Formateo moneda chilena
│   │       ├── format-rut.ts
│   │       └── format-date.ts        → DD/MM/YYYY chileno
│   │
│   └── types/
│       └── index.ts                  → Re-export de @erp/shared-types
│
└── public/
    └── ...
```

---

## Packages Compartidos

```
packages/shared-types/
├── src/
│   ├── accounting/
│   │   ├── journal-entry.types.ts
│   │   ├── account.types.ts
│   │   └── period.types.ts
│   ├── projects/
│   │   └── project.types.ts
│   └── common/
│       ├── pagination.types.ts
│       └── api-response.types.ts

packages/shared-utils/
├── src/
│   ├── rut.utils.ts        → Validación y formateo RUT chileno
│   ├── money.utils.ts      → Formateo CLP
│   └── date.utils.ts       → Fechas en formato chileno
```

---

## Docker Setup

```yaml
# docker-compose.dev.yml
services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: erp_dev
      POSTGRES_USER: erp_user
      POSTGRES_PASSWORD: erp_pass
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  api:
    build: ./apps/api
    environment:
      DATABASE_URL: postgresql://erp_user:erp_pass@db:5432/erp_dev
      JWT_SECRET: dev-secret-change-in-prod
      NODE_ENV: development
    ports:
      - "3001:3001"
    volumes:
      - ./apps/api:/app
    depends_on:
      - db

  web:
    build: ./apps/web
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:3001
    ports:
      - "3000:3000"
    volumes:
      - ./apps/web:/app

volumes:
  pgdata:
```
