# Seguridad y Control de Acceso (RBAC)

## Modelo de Autenticación

```
JWT Access Token (15 min)
├── sub: userId
├── tenantId: "tenant_lcr"
├── companyId: UUID
├── role: "CONTADOR"
├── permissions: ["accounting:read", "accounting:post", ...]
└── exp: timestamp

JWT Refresh Token (7 días, rotación)
├── Almacenado en HttpOnly cookie (no localStorage)
├── Rotado en cada uso (refresh token rotation)
└── Lista negra en DB si el usuario cierra sesión
```

### Por qué HttpOnly cookie para refresh token
- localStorage es accesible por JS → vulnerable a XSS
- HttpOnly cookie no es accesible por JS → inmune a XSS
- SameSite=Strict previene CSRF

---

## Roles del Sistema

```
GLOBAL ROLES (cross-tenant)
└── SUPERADMIN → acceso total al sistema SaaS, soporte, onboarding

COMPANY ROLES (dentro de una empresa)
├── OWNER          → dueño de la empresa, todos los permisos
├── ADMIN          → administrador, casi todos los permisos excepto billing
├── ACCOUNTANT     → contador, acceso total a módulo contable
├── FINANCE        → finanzas, compras, ventas, bancos
├── PURCHASES      → solo módulo compras
├── SALES          → solo módulo ventas
├── PROJECT_MANAGER→ proyectos/obras y sus costos
├── SUPERVISOR     → ver costos de su obra asignada, sin editar
├── AUDITOR        → solo lectura de todo, incluido auditoría
└── VIEWER         → solo lectura de reportes
```

---

## Matriz de Permisos

```
Módulo/Acción              | OWNER | ADMIN | ACCTNT | FINANCE | PURCH | SALES | PM   | SUPV | AUDIT | VIEW
────────────────────────────┼───────┼───────┼────────┼─────────┼───────┼───────┼──────┼──────┼───────┼─────
CONTABILIDAD
  Ver asientos              |   ✓   |   ✓   |   ✓    |   ✓     |   -   |   -   |  -   |  -   |   ✓   |  -
  Crear asiento manual      |   ✓   |   ✓   |   ✓    |   -     |   -   |   -   |  -   |  -   |   -   |  -
  Reversar asiento          |   ✓   |   ✓   |   ✓    |   -     |   -   |   -   |  -   |  -   |   -   |  -
  Gestionar períodos        |   ✓   |   ✓   |   ✓    |   -     |   -   |   -   |  -   |  -   |   -   |  -
  Cerrar período            |   ✓   |   ✓   |   ✓    |   -     |   -   |   -   |  -   |  -   |   -   |  -
  Reabrir período           |   ✓   |   -   |   -    |   -     |   -   |   -   |  -   |  -   |   -   |  -
  Editar plan de cuentas    |   ✓   |   ✓   |   ✓    |   -     |   -   |   -   |  -   |  -   |   -   |  -
REPORTES FINANCIEROS
  Balance General           |   ✓   |   ✓   |   ✓    |   ✓     |   -   |   -   |  -   |  -   |   ✓   |  ✓
  Estado Resultados         |   ✓   |   ✓   |   ✓    |   ✓     |   -   |   -   |  -   |  -   |   ✓   |  ✓
  Libro Diario              |   ✓   |   ✓   |   ✓    |   ✓     |   -   |   -   |  -   |  -   |   ✓   |  -
  Resultado por Obra        |   ✓   |   ✓   |   ✓    |   ✓     |   -   |   -   |  ✓   |  ✓   |   ✓   |  -
COMPRAS
  Ver órdenes de compra     |   ✓   |   ✓   |   ✓    |   ✓     |   ✓   |   -   |  ✓   |  -   |   ✓   |  -
  Crear orden de compra     |   ✓   |   ✓   |   -    |   ✓     |   ✓   |   -   |  ✓   |  -   |   -   |  -
  Aprobar orden de compra   |   ✓   |   ✓   |   -    |   ✓     |   -   |   -   |  -   |  -   |   -   |  -
  Registrar factura         |   ✓   |   ✓   |   ✓    |   ✓     |   ✓   |   -   |  -   |  -   |   -   |  -
PROYECTOS
  Ver todos los proyectos   |   ✓   |   ✓   |   ✓    |   ✓     |   -   |   -   |  ✓   |  ✓*  |   ✓   |  -
  Crear proyecto            |   ✓   |   ✓   |   -    |   -     |   -   |   -   |  ✓   |  -   |   -   |  -
  Registrar costo obra      |   ✓   |   ✓   |   ✓    |   ✓     |   ✓   |   -   |  ✓   |  -   |   -   |  -
  Aprobar estado de pago    |   ✓   |   ✓   |   -    |   ✓     |   -   |   ✓   |  ✓   |  -   |   -   |  -
CONFIGURACIÓN
  Gestionar usuarios        |   ✓   |   ✓   |   -    |   -     |   -   |   -   |  -   |  -   |   -   |  -
  Configurar empresa        |   ✓   |   ✓   |   -    |   -     |   -   |   -   |  -   |  -   |   -   |  -

*SUPERVISOR solo ve los proyectos a los que está asignado
```

---

## Restricciones por Sucursal

```
Un usuario puede estar restringido a una sucursal específica:

UserCompanyRole.branchId = UUID de la sucursal
→ Solo ve documentos de esa sucursal
→ Solo puede crear documentos en esa sucursal
→ Reportes filtrados por su sucursal

Si branchId = NULL → acceso a todas las sucursales
```

---

## Auditoría de Seguridad

```sql
-- Log inmutable de acciones críticas
CREATE TABLE audit_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id   UUID,
  user_id      UUID NOT NULL,
  user_email   VARCHAR(255) NOT NULL,  -- snapshot
  action       VARCHAR(100) NOT NULL,  -- "JOURNAL_ENTRY_POSTED", "PERIOD_CLOSED", etc.
  resource     VARCHAR(50),            -- "journal_entries"
  resource_id  UUID,
  old_data     JSONB,                  -- estado anterior
  new_data     JSONB,                  -- estado nuevo
  ip_address   INET,
  user_agent   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Nunca se puede UPDATE ni DELETE esta tabla
-- Usar append-only policy
-- Retención: mínimo 7 años (norma tributaria chilena)
```

### Eventos que generan audit log
```
JOURNAL_ENTRY_POSTED      ← toda contabilización
JOURNAL_ENTRY_REVERSED    ← toda reversión
PERIOD_CLOSED             ← cierre de período
PERIOD_REOPENED           ← reapertura (crítico)
ACCOUNT_DEACTIVATED       ← inactivar cuenta
USER_ROLE_CHANGED         ← cambio de permisos
LOGIN_SUCCESS             ← acceso al sistema
LOGIN_FAILED              ← intento fallido
FINANCIAL_REPORT_VIEWED   ← quién ve qué reportes
```

---

## Seguridad de API

```
Headers obligatorios:
├── Authorization: Bearer {access_token}
├── X-Company-Id: {companyId}   ← validado contra el JWT
└── X-Request-Id: {uuid}        ← para correlación de logs

Rate limiting:
├── 100 req/min por usuario en endpoints normales
├── 10 req/min en endpoints de reportes pesados
└── 5 req/min en endpoints de cierre de período

Validaciones:
├── Todos los inputs validados con class-validator
├── SQL injection: imposible con Prisma parametrized queries
├── XSS: sanitización en frontend + CSP headers
├── CORS: solo orígenes permitidos explícitamente
└── Helmet.js para headers de seguridad HTTP
```
