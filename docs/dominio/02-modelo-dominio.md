# Modelo de Dominio — ERP Chileno

## Bounded Contexts y sus responsabilidades

```
┌─────────────────────────────────────────────────────────────────┐
│  IDENTITY & ACCESS MANAGEMENT (IAM)                             │
│  Usuarios, roles, permisos, tenants, empresas, sucursales       │
│  → No genera asientos contables                                  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  CORE ACCOUNTING                                                 │
│  Plan de cuentas, asientos, libro diario/mayor, períodos,       │
│  centros de costo, estados financieros, auditoría               │
│  → ES el corazón. Otros módulos le hablan a él.                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  PROJECTS & WORKS (Proyectos/Obras)                             │
│  Obras, presupuestos, costeo, HH, subcontratos, estados pago    │
│  → Genera eventos → Accounting postea asientos de costo/ingreso │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  PURCHASES (Compras)                                             │
│  OC, recepción, proveedores, IVA crédito                        │
│  → Genera eventos → Accounting postea: gasto/activo + IVA + pvdr│
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  SALES (Ventas)                                                  │
│  Cotización, OV, factura, cliente, estados de pago              │
│  → Genera eventos → Accounting postea: cliente + ingreso + IVA  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  TREASURY (Tesorería/Bancos)                                     │
│  Cuentas banco, pagos, cobros, conciliación                     │
│  → Genera eventos → Accounting postea: banco + proveedor/cliente│
└─────────────────────────────────────────────────────────────────┘
```

---

## Entidades del Dominio

### Bounded Context: IAM

```
Tenant
├── id: UUID
├── slug: string              "lcr-construccion"
├── plan: PlanType            FREE | STARTER | PROFESSIONAL | ENTERPRISE
├── status: TenantStatus      ACTIVE | SUSPENDED | TRIAL
└── createdAt: DateTime

Company (Empresa)             ← puede haber múltiples por tenant
├── id: UUID
├── tenantId: UUID
├── rut: RUT                  Value Object (valida formato y dígito verificador)
├── businessName: string      "LCR Construcción EIRL"
├── tradeName?: string
├── address: Address          Value Object
├── industry: IndustryType    CONSTRUCTION | COMMERCE | SERVICES | ...
├── template: string          "construccion" | "comercio" | ...
├── taxRegime: TaxRegime      GENERAL | SIMPLIFICADO | SIN_INICIO
├── currency: Currency        CLP (default)
├── status: CompanyStatus     ACTIVE | INACTIVE
└── branches: Branch[]

Branch (Sucursal)
├── id: UUID
├── companyId: UUID
├── name: string
├── address: Address
└── isHeadquarters: boolean

User
├── id: UUID
├── email: Email              Value Object (lowercase, validado)
├── name: string
├── hashedPassword: string
└── globalRole: GlobalRole    SUPERADMIN | USER

UserCompanyRole               ← un usuario puede tener distintos roles por empresa
├── userId: UUID
├── companyId: UUID
├── role: CompanyRole         (ver doc seguridad)
└── branchId?: UUID           si está restringido a una sucursal
```

---

### Bounded Context: Core Accounting

```
Account (Cuenta Contable)
├── id: UUID
├── companyId: UUID
├── code: string              "1.1.01.001" (configurable, no hardcoded)
├── name: string              "Caja"
├── fullName: string          "Activo > Corriente > Disponible > Caja"
├── accountType: AccountType  ASSET | LIABILITY | EQUITY | INCOME | EXPENSE | COST
├── nature: AccountNature     DEBIT | CREDIT
├── level: number             1-5 (jerarquía)
├── isGroup: boolean          agrupadora = no recibe imputaciones
├── isActive: boolean
├── parentId?: UUID           cuenta padre (jerarquía árbol)
├── taxCode?: string          código SII (para libro IVA, F29)
├── ifrsClass?: string        clasificación IFRS PYMES
└── notes?: string

AccountingPeriod (Período Contable)
├── id: UUID
├── companyId: UUID
├── year: number
├── month: number             1-12
├── name: string              "Enero 2024"
├── startDate: Date
├── endDate: Date
├── status: PeriodStatus      OPENING | OPEN | CLOSED | LOCKED
├── openedAt?: DateTime
├── openedBy?: UUID
├── closedAt?: DateTime
├── closedBy?: UUID
└── lockedAt?: DateTime

JournalEntry (Asiento Contable)     ← AGGREGATE ROOT
├── id: UUID
├── companyId: UUID
├── branchId?: UUID
├── correlative: number             auto-incremental por empresa
├── entryType: EntryType            MANUAL | AUTOMATIC | OPENING | CLOSING | REVERSAL
├── accountingDate: Date            fecha contable (debe estar en período abierto)
├── documentDate?: Date             fecha del documento de origen
├── description: string             glosa del asiento
├── status: EntryStatus             DRAFT | POSTED | REVERSED
├── originModule: string            "PURCHASES" | "SALES" | "TREASURY" | "PAYROLL" | "MANUAL"
├── originDocumentId?: string       ID del documento en el módulo de origen
├── originDocumentType?: string     "PURCHASE_ORDER" | "INVOICE" | "PAYMENT"
├── reversalOfEntryId?: UUID        si es reversión, apunta al original
├── reversedByEntryId?: UUID        si fue revertido, apunta al de reversión
├── lines: JournalEntryLine[]       mínimo 2 líneas
└── audit: AuditInfo

JournalEntryLine (Línea de Asiento)
├── id: UUID
├── journalEntryId: UUID
├── lineNumber: number              orden dentro del asiento
├── accountId: UUID
├── debit: Decimal                  0 o positivo (nunca negativo)
├── credit: Decimal                 0 o positivo (nunca negativo)
├── costCenterId?: UUID
├── projectId?: UUID
├── description?: string            glosa de la línea
├── currency: string                "CLP" (futuro: USD, EUR)
├── exchangeRate: Decimal           1.0 para CLP
└── externalReference?: string      RUT proveedor, N° factura, etc.

CostCenter (Centro de Costo)
├── id: UUID
├── companyId: UUID
├── code: string
├── name: string
├── type: CostCenterType           ADMINISTRATIVE | OPERATIONAL | PROJECT
├── isActive: boolean
└── parentId?: UUID

-- INVARIANTES DEL AGGREGATE JournalEntry:
-- 1. SUM(debit) = SUM(credit) — no se puede postear si hay descuadre
-- 2. accountingDate debe caer en un período OPEN
-- 3. Todas las cuentas usadas deben estar activas y ser imputables (isGroup=false)
-- 4. Una vez POSTED, no se puede modificar ni eliminar, solo reversar
-- 5. Un REVERSAL crea un asiento espejo con signo invertido y referencia al original
-- 6. DRAFT puede editarse y eliminarse
```

---

### Bounded Context: Projects & Works

```
Project (Proyecto/Obra)
├── id: UUID
├── companyId: UUID
├── code: string              "OBR-2024-001"
├── name: string              "Mantención Industrial Planta Norte"
├── projectType: ProjectType  OBRA_CIVIL | MONTAJE | ESTRUCTURA_METALICA | MANTENCION | LICITACION | OTRO
├── contractType: ContractType PRIVATE | SERVIU | MUNICIPALITY | MINING | OTHER
├── clientId?: UUID           si está en el módulo de clientes
├── clientName: string        nombre del cliente
├── clientRut?: RUT
├── contractAmount: Money     valor total del contrato
├── budget: Budget            presupuesto detallado
├── startDate: Date
├── estimatedEndDate: Date
├── actualEndDate?: Date
├── status: ProjectStatus     PLANNING | ACTIVE | PAUSED | COMPLETED | CANCELLED
├── completionPercent: number 0-100
├── costCenterId?: UUID       centro de costo asignado a esta obra
└── worksite: Worksite        dirección/ubicación de la obra

Budget (Presupuesto de Obra)
├── items: BudgetItem[]
│   ├── category: CostCategory  MOD | MATERIALS | SUBCONTRACTS | EQUIPMENT | OVERHEAD
│   ├── description: string
│   ├── quantity: Decimal
│   ├── unit: string
│   ├── unitCost: Money
│   └── totalCost: Money
└── totalBudget: Money

PaymentCertificate (Estado de Pago)     ← específico construcción chilena
├── id: UUID
├── projectId: UUID
├── number: number
├── period: string             "Enero 2024"
├── grossAmount: Money         monto bruto del estado de pago
├── retentionPercent: Decimal  % retención garantía (típico 5-10%)
├── retentionAmount: Money
├── netAmount: Money           bruto - retención
├── status: PaymentCertStatus  DRAFT | SUBMITTED | APPROVED | PAID
└── invoiceId?: UUID           factura asociada

-- Domain Events emitidos por Projects:
-- ProjectCostIncurred    → Accounting postea costo en cuenta de la obra
-- PaymentCertApproved    → Accounting reconoce ingreso (% terminación IFRS)
-- ProjectCompleted       → Accounting cierra costeo de la obra
```

---

## Value Objects Críticos

```typescript
// RUT chileno — validación del dígito verificador
class RUT {
  private constructor(
    readonly value: string  // "76.123.456-7"
  ) {}

  static create(raw: string): Result<RUT> {
    const cleaned = raw.replace(/[.\-]/g, '');
    if (!RUT.isValid(cleaned)) return Result.fail('RUT inválido');
    return Result.ok(new RUT(RUT.format(cleaned)));
  }

  private static isValid(cleaned: string): boolean {
    // algoritmo módulo 11 del SII
  }
}

// Money — nunca usar float para plata
class Money {
  private constructor(
    readonly amount: Decimal,   // usando decimal.js
    readonly currency: string   // "CLP"
  ) {}

  add(other: Money): Money { ... }
  subtract(other: Money): Money { ... }
  multiply(factor: Decimal): Money { ... }
  isZero(): boolean { ... }
  isPositive(): boolean { ... }
}

// TaxPeriod
class TaxPeriod {
  private constructor(
    readonly year: number,
    readonly month: number  // 1-12
  ) {}

  static fromDate(date: Date): TaxPeriod { ... }
  next(): TaxPeriod { ... }
  previous(): TaxPeriod { ... }
  toString(): string { return `${this.year}-${String(this.month).padStart(2,'0')}`; }
}

// AccountCode — validación de estructura jerárquica
class AccountCode {
  // Valida formato: X, X.X, X.X.XX, X.X.XX.XXX
  // Infiere el nivel automáticamente
  static create(code: string): Result<AccountCode> { ... }
  get level(): number { ... }
  get parent(): AccountCode | null { ... }
}
```

---

## Reglas de Negocio Críticas

### Contabilidad (invariantes duros)
1. **Partida doble estricta:** `sum(debit) === sum(credit)` en todo asiento — error si se viola
2. **Período válido:** `accountingDate` debe estar en un período `OPEN` — error si está CLOSED/LOCKED
3. **Cuenta imputable:** Solo cuentas con `isGroup = false` e `isActive = true` reciben imputaciones
4. **No borrar asientos:** Los asientos `POSTED` son inmutables — solo se pueden reversar
5. **Reversión:** Crea asiento espejo que suma cero neto — la historia contable queda intacta
6. **Correlativo:** Auto-incremental por empresa, no se reutiliza aunque se borren drafts

### Períodos (reglas de flujo)
1. Solo puede haber un período en estado `OPEN` o `OPENING` por empresa a la vez (mismo mes)
2. Para abrir el período N+1, el período N debe estar `CLOSED` (o por parámetro se permite solape)
3. `LOCKED` es irreversible desde la UI — requiere rol `SUPERADMIN` para desbloquear
4. El cierre mensual genera asiento de cierre de resultado automático (configurable)

### Proyectos (construcción chilena)
1. Un proyecto debe tener presupuesto aprobado antes de registrar costos reales
2. Los estados de pago deben tener correlativo secuencial por proyecto
3. La retención de garantía se libera automáticamente al `ProjectCompleted + plazo garantía`
4. El reconocimiento de ingresos sigue IFRS % terminación: `ingresos = contrato × % avance`

### Tributario Chile
1. IVA crédito fiscal solo se registra en compras con factura válida de proveedor chileno
2. IVA débito fiscal se genera al emitir factura/boleta (fecha de emisión)
3. PPM (Pagos Provisorios Mensuales) = 1% de ingresos netos (tasa general PYME)
4. Las retenciones de garantía no generan IVA hasta que se liberen
