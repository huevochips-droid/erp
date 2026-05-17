# Modelo de Datos — PostgreSQL

## Estrategia de Schemas

```sql
-- Schema público: infraestructura SaaS compartida
public.tenants
public.tenant_users
public.subscription_plans
public.subscriptions
public.global_users

-- Schema por empresa: todos los datos de negocio
tenant_{slug}.companies
tenant_{slug}.branches
tenant_{slug}.accounts
tenant_{slug}.accounting_periods
tenant_{slug}.journal_entries
tenant_{slug}.journal_entry_lines
tenant_{slug}.cost_centers
tenant_{slug}.projects
-- etc.

-- Ejemplo real:
tenant_lcr.companies       → datos de LCR Construcción EIRL
tenant_lcr.journal_entries → todos los asientos de LCR
```

---

## Schema: public (SaaS Platform)

```sql
-- Tenants (empresas cliente del SaaS)
CREATE TABLE public.tenants (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        VARCHAR(50) UNIQUE NOT NULL,  -- "lcr-construccion"
  name        VARCHAR(200) NOT NULL,
  plan        VARCHAR(20) NOT NULL DEFAULT 'STARTER',
  status      VARCHAR(20) NOT NULL DEFAULT 'TRIAL',
  schema_name VARCHAR(50) NOT NULL,          -- "tenant_lcr"
  trial_ends_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Usuarios globales del sistema
CREATE TABLE public.global_users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           VARCHAR(255) UNIQUE NOT NULL,
  hashed_password VARCHAR(255) NOT NULL,
  full_name       VARCHAR(200) NOT NULL,
  global_role     VARCHAR(20) NOT NULL DEFAULT 'USER',  -- SUPERADMIN | USER
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Relación usuario-tenant (un usuario puede estar en múltiples tenants)
CREATE TABLE public.tenant_memberships (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  UUID NOT NULL REFERENCES public.tenants(id),
  user_id    UUID NOT NULL REFERENCES public.global_users(id),
  is_owner   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, user_id)
);
```

---

## Schema: tenant_{slug} (Datos de Negocio)

```sql
-- ================================================================
-- CONFIGURACIÓN DE EMPRESA
-- ================================================================

CREATE TABLE companies (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rut             VARCHAR(12) UNIQUE NOT NULL,  -- "76.123.456-7"
  business_name   VARCHAR(200) NOT NULL,
  trade_name      VARCHAR(200),
  address         TEXT,
  commune         VARCHAR(100),
  city            VARCHAR(100),
  region          VARCHAR(100),
  phone           VARCHAR(20),
  email           VARCHAR(255),
  website         VARCHAR(255),
  industry        VARCHAR(50) NOT NULL,          -- CONSTRUCTION | COMMERCE | ...
  template        VARCHAR(50) NOT NULL,          -- "construccion" | "comercio"
  tax_regime      VARCHAR(30) NOT NULL,
  currency        CHAR(3) NOT NULL DEFAULT 'CLP',
  status          VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  logo_url        VARCHAR(500),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE branches (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id      UUID NOT NULL REFERENCES companies(id),
  name            VARCHAR(200) NOT NULL,
  address         TEXT,
  is_headquarters BOOLEAN NOT NULL DEFAULT FALSE,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Roles de usuario dentro de esta empresa
CREATE TABLE user_company_roles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL,                         -- FK a public.global_users
  company_id  UUID NOT NULL REFERENCES companies(id),
  branch_id   UUID REFERENCES branches(id),          -- NULL = acceso a todas las sucursales
  role        VARCHAR(30) NOT NULL,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, company_id)
);

-- ================================================================
-- PLAN DE CUENTAS
-- ================================================================

CREATE TABLE accounts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id        UUID NOT NULL REFERENCES companies(id),
  code              VARCHAR(20) NOT NULL,              -- "1.1.01.001"
  name              VARCHAR(200) NOT NULL,
  full_path         VARCHAR(500),                      -- "Activo > Corriente > Disponible > Caja"
  account_type      VARCHAR(20) NOT NULL,              -- ASSET|LIABILITY|EQUITY|INCOME|EXPENSE|COST
  nature            VARCHAR(10) NOT NULL,              -- DEBIT | CREDIT
  level             SMALLINT NOT NULL,                 -- 1-5
  is_group          BOOLEAN NOT NULL DEFAULT FALSE,
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  parent_id         UUID REFERENCES accounts(id),
  tax_code          VARCHAR(20),                       -- código clasificación SII
  ifrs_class        VARCHAR(50),                       -- clasificación IFRS PYMES
  notes             TEXT,
  sort_order        INTEGER,                           -- para ordenar la jerarquía en pantalla
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, code)
);

CREATE INDEX idx_accounts_company ON accounts(company_id, is_active);
CREATE INDEX idx_accounts_parent ON accounts(parent_id);
CREATE INDEX idx_accounts_type ON accounts(company_id, account_type);

-- ================================================================
-- PERÍODOS CONTABLES
-- ================================================================

CREATE TABLE accounting_periods (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id   UUID NOT NULL REFERENCES companies(id),
  year         SMALLINT NOT NULL,
  month        SMALLINT NOT NULL CHECK (month BETWEEN 1 AND 12),
  name         VARCHAR(50) NOT NULL,                   -- "Enero 2024"
  start_date   DATE NOT NULL,
  end_date     DATE NOT NULL,
  status       VARCHAR(20) NOT NULL DEFAULT 'OPEN',    -- OPENING|OPEN|CLOSED|LOCKED
  opened_at    TIMESTAMPTZ,
  opened_by    UUID,
  closed_at    TIMESTAMPTZ,
  closed_by    UUID,
  locked_at    TIMESTAMPTZ,
  locked_by    UUID,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, year, month)
);

CREATE INDEX idx_periods_company_status ON accounting_periods(company_id, status);

-- ================================================================
-- ASIENTOS CONTABLES (CORE)
-- ================================================================

CREATE TABLE journal_entries (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id            UUID NOT NULL REFERENCES companies(id),
  branch_id             UUID REFERENCES branches(id),
  period_id             UUID NOT NULL REFERENCES accounting_periods(id),
  correlative           INTEGER NOT NULL,              -- secuencial por empresa
  entry_type            VARCHAR(20) NOT NULL,          -- MANUAL|AUTOMATIC|OPENING|CLOSING|REVERSAL
  accounting_date       DATE NOT NULL,
  document_date         DATE,
  description           TEXT NOT NULL,
  status                VARCHAR(20) NOT NULL DEFAULT 'DRAFT',  -- DRAFT|POSTED|REVERSED|DELETED
  origin_module         VARCHAR(30),                   -- PURCHASES|SALES|TREASURY|PAYROLL|MANUAL
  origin_document_id    VARCHAR(100),
  origin_document_type  VARCHAR(50),
  reversal_of_entry_id  UUID REFERENCES journal_entries(id),
  reversed_by_entry_id  UUID REFERENCES journal_entries(id),
  -- Auditoría inmutable
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by            UUID NOT NULL,
  created_by_name       VARCHAR(200) NOT NULL,          -- snapshot del nombre
  created_by_ip         INET,
  posted_at             TIMESTAMPTZ,
  posted_by             UUID,
  UNIQUE (company_id, correlative)
);

CREATE INDEX idx_je_company_period ON journal_entries(company_id, period_id, status);
CREATE INDEX idx_je_accounting_date ON journal_entries(company_id, accounting_date);
CREATE INDEX idx_je_origin ON journal_entries(company_id, origin_module, origin_document_id);
CREATE INDEX idx_je_status ON journal_entries(company_id, status);

-- Secuencia de correlativos por empresa (una secuencia por empresa)
-- Se crea dinámicamente al crear la empresa:
-- CREATE SEQUENCE tenant_lcr.je_correlative_company_{companyId}_seq;

-- ================================================================
-- LÍNEAS DE ASIENTO
-- ================================================================

CREATE TABLE journal_entry_lines (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id     UUID NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  company_id           UUID NOT NULL REFERENCES companies(id),   -- desnormalizado para performance
  period_id            UUID NOT NULL,                             -- desnormalizado para performance
  line_number          SMALLINT NOT NULL,
  account_id           UUID NOT NULL REFERENCES accounts(id),
  debit                NUMERIC(18, 2) NOT NULL DEFAULT 0 CHECK (debit >= 0),
  credit               NUMERIC(18, 2) NOT NULL DEFAULT 0 CHECK (credit >= 0),
  cost_center_id       UUID REFERENCES cost_centers(id),
  project_id           UUID,                                      -- FK a projects
  description          TEXT,
  currency             CHAR(3) NOT NULL DEFAULT 'CLP',
  exchange_rate        NUMERIC(12, 6) NOT NULL DEFAULT 1.0,
  external_reference   VARCHAR(200),
  CHECK (debit > 0 OR credit > 0),                               -- al menos uno > 0
  CHECK (NOT (debit > 0 AND credit > 0))                         -- no puede tener los dos
);

-- Índices críticos para performance de reportes
CREATE INDEX idx_jel_journal ON journal_entry_lines(journal_entry_id);
CREATE INDEX idx_jel_company_account ON journal_entry_lines(company_id, account_id);
CREATE INDEX idx_jel_company_period ON journal_entry_lines(company_id, period_id);
CREATE INDEX idx_jel_project ON journal_entry_lines(project_id) WHERE project_id IS NOT NULL;
CREATE INDEX idx_jel_cost_center ON journal_entry_lines(cost_center_id) WHERE cost_center_id IS NOT NULL;
CREATE INDEX idx_jel_account_period ON journal_entry_lines(account_id, period_id, company_id);

-- ================================================================
-- CENTROS DE COSTO
-- ================================================================

CREATE TABLE cost_centers (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id  UUID NOT NULL REFERENCES companies(id),
  code        VARCHAR(20) NOT NULL,
  name        VARCHAR(200) NOT NULL,
  type        VARCHAR(30) NOT NULL,    -- ADMINISTRATIVE|OPERATIONAL|PROJECT
  parent_id   UUID REFERENCES cost_centers(id),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, code)
);

-- ================================================================
-- PROYECTOS / OBRAS
-- ================================================================

CREATE TABLE projects (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id           UUID NOT NULL REFERENCES companies(id),
  cost_center_id       UUID REFERENCES cost_centers(id),
  code                 VARCHAR(30) NOT NULL,              -- "OBR-2024-001"
  name                 VARCHAR(300) NOT NULL,
  project_type         VARCHAR(30) NOT NULL,              -- OBRA_CIVIL|MONTAJE|ESTRUCTURA_METALICA|...
  contract_type        VARCHAR(30) NOT NULL,              -- PRIVATE|SERVIU|MUNICIPALITY|OTHER
  client_name          VARCHAR(200),
  client_rut           VARCHAR(12),
  contract_amount      NUMERIC(18, 2),
  budget_amount        NUMERIC(18, 2),
  start_date           DATE,
  estimated_end_date   DATE,
  actual_end_date      DATE,
  status               VARCHAR(20) NOT NULL DEFAULT 'PLANNING',  -- PLANNING|ACTIVE|PAUSED|COMPLETED|CANCELLED
  completion_percent   NUMERIC(5, 2) NOT NULL DEFAULT 0,
  worksite_address     TEXT,
  notes                TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, code)
);

CREATE INDEX idx_projects_company_status ON projects(company_id, status);

-- Ítems del presupuesto de obra
CREATE TABLE project_budget_items (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id   UUID NOT NULL REFERENCES projects(id),
  category     VARCHAR(30) NOT NULL,    -- MOD|MATERIALS|SUBCONTRACTS|EQUIPMENT|OVERHEAD
  description  VARCHAR(300) NOT NULL,
  quantity     NUMERIC(12, 3),
  unit         VARCHAR(20),
  unit_cost    NUMERIC(18, 2),
  total_cost   NUMERIC(18, 2) NOT NULL,
  sort_order   INTEGER,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Estados de Pago (Payment Certificates)
CREATE TABLE payment_certificates (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id          UUID NOT NULL REFERENCES projects(id),
  company_id          UUID NOT NULL REFERENCES companies(id),
  number              INTEGER NOT NULL,
  period_label        VARCHAR(50),           -- "Enero 2024"
  gross_amount        NUMERIC(18, 2) NOT NULL,
  retention_percent   NUMERIC(5, 2) NOT NULL DEFAULT 0,
  retention_amount    NUMERIC(18, 2) NOT NULL DEFAULT 0,
  net_amount          NUMERIC(18, 2) NOT NULL,
  status              VARCHAR(20) NOT NULL DEFAULT 'DRAFT',  -- DRAFT|SUBMITTED|APPROVED|PAID
  submitted_at        TIMESTAMPTZ,
  approved_at         TIMESTAMPTZ,
  paid_at             TIMESTAMPTZ,
  invoice_id          UUID,                  -- FK a facturas (módulo ventas)
  journal_entry_id    UUID REFERENCES journal_entries(id),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (project_id, number)
);

-- ================================================================
-- MATERIALIZED VIEWS (PERFORMANCE)
-- ================================================================

-- Saldos de cuentas por período (base de Estados Financieros)
CREATE MATERIALIZED VIEW mv_account_period_balances AS
SELECT
  jel.company_id,
  jel.period_id,
  jel.account_id,
  a.account_type,
  a.nature,
  SUM(jel.debit)  AS total_debit,
  SUM(jel.credit) AS total_credit,
  CASE
    WHEN a.nature = 'DEBIT'  THEN SUM(jel.debit) - SUM(jel.credit)
    WHEN a.nature = 'CREDIT' THEN SUM(jel.credit) - SUM(jel.debit)
  END AS balance
FROM journal_entry_lines jel
JOIN journal_entries je ON je.id = jel.journal_entry_id AND je.status = 'POSTED'
JOIN accounts a ON a.id = jel.account_id
GROUP BY jel.company_id, jel.period_id, jel.account_id, a.account_type, a.nature;

CREATE UNIQUE INDEX ON mv_account_period_balances(company_id, period_id, account_id);

-- Resultado por proyecto (base del informe de rentabilidad)
CREATE MATERIALIZED VIEW mv_project_results AS
SELECT
  jel.company_id,
  jel.project_id,
  a.account_type,
  SUM(jel.debit)  AS total_debit,
  SUM(jel.credit) AS total_credit
FROM journal_entry_lines jel
JOIN journal_entries je ON je.id = jel.journal_entry_id AND je.status = 'POSTED'
JOIN accounts a ON a.id = jel.account_id
WHERE jel.project_id IS NOT NULL
GROUP BY jel.company_id, jel.project_id, a.account_type;

-- Refresh strategy:
-- mv_account_period_balances: refresh al postear cada asiento (CONCURRENTLY para no bloquear)
-- mv_project_results: refresh al postear asientos con project_id, o on-demand
```

---

## Estrategia de Índices — Resumen

```
Tabla                    | Índices clave
─────────────────────────┼─────────────────────────────────────────
accounts                 | (company_id, is_active), (parent_id)
accounting_periods       | (company_id, status), (company_id, year, month)
journal_entries          | (company_id, period_id, status) ← EL MÁS IMPORTANTE
                         | (company_id, accounting_date)
                         | (company_id, origin_module, origin_document_id)
journal_entry_lines      | (journal_entry_id)
                         | (company_id, account_id)
                         | (company_id, period_id)
                         | (project_id) WHERE NOT NULL
                         | (cost_center_id) WHERE NOT NULL
                         | (account_id, period_id, company_id) ← para libro mayor
projects                 | (company_id, status)
payment_certificates     | (project_id, number)
```

---

## Notas sobre tipos de datos

```
NUMERIC(18, 2)  → Para montos en CLP (sin decimales reales, pero preparado)
NUMERIC(12, 6)  → Para tipos de cambio
NUMERIC(5, 2)   → Para porcentajes (0.00 - 100.00)
UUID            → Todos los IDs (gen_random_uuid())
TIMESTAMPTZ     → Timestamps siempre con timezone
DATE            → Fechas contables (sin hora)
VARCHAR         → Strings con límite definido
TEXT            → Strings largos (glosas, notas)
CHAR(3)         → Monedas (CLP, USD, EUR)
INET            → IPs para auditoría
BOOLEAN         → Flags
SMALLINT        → Números pequeños (año, mes, nivel)
```
