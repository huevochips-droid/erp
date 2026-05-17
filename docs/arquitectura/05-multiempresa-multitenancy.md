# Multiempresa y Multitenancy

## Dos conceptos distintos

```
MULTITENANCY (SaaS)
─────────────────────
Un solo servidor SaaS → múltiples clientes empresas (tenants).
Ejemplo: LCR paga su suscripción y usa el SaaS.
         Empresa Constructora 2 paga y usa el mismo SaaS.
         Cada una no ve los datos de la otra.

MULTIEMPRESA (dentro del tenant)
──────────────────────────────────
Un grupo empresarial puede tener varias RUT bajo el mismo contrato.
Ejemplo: Grupo LCR tiene:
  → LCR Construcción EIRL (RUT 76.xxx.xxx-x)
  → LCR Servicios SpA (RUT 77.xxx.xxx-x)
  → LCR Inmobiliaria Ltda (RUT 78.xxx.xxx-x)
  Todas en el mismo tenant, contabilidades separadas.
```

---

## Arquitectura de Multitenancy

### Routing del Tenant

```
REQUEST HTTP
     │
     ▼
JWT token → payload contiene tenantId + companyId + userId + role
     │
     ▼
TenantMiddleware (NestJS)
  → extrae tenantId del JWT
  → valida tenant activo en public.tenants
  → determina schema_name ("tenant_lcr")
  → SET search_path = tenant_lcr, public
     │
     ▼
Resto del request ejecuta queries
→ search_path ya está seteado
→ queries sin prefijo de schema funcionan en el tenant correcto
```

### Implementación del Middleware

```typescript
// TenantContext — almacenado en AsyncLocalStorage (no en request global)
// Esto es thread-safe y no hay riesgo de cross-tenant data leak

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const tenantId = req.user?.tenantId;
    const schemaName = this.resolveSchema(tenantId);
    TenantContext.run(schemaName, next);
  }
}

// En el PrismaService: intercepta todas las queries
// y setea search_path antes de cada transacción
```

### Aislamiento de datos

```
┌─────────────────────────────────────────────┐
│         PostgreSQL Server                    │
│                                              │
│  Schema: public                              │
│  ├── tenants                                 │
│  ├── global_users                            │
│  └── tenant_memberships                      │
│                                              │
│  Schema: tenant_lcr    ← LCR Construcción   │
│  ├── companies                               │
│  ├── accounts                                │
│  ├── journal_entries                         │
│  └── ...                                     │
│                                              │
│  Schema: tenant_emp2   ← Empresa 2           │
│  ├── companies                               │
│  ├── accounts                                │
│  ├── journal_entries                         │
│  └── ...                                     │
└─────────────────────────────────────────────┘
```

---

## Configuración por Empresa

Cada empresa dentro del tenant tiene configuración independiente:

```
CompanyConfig
├── Plan de cuentas propio (puede derivar de template)
├── Periodos contables independientes
├── Numeración de documentos independiente
├── Configuración tributaria (RUT, régimen, giro)
├── Usuarios y roles
├── Moneda funcional (CLP por defecto)
├── Logo y datos de presentación
├── Reglas contables propias (AccountingRules)
└── Dashboards y reportes configurados
```

---

## Consolidado Multi-Empresa (futuro)

Para grupos empresariales, preparar (pero no construir en Fase 1):

```
Consolidation Report
├── Seleccionar empresas del grupo
├── Eliminar transacciones intercompany
├── Sumar estados financieros
└── Generar balance consolidado

Nota: Esto requiere identificar cuentas "correspondientes" entre empresas.
El plan de cuentas estandarizado facilita esto.
```

---

## Escalabilidad del Modelo Schema-per-Tenant

```
Límites prácticos (PostgreSQL 15+):
├── Schemas por DB: sin límite práctico (miles)
├── Tablas por schema: sin límite práctico
├── Rows por tabla: miles de millones
└── Tamaño: limitado por disco

Estimación para un ERP MYPE:
├── ~1.000 asientos/mes por empresa activa (promedio)
├── 500 empresas activas = 500.000 asientos/mes = 6M/año
└── PostgreSQL maneja esto sin esfuerzo en hardware modesto

Cuándo escalar:
├── >10.000 empresas activas → evaluar DB per tenant para enterprise
├── >100M rows en journal_entry_lines → partitioning por período
└── Reportes lentos → read replica dedicada
```

---

## Onboarding de Nuevo Tenant

```
POST /api/onboarding/register
{
  "company": { "rut": "76.123.456-7", "name": "LCR Construcción EIRL" },
  "industry": "CONSTRUCTION",
  "owner": { "name": "...", "email": "...", "password": "..." }
}

Proceso:
1. Crear registro en public.tenants
2. Crear schema: CREATE SCHEMA tenant_lcr
3. Ejecutar migraciones del schema (Prisma migrate)
4. Seed del template de industria:
   - Plan de cuentas de construcción
   - Reglas contables
   - Centros de costo base
   - Período contable inicial
5. Crear usuario owner
6. Crear company record
7. Enviar email de bienvenida
8. Responder con JWT listo para usar

Tiempo estimado: <5 segundos
```

---

## Backup y Portabilidad

```bash
# Backup de un tenant específico
pg_dump -n tenant_lcr erp_production > lcr_backup_2024.sql

# Migrar LCR a su propia DB (upgrade a plan enterprise)
pg_restore --schema=tenant_lcr lcr_backup_2024.sql -d lcr_dedicated_db

# Esto es imposible con row-level tenancy — es la ventaja del schema approach
```
