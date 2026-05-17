# Roadmap de Implementación — ERP Chileno

> Actualizado con respuestas LCR: sin DTE inicial, contador interno, 4-5 obras simultáneas,
> solo LCR (sin grupo), migración desde Excel (solo saldos de apertura).
> **MVP estimado: 10-11 semanas** (antes 13).

## Principio del Roadmap

> Construir el sistema más pequeño que funcione end-to-end antes de agregar features.

Un ERP con contabilidad real, una obra y un reporte honesto
**vale más** que 10 módulos a medias.

---

## Fase 0 — Fundación (Semanas 1-3)

**Objetivo:** El esqueleto funciona. Un usuario puede entrar al sistema.

### Backend
- [ ] Monorepo setup (apps/api, apps/web, packages/)
- [ ] Docker Compose (PostgreSQL + API + Web)
- [ ] NestJS bootstrap con módulos básicos
- [ ] Prisma setup + primer migration (schema public)
- [ ] Sistema de tenants (schema per tenant)
- [ ] TenantMiddleware + AsyncLocalStorage
- [ ] Auth: registro, login, JWT, refresh tokens
- [ ] Guards: JwtGuard, RolesGuard
- [ ] Módulo Identity: User, Company, Branch, UserCompanyRole
- [ ] Onboarding endpoint (crear tenant + schema + empresa)
- [ ] Swagger setup

### Frontend
- [ ] Next.js App Router setup
- [ ] shadcn/ui configurado con tema
- [ ] Layout con sidebar + header
- [ ] Pantalla de login
- [ ] Wizard de registro/onboarding (3 pasos: datos empresa, usuario, plan)
- [ ] Dashboard vacío (estructura)
- [ ] Auth store (Zustand)
- [ ] API client con interceptors (token automático)

### Infra
- [ ] Variables de entorno documentadas
- [ ] README.md con instrucciones para levantar

**Entregable:** Un usuario puede registrar su empresa y entrar al dashboard vacío.
**Nota LCR:** El onboarding no necesita selector de empresa (solo LCR). Wizard simplificado.

---

## Fase 1 — Core Accounting (Semanas 4-8)

**Objetivo:** El motor contable funciona end-to-end. Se puede contabilizar manualmente y ver reportes.

### Backend
- [ ] Módulo Accounting completo
  - [ ] Entities: Account, AccountingPeriod, JournalEntry, JournalEntryLine
  - [ ] Value Objects: AccountCode, Money, TaxPeriod
  - [ ] AccountRepository, JournalEntryRepository, PeriodRepository (Prisma)
  - [ ] AccountingPostingService con validaciones completas
  - [ ] Commands: PostJournalEntry, ReverseJournalEntry, ClosePeriod
  - [ ] Queries: GetJournalEntries, GetLedger, GetBalanceSheet, GetIncomeStatement
  - [ ] CostCenter CRUD
  - [ ] REST API completa con Swagger
- [ ] Seed: Plan de cuentas LCR Construcción (template "construccion")
- [ ] Seed: Períodos contables del año actual
- [ ] Tests: posting service (validaciones, partida doble, períodos)

### Frontend
- [ ] Plan de Cuentas: lista, árbol, activar/desactivar
- [ ] Asientos Contables:
  - [ ] Crear asiento manual (Modo Contador)
  - [ ] Lista de asientos (Libro Diario)
  - [ ] Detalle de asiento (ver líneas + asiento de reversión)
  - [ ] Reversar asiento
- [ ] Períodos Contables: lista, abrir, cerrar
- [ ] Reportes:
  - [ ] Balance General
  - [ ] Estado de Resultados
  - [ ] Libro Mayor (por cuenta)
  - [ ] Balance de Comprobación

- [ ] **Asiento de Apertura desde Excel** (feature crítica LCR)
  - [ ] Plantilla CSV descargable con columnas: Cuenta | Saldo Deudor | Saldo Acreedor
  - [ ] Upload y mapeo automático al plan de cuentas
  - [ ] Validación: Activo = Pasivo + Patrimonio con alerta de descuadre
  - [ ] Generación de asiento de apertura automático
  - [ ] UX Contador: atajos de teclado, tabla de asiento estilo Excel, balance D=H en tiempo real

**Entregable:** Un contador puede ingresar asientos, cerrar el mes y ver el balance.
LCR puede migrar sus saldos desde Excel en < 1 hora.
Esto se puede mostrar a LCR para validar el modelo contable.

---

## Fase 1.5 — Proyectos/Obras (Semanas 9-11)  ← SUBIÓ DE PRIORIDAD

**Objetivo:** LCR puede gestionar sus 4-5 obras simultáneas y el dueño ve rentabilidad por obra.
Con 4-5 obras activas, este módulo es tan crítico como la contabilidad para LCR.

### Backend
- [ ] Módulo Projects completo
  - [ ] Project entity con todos sus campos
  - [ ] ProjectBudgetItem
  - [ ] PaymentCertificate (Estado de Pago)
  - [ ] Domain Events: ProjectCostIncurred, PaymentCertApproved
  - [ ] Listener en Accounting: postear asientos automáticos desde eventos
  - [ ] API REST completa
- [ ] AccountingRule para obras (reglas de imputación de costos)
- [ ] Materialized View: mv_project_results
- [ ] Query Service: rentabilidad por obra

### Frontend
- [ ] Lista de Obras con KPIs rápidos (avance, presupuesto, resultado)
- [ ] Formulario nueva obra (wizard en 3 pasos)
- [ ] Detalle de obra:
  - [ ] Tab Resumen (avance, costos vs presupuesto, resultado)
  - [ ] Tab Presupuesto (ítems)
  - [ ] Tab Costos reales (timeline de gastos)
  - [ ] Tab Estados de Pago
- [ ] Registro rápido de costo de obra
- [ ] Dashboard Jefe de Obra
- [ ] Reporte: Rentabilidad por Obra

- [ ] **Proyecto obligatorio en compras** — campo "Obra" obligatorio en todo gasto (regla LCR)
- [ ] **Dashboard obras mobile** — optimizado para jefes de obra en terreno
- [ ] **Semáforo de desvío** — verde/amarillo/rojo según % desvío vs presupuesto

**Entregable:** El dueño abre el dashboard y ve el estado de sus 4-5 obras de un vistazo.
Cada jefe de obra puede revisar su presupuesto desde el celular.

---

## Fase 2 — Compras y Bancos (Semanas 12-15)  ← SIN DTE, más simple

**Objetivo:** El ciclo operativo básico cierra: comprar → pagar → contabilizar.
Sin DTE: las facturas se registran con número manual. El Libro de Compras es para control interno.

### Backend
- [ ] Módulo Purchases
  - [ ] Proveedor (CRUD con RUT)
  - [ ] Orden de Compra
  - [ ] Factura de Proveedor (con IVA crédito)
  - [ ] Boleta
  - [ ] Domain Event: PurchaseInvoiceCreated → AccountingPostingService
  - [ ] Libro de Compras (agrupación para F29)
- [ ] Módulo Treasury
  - [ ] BankAccount (Cuenta Bancaria)
  - [ ] BankTransaction (movimientos)
  - [ ] Payment (pago a proveedor)
  - [ ] Receipt (cobro de cliente)
  - [ ] Domain Event: PaymentExecuted → AccountingPostingService
  - [ ] Conciliación bancaria básica
- [ ] AccountingRule para compras y pagos

### Frontend
- [ ] Módulo Compras:
  - [ ] Lista de facturas por proveedor
  - [ ] Formulario rápido "Registrar Compra" (60 segundos)
  - [ ] Vista proveedor con historial
  - [ ] Libro de Compras
- [ ] Módulo Bancos:
  - [ ] Lista de cuentas bancarias con saldo
  - [ ] Registrar pago
  - [ ] Historial de movimientos
  - [ ] Conciliación simple

**Entregable:** LCR puede registrar todas sus compras y pagos desde el ERP.

---

## Fase 4 — Ventas y Facturación (Semanas 20-24)

**Objetivo:** Emitir estados de pago y facturas. Ciclo completo de ingresos.

### Backend
- [ ] Módulo Sales
  - [ ] Cliente (CRUD con RUT)
  - [ ] Cotización / Propuesta
  - [ ] Estado de Pago → vinculado a Proyecto
  - [ ] Factura de Venta (manual, sin DTE aún)
  - [ ] Nota de Crédito
  - [ ] Libro de Ventas
  - [ ] Domain Event: SaleInvoiceIssued → AccountingPostingService
- [ ] Reconocimiento de ingresos IFRS % terminación

### Frontend
- [ ] Módulo Ventas:
  - [ ] Lista de clientes
  - [ ] Estados de Pago por Proyecto
  - [ ] Formulario Estado de Pago
  - [ ] Facturas emitidas
  - [ ] Libro de Ventas

---

## Fase 5 — Remuneraciones (Semanas 25-30)

**Objetivo:** Liquidar sueldos y contabilizar automáticamente.

### Backend
- [ ] Módulo Payroll
  - [ ] Empleado (datos previsionales: AFP, Isapre)
  - [ ] Liquidación de Sueldo
    - [ ] Haberes: sueldo base, HH extra, bonos
    - [ ] Descuentos: cotizaciones AFP, Salud, Impuesto Único
    - [ ] Cargas empleador
  - [ ] Domain Event: PayrollProcessed → AccountingPostingService
  - [ ] Imputación por obra (si el empleado trabaja en una obra)
  - [ ] Exportar CSV para AFP, Isapre, PREVIRED

---

## Fase 6 — DTE Chile / SII (Semanas 31-36)

**Objetivo:** Emisión legal de facturas electrónicas.

### Integraciones
- [ ] Certificación SII (ambiente de certificación)
- [ ] Generación de DTE (Documento Tributario Electrónico)
  - [ ] Factura Electrónica (33)
  - [ ] Boleta Electrónica (39)
  - [ ] Nota de Crédito (61)
  - [ ] Nota de Débito (56)
- [ ] Libro de Compra-Venta electrónico
- [ ] Propuesta F29 (generación, no envío directo aún)
- [ ] CAF (Código de Autorización de Folios) management

---

## Fase 7 — Analytics y Mejoras (Semanas 37+)

**Objetivo:** El ERP deja de ser operativo y se vuelve estratégico.

- [ ] Dashboard BI con tendencias
- [ ] Proyección de flujo de caja
- [ ] Alertas automáticas (desvíos de obra, vencimientos, IVA)
- [ ] Export Excel/PDF de todos los reportes
- [ ] Importación masiva de datos históricos
- [ ] App móvil (PWA primero, luego React Native)
- [ ] Templates adicionales (Comercio, Servicios)

---

## Qué NO Construir Aún (Deuda Técnica Evitada)

```
❌ Microservices           → Modular monolith funciona para esta escala
❌ Event sourcing completo → Los logs de auditoría son suficientes
❌ GraphQL                 → REST + Swagger es suficiente y más simple
❌ Redis en Fase 1         → PostgreSQL aguanta el volumen inicial
❌ Multi-moneda            → CLP primero. USD/EUR en Fase 3 si se necesita
❌ Marketplace de módulos  → Construir el core primero
❌ IA/ML features          → No hay datos suficientes aún
❌ Notificaciones real-time→ Email/polling es suficiente en Fase 1
❌ Report builder custom   → Reportes fijos primero, builder en Fase 7
❌ Multi-idioma (i18n)     → Solo español chileno por ahora
❌ Integración bancaria    → API bancarias son caras; conciliación manual primero
```

---

## Criterio de "Listo para LCR"

LCR puede empezar a usar el sistema cuando:
1. El contador migró los saldos desde Excel (Asiento de Apertura)
2. Puede registrar compras (materiales, subcontratos) imputadas a cada obra
3. El dueño ve el resultado de sus 4-5 obras en el dashboard
4. El contador puede ver el balance y estado de resultados
5. Los períodos contables cierran correctamente

Eso es **Fase 0 + Fase 1 + Fase 1.5**.
Aproximadamente **11 semanas** de desarrollo enfocado.

---

## KPIs de Éxito del Producto

```
Técnicos:
├── Tiempo de carga dashboard: < 1.5 segundos
├── Tiempo de registro compra: < 60 segundos para usuario nuevo
├── Tiempo de generación balance: < 3 segundos
├── Uptime: 99.5% (SaaS PYME tolera algo de downtime planificado)
└── Zero pérdida de datos contables

Negocio:
├── LCR activo en Fase 2 a los 3 meses
├── 5 empresas piloto en Fase 3
├── NPS > 40 después de 3 meses de uso
└── Churn < 5% mensual
```
