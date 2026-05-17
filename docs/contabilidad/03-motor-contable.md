# Motor Contable Core — Diseño Detallado

## Filosofía

El motor contable es el único componente del ERP que NO puede fallar, NO puede tener bugs de lógica
y NO puede tener atajos.

La contabilidad es la fuente de verdad. Todo lo demás son operaciones que eventualmente se reflejan
en ella.

---

## AccountingPostingService — El Contrato Central

Este es el servicio que TODOS los módulos operativos usan para contabilizar.
Es el único punto de entrada a la contabilidad desde afuera del módulo contable.

```
Interface: AccountingPostingService

post(request: PostingRequest): Promise<JournalEntry>
reverse(entryId: UUID, reason: string): Promise<JournalEntry>
```

### Estructura de PostingRequest

```
PostingRequest
├── tenantId: string              identificador del tenant
├── companyId: UUID               empresa donde se contabiliza
├── branchId?: UUID               sucursal (opcional)
├── accountingDate: Date          fecha contable — DEBE estar en período abierto
├── documentDate?: Date           fecha del documento de origen
├── description: string           glosa principal del asiento
├── originModule: string          "PURCHASES" | "SALES" | "TREASURY" | "PAYROLL" | "MANUAL"
├── originDocumentId: string      ID del documento en su módulo
├── originDocumentType: string    "PURCHASE_INVOICE" | "SALE_INVOICE" | "PAYMENT" | ...
├── lines: PostingLine[]
└── metadata?: Record             datos adicionales para auditoría

PostingLine
├── accountCode: string           código de cuenta (ej: "1.1.04.001")
├── debit?: Decimal               monto al debe (0 si es haber)
├── credit?: Decimal              monto al haber (0 si es debe)
├── costCenterId?: UUID
├── projectId?: UUID
├── description?: string          glosa de la línea
└── externalReference?: string    RUT proveedor, N° doc, etc.
```

### Proceso interno del AccountingPostingService

```
1. VALIDAR PERÍODO
   → buscar período del companyId para accountingDate
   → si status != OPEN → throw PeriodNotOpenException

2. VALIDAR CUENTAS
   → por cada línea, resolver account por (companyId, accountCode)
   → si no existe → throw AccountNotFoundException
   → si isGroup = true → throw CannotPostToGroupAccountException
   → si isActive = false → throw AccountInactiveException

3. VALIDAR PARTIDA DOBLE
   → totalDebit = sum(lines.debit)
   → totalCredit = sum(lines.credit)
   → si totalDebit !== totalCredit → throw ImbalancedEntryException
   → si totalDebit = 0 → throw EmptyEntryException

4. GENERAR CORRELATIVO
   → SELECT nextval para la empresa (atómico, no hay gaps visibles)

5. PERSISTIR
   → INSERT journal_entries
   → INSERT journal_entry_lines (batch)
   → status = POSTED (no pasa por DRAFT en contabilizaciones automáticas)

6. EMITIR EVENTO
   → JournalEntryPosted { entryId, companyId, module, amount }

7. RETORNAR JournalEntry completo
```

### Proceso de Reversión

```
reverse(entryId, reason):

1. Buscar entry original → debe existir y estar en status POSTED
2. Verificar que no tenga ya un reversal (reversedByEntryId is null)
3. Verificar que el período de la reversión esté OPEN
   (puede ser el mismo período u otro posterior — configurable)
4. Crear nuevo JournalEntry con:
   → entryType = REVERSAL
   → reversalOfEntryId = entryId original
   → description = "Reversión: " + reason
   → lines: mismas cuentas con debit/credit intercambiados
5. Marcar original como reversed:
   → reversedByEntryId = nuevo entryId
6. Persistir ambas actualizaciones en una transacción
```

---

## Plantillas de Asientos por Módulo

Estas plantillas son la "lógica de negocio contable" del sistema.
Son configurables por empresa vía `AccountingRule` (no hardcoded).

### Compras — Factura de Proveedor con IVA

```
DEBE  5.1.02.001  Materiales de Construcción       $100.000   proyecto: OBR-001
DEBE  1.1.04.001  IVA Crédito Fiscal                $ 19.000
HABER 2.1.01.001  Proveedores Materiales           $119.000
────────────────────────────────────────────────────────────
                                         Total:    $119.000 = $119.000 ✓
```

### Compras — Factura de Subcontratista (retención)

```
DEBE  5.1.03.001  Subcontratos Obra Civil           $200.000   proyecto: OBR-001
DEBE  1.1.04.001  IVA Crédito Fiscal                $ 38.000
HABER 2.1.01.002  Subcontratistas                  $218.000   (bruto - retención)
HABER 2.1.04.002  Retenciones de Garantía por Pagar $ 20.000   (10% retención)
```

### Ventas — Factura Emitida (Estado de Pago)

```
DEBE  1.1.02.004  Estados de Pago por Cobrar        $595.000
HABER 4.1.01.001  Ingresos Contratos Construcción   $500.000   proyecto: OBR-001
HABER 2.1.03.001  IVA Débito Fiscal                 $ 95.000
```

### Pagos — Pago a Proveedor (banco)

```
DEBE  2.1.01.001  Proveedores Materiales            $119.000
HABER 1.1.01.002  Banco BCI Cuenta Corriente        $119.000
```

### Remuneraciones — Liquidación Sueldo

```
DEBE  5.1.01.001  Sueldos Obreros                   $500.000   proyecto: OBR-001
DEBE  6.1.01.001  Sueldos Administrativos           $200.000
HABER 2.1.02.001  Remuneraciones por Pagar          $560.000   (líquido)
HABER 2.1.02.002  AFP por Enterar                    $ 80.000   (7% trabajador + 1.5% SIS + ...)
HABER 2.1.02.003  Isapre/Fonasa por Enterar          $ 60.000
```

### Remuneraciones — Pago de Liquidación

```
DEBE  2.1.02.001  Remuneraciones por Pagar          $560.000
HABER 1.1.01.002  Banco BCI Cuenta Corriente        $560.000
```

---

## AccountingRule — El Motor de Automatización

```
AccountingRule
├── id: UUID
├── companyId: UUID
├── name: string              "Compra con IVA"
├── triggerModule: string     "PURCHASES"
├── triggerEvent: string      "INVOICE_WITH_IVA"
├── lines: RuleLine[]
└── isActive: boolean

RuleLine
├── lineNumber: number
├── accountCode: string        o accountRole: string ("IVA_CREDITO", "PROVEEDOR")
├── side: "DEBIT" | "CREDIT"
├── amountSource: AmountSource "TOTAL" | "NET" | "TAX" | "RETENTION" | "CUSTOM"
├── costCenterSource: string   "PROJECT" | "FIXED" | null
└── projectSource: string      "ORIGIN_PROJECT" | null
```

Esto permite que un contador configure sus propias reglas sin tocar código.
Las reglas base vienen pre-cargadas en el template de industria.

---

## Libro Mayor y Libro Diario

### Libro Diario (Journal)
```
Listado de todos los asientos en orden cronológico.

Filtros:
├── empresa
├── período (mes/año)
├── módulo origen
├── rango de fechas
├── cuenta específica
└── proyecto

Columnas:
├── Correlativo
├── Fecha
├── Glosa
├── Módulo
├── Documento
└── Total (debe = haber)
```

### Libro Mayor (Ledger)
```
Por cuenta contable: todos los movimientos y saldo acumulado.

Para cada cuenta seleccionada:
├── Saldo inicial (período anterior)
├── Por cada asiento que la mueve:
│   ├── Fecha, Correlativo, Glosa, Debe, Haber, Saldo
└── Saldo final

Filtros:
├── cuenta
├── período
├── proyecto
└── centro de costo
```

---

## Estados Financieros

### Balance General (Estado de Situación Financiera)

Generado dinámicamente desde la estructura del plan de cuentas.
No es hardcoded — sigue la jerarquía de las cuentas.

```
ACTIVOS
  Activo Corriente
    Disponible
      Caja                              $X
      Banco BCI                         $X
    Total Disponible                    $X
    Clientes
      Clientes Construcción Privado     $X
      Estados de Pago por Cobrar        $X
      Retenciones de Garantía           $X
    Total Clientes                      $X
    ...
  Total Activo Corriente                $X
  Activo No Corriente
    ...
  Total Activo No Corriente             $X
TOTAL ACTIVO                            $X

PASIVOS
  ...
TOTAL PASIVO                            $X

PATRIMONIO
  ...
TOTAL PATRIMONIO                        $X

TOTAL PASIVO + PATRIMONIO               $X  ← debe = TOTAL ACTIVO
```

**Regla:** Si `TOTAL ACTIVO ≠ TOTAL PASIVO + PATRIMONIO`, hay un error grave de contabilidad.
El sistema debe alertar inmediatamente (daily check automatizado).

### Estado de Resultados

```
INGRESOS OPERACIONALES
  Contratos Construcción Civiles        $X
  Contratos Montaje Industrial          $X
  ...
TOTAL INGRESOS OPERACIONALES            $X

COSTOS DE VENTA
  Mano de Obra Directa                  $X
  Materiales                            $X
  Subcontratos                          $X
  ...
TOTAL COSTOS DE VENTA                   $X

UTILIDAD BRUTA                          $X    (% margen bruto sobre ingresos)

GASTOS ADMINISTRACIÓN Y VENTAS
  Remuneraciones Administración         $X
  ...
TOTAL GASTOS                            $X

UTILIDAD OPERACIONAL                    $X

RESULTADOS NO OPERACIONALES
  Intereses Ganados                     $X
  Gastos Financieros                   ($X)
TOTAL NO OPERACIONAL                    $X

UTILIDAD ANTES DE IMPUESTO              $X
  Impuesto a la Renta (27%)            ($X)
UTILIDAD NETA                           $X
```

### Resultado por Obra (específico construcción)

```
Para cada Proyecto activo o completado:

PROYECTO: OBR-2024-001 — Mantención Industrial Planta Norte

  Contrato original:         $10.000.000
  % Avance:                        65%
  Ingresos reconocidos IFRS:  $6.500.000

  COSTOS REALES
    Mano de Obra:              $1.200.000
    Materiales:                $800.000
    Subcontratos:              $1.500.000
    Equipos:                   $300.000
    Costos de Faena:           $200.000
  TOTAL COSTOS:                $4.000.000

  RESULTADO BRUTO:             $2.500.000  (38.5% margen)

  PRESUPUESTO COSTOS:          $3.500.000
  DESVÍO:                      +$500.000 sobre presupuesto  ← ALERTA
```

---

## Períodos Contables — Flujo de Estados

```
OPENING ──► OPEN ──► CLOSED ──► LOCKED
              │                    │
              ◄── (reapertura      │ (solo SuperAdmin)
                   controlada)     │
                                   └── irreversible en UI normal
```

**Reglas de transición:**
- `OPENING → OPEN`: al registrar el primer asiento del período, o al confirmarlo
- `OPEN → CLOSED`: proceso de cierre mensual (validaciones + asiento de cierre)
- `CLOSED → OPEN`: requiere permiso especial `REOPEN_PERIOD` — queda log de auditoría
- `CLOSED → LOCKED`: acción manual del contador o cierre de año
- `LOCKED → *`: imposible en UI normal — solo via script de BD con autorización

**Proceso de Cierre Mensual:**
```
1. Verificar que todos los asientos del mes estén POSTED (no DRAFT)
2. Generar listado de pendientes al contador
3. Conciliar IVA débito vs crédito
4. Generar asiento de cierre provisional si se configura
5. Cambiar status del período a CLOSED
6. Notificar al administrador/contador
```

---

## Auditoría del Motor Contable

Todo asiento tiene auditoría completa e inmutable:

```
AuditInfo
├── createdAt: DateTime
├── createdBy: UUID         usuario que ejecutó la acción
├── createdByName: string   snapshot del nombre (no relación FK)
├── createdByIp: string
├── source: string          "WEB" | "API" | "IMPORT" | "SYSTEM"
└── userAgent?: string

-- Los asientos NUNCA se borran de la base de datos.
-- Incluso los DRAFT eliminados quedan en status DELETED con auditoría.
-- Logs de acceso a estados financieros para auditoría externa.
```

---

## Validaciones de Integridad del Motor

```
Checks automáticos (ejecutar en cierre de período):

1. Balance Check
   ASSERT: sum(debit de todos los asientos POSTED) = sum(credit de todos los asientos POSTED)
   → Si falla: ALERTA CRÍTICA — imposible que falle si el motor funciona, pero se verifica igual

2. Account Tree Consistency
   ASSERT: todos los JournalEntryLines.accountId existen y son imputables

3. Period Consistency
   ASSERT: todos los asientos POSTED tienen accountingDate dentro del período declarado

4. Orphan Lines Check
   ASSERT: no existen JournalEntryLines sin JournalEntry padre

5. Equity Check (Balance)
   ASSERT: TOTAL_ACTIVO = TOTAL_PASIVO + TOTAL_PATRIMONIO
   → Tolerancia: $0 (partida doble garantiza esto si el motor es correcto)
```
