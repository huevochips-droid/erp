# Arquitectura General — ERP Chileno SaaS

## Visión Técnica

Un **Modular Monolith** bien estructurado, no microservicios.
Razón: microservicios para MYPE/PYME SaaS en fase temprana = sobreingeniería costosa.
El monolito modular permite limpiar las fronteras de dominio hoy y extraer servicios mañana si el negocio lo exige.

---

## Decisiones Arquitectónicas (ADRs)

### ADR-001: Modular Monolith sobre Microservicios

**Decisión:** Modular Monolith en NestJS.

**Por qué no microservicios:**
- Un startup SaaS con decenas de clientes no necesita Kubernetes
- Latencia de red entre servicios introduce complejidad innecesaria
- Operaciones (DevOps) son más caras con múltiples servicios
- Un módulo mal cortado en microservicio = deuda técnica permanente
- NestJS Modules son los bounded contexts — fronteras limpias sin red

**Cuándo migrar:** Cuando el volumen de transacciones o los equipos de desarrollo lo justifiquen (>50 devs o >100k transacciones/día por módulo).

**Frontera de migración:** Cada NestJS Module ya es un candidato a microservicio. La extracción será quirúrgica.

---

### ADR-002: PostgreSQL como única base de datos

**Decisión:** PostgreSQL 15+. Sin Redis en fase 1.

**Por qué:**
- PostgreSQL soporta multitenancy via schemas sin costo adicional
- Transacciones ACID críticas para contabilidad
- Full-text search nativo (reemplaza Elasticsearch básico)
- JSON/JSONB para metadata flexible
- Materialized views para estados financieros sin ORM complejo
- Row Level Security (RLS) como capa extra de seguridad

**Redis:** Añadir en Fase 2 solo para sesiones/cache de reportes pesados.

---

### ADR-003: Schema-per-tenant para Multitenancy

**Decisión:** Cada empresa cliente = un PostgreSQL Schema.

**Comparación:**

| Estrategia        | Costo | Seguridad | Complejidad | Portabilidad |
|-------------------|-------|-----------|-------------|--------------|
| Shared DB + row   | ★★★★★ | ★★★       | ★★          | ★★           |
| Schema per tenant | ★★★★  | ★★★★★     | ★★★         | ★★★★★        |
| DB per tenant     | ★★    | ★★★★★     | ★★★★        | ★★★★★        |

**Schema per tenant gana porque:**
- Aislamiento lógico completo sin costo de base de datos separada
- Backup/restore por empresa es trivial (`pg_dump schema`)
- Migrar un cliente a DB propia en el futuro es sencillo
- Índices y queries no se mezclan entre clientes (no hay `WHERE company_id = ?` en todas las tablas)
- Auditorías y cumplimiento legal por cliente
- Un servidor PostgreSQL soporta cientos de schemas sin degradación

**Implementación:**
```
public schema          → tenants, planes, suscripciones, usuarios globales
tenant_lcr schema      → toda la data de LCR Construcción
tenant_empresa2 schema → toda la data de Empresa 2
```

**Routing:** Middleware NestJS lee el JWT → extrae tenant_id → setea `search_path = tenant_xxx` antes de cada request.

---

### ADR-004: Clean Architecture + DDD (light)

**Decisión:** Clean Architecture con DDD táctico (sin event sourcing completo).

**Capas por módulo:**
```
modules/accounting/
├── domain/              # Entidades, Value Objects, Domain Events, interfaces repo
│   ├── entities/
│   ├── value-objects/
│   ├── events/
│   └── repositories/    # Interfaces (ports)
├── application/         # Use cases, Commands, Queries, DTOs
│   ├── commands/
│   ├── queries/
│   └── dtos/
└── infrastructure/      # Prisma, HTTP controllers, mappers
    ├── prisma/           # Repositorios concretos (adapters)
    └── http/             # Controllers, guards, pipes
```

**Regla de dependencia:** Domain no importa nada de Application ni Infrastructure. Application no importa Infrastructure.

**DDD táctico que SÍ usamos:**
- Entities con identidad
- Value Objects inmutables (Money, RUT, TaxPeriod)
- Domain Events para notificar cambios cross-módulo
- Repositories como interfaces (inversión dependencia)
- Application Services (Use Cases) como orquestadores

**DDD que NO usamos aún (evitar sobreingeniería):**
- Event Sourcing completo
- Aggregates complejos con versioning
- CQRS completo con read/write databases separadas (fase 2 si escala)

---

### ADR-005: Domain Events + Event Bus (sin cola de mensajes externa)

**Decisión:** Event Bus en memoria (NestJS EventEmitter2) en Fase 1.
Migrar a RabbitMQ/Kafka solo si necesitamos procesamiento asíncrono real.

**Patrón:**
```
CompraCreada (evento) →
  AccountingModule escucha →
    AccountingPostingService.post(asientoCompra)
```

**Outbox Pattern (Fase 2):** Si necesitamos garantías de entrega (email, DTE, webhooks), añadir tabla `outbox_events` + worker.

---

### ADR-006: CQRS Parcial para Reportes

**Decisión:** Separar queries de reportes de las mutaciones del dominio.

**No es CQRS con bases de datos separadas** — es simplemente:
- Commands: usan repositorios del dominio (Prisma)
- Queries de reporte: usan SQL directo o Materialized Views

**Por qué:** El Libro Mayor, Estados Financieros, Rentabilidad por Obra son consultas analíticas complejas. Mezclarlas con el ORM del dominio es un error de diseño.

**Implementación:**
```typescript
// Query Service va directo a SQL
class FinancialStatementQueryService {
  async getBalanceSheet(companyId, periodId): Promise<BalanceSheet> {
    return this.prisma.$queryRaw`
      SELECT ... FROM account_balances_mv WHERE ...
    `;
  }
}
```

---

## Módulos del Sistema (Bounded Contexts)

```
┌─────────────────────────────────────────────────────────────┐
│                    SHARED KERNEL                             │
│  Auth │ Tenant │ Audit │ Events │ Currency │ Notifications   │
└─────────────────────────────────────────────────────────────┘

┌──────────────────────────────────┐
│     CORE ACCOUNTING ENGINE        │  ← CORAZÓN DEL ERP
│  Plan Cuentas │ Asientos          │
│  Libro Diario │ Libro Mayor       │
│  Períodos     │ Estados Financ.   │
│  Centros Costo│ Auditoría         │
└──────────────┬───────────────────┘
               │ AccountingPostingService
               │ (contrato único de integración)
               ▼
┌──────────────────────────────────────────────────────────┐
│                  MÓDULOS OPERACIONALES                    │
│                                                          │
│  PROYECTOS/OBRAS    COMPRAS        VENTAS                │
│  ─────────────────  ─────────────  ──────────────────    │
│  Obras              Órdenes compra Cotizaciones          │
│  Presupuestos       Recepciones    Pedidos                │
│  Costeo obra        Proveedores    Clientes               │
│  Estados pago       IVA crédito    Estados pago           │
│  Subcontratos       Retenciones    Retenciones garantía   │
│                                                          │
│  TESORERÍA          INVENTARIO     REMUNERACIONES         │
│  ─────────────────  ─────────────  ──────────────────    │
│  Cuentas banco      Stock          Liquidaciones          │
│  Conciliación       Movimientos    AFP/Isapre             │
│  Pagos              Valorizac.     Finiquitos             │
│  Flujo caja                                              │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│                  MÓDULOS FUTUROS (Fase 4+)               │
│  DTE/SII │ CRM │ Analytics │ Mobile App │ Marketplace    │
└──────────────────────────────────────────────────────────┘
```

---

## Flujo de una Transacción

```
Usuario crea una COMPRA
         │
         ▼
PurchaseModule.createPurchase()
  → Valida datos de negocio
  → Persiste Orden de Compra
  → Emite DomainEvent: PurchasePosted
         │
         ▼
AccountingModule escucha PurchasePosted
  → AccountingPostingService.post({
      module: 'PURCHASES',
      lines: [
        { account: '5.1.02.001', debit: 100000 },  // Materiales
        { account: '1.1.04.001', debit: 19000  },  // IVA Crédito
        { account: '2.1.01.001', credit: 119000 }, // Proveedor
      ]
    })
  → Valida partida doble
  → Valida período abierto
  → Persiste JournalEntry
  → Actualiza saldos
```

El usuario nunca ve este proceso. Solo ve que "la compra fue registrada".

---

## Stack Técnico Definitivo

### Backend
```
NestJS 10+        Framework modular, decoradores, DI container
TypeScript 5+     Tipado estricto, interfaces de dominio
Prisma 5+         ORM + migraciones + schema management
PostgreSQL 15+    Base de datos principal
Passport.js       Estrategias de auth (JWT)
class-validator   Validación de DTOs
class-transformer Transformación de objetos
Swagger/OpenAPI   Documentación API automática
Jest + supertest  Testing unitario e integración
```

### Frontend
```
Next.js 14+       App Router, SSR, RSC
React 18+         UI components
TypeScript 5+     Tipado
Tailwind CSS 3+   Utility-first styling
shadcn/ui         Componentes accesibles y composables
React Query v5    Server state management, cache, mutations
Zustand           Client state (UI state, preferencias)
React Hook Form   Formularios performantes
Zod               Validación de esquemas compartida con backend
Framer Motion     Animaciones suaves (no exageradas)
Recharts          Gráficos financieros
```

### Infraestructura
```
Docker            Contenedores dev y prod
Docker Compose    Orquestación local
Nginx             Reverse proxy
GitHub Actions    CI/CD
```

---

## Principios de Performance

### Indexing Strategy
```sql
-- Todos los queries de contabilidad van por company + período
CREATE INDEX idx_je_company_period ON journal_entries(company_id, period_id, status);
CREATE INDEX idx_jel_account ON journal_entry_lines(account_id, journal_entry_id);
CREATE INDEX idx_jel_project ON journal_entry_lines(project_id) WHERE project_id IS NOT NULL;
CREATE INDEX idx_jel_cost_center ON journal_entry_lines(cost_center_id) WHERE cost_center_id IS NOT NULL;
```

### Materialized Views
```sql
-- Balance de cuentas por período (refresh en cierre de período)
CREATE MATERIALIZED VIEW mv_account_balances AS
SELECT
  account_id, company_id, period_id,
  SUM(debit) as total_debit,
  SUM(credit) as total_credit,
  SUM(debit) - SUM(credit) as balance
FROM journal_entry_lines jel
JOIN journal_entries je ON je.id = jel.journal_entry_id
WHERE je.status = 'POSTED'
GROUP BY account_id, company_id, period_id;

-- Resultado por proyecto (refresh diario o on-demand)
CREATE MATERIALIZED VIEW mv_project_results AS ...
```

### Sin sobreingeniería en Fase 1
- No Redis hasta que los reportes sean lentos
- No CQRS con DB separada hasta que el volumen lo justifique
- No cache distribuido hasta multiregión
