# Filosofía UX/UI — ERP Chileno

## El Problema que Resolvemos

Los ERP tradicionales fracasan en PYMES chilenas por una razón central:
**fueron diseñados por ingenieros de software pensando en contadores expertos**.

El resultado: interfaces con 15 campos técnicos donde el usuario necesita 3.
Terminología que asume conocimiento contable que los usuarios no tienen.
Flujos que espejean la lógica de la base de datos, no el flujo mental del usuario.

**Nuestro ERP es diferecto en su fundamento:**
La interfaz está diseñada para el dueño de empresa, el jefe de obra, el asistente administrativo.
La contabilidad ocurre detrás del telón, invisible.

---

## Los Dos Modos de Operación

### Modo Operativo (default)
Para el 80% de las acciones cotidianas.
El usuario registra lo que hizo en lenguaje de negocio.
El sistema hace la contabilidad solo.

```
"Compré materiales a Construmart por $119.000"
         ↓ el sistema genera:
DEBE  Materiales Construcción   $100.000   [OBR-001]
DEBE  IVA Crédito Fiscal        $ 19.000
HABER Proveedores               $119.000
```

El usuario solo ve: "Compra registrada ✓ — Proveedor: Construmart — $119.000"

### Modo Contador
Para el 20% de acciones avanzadas.
Asientos manuales, plan de cuentas, cierre de período, reportes IFRS.
Solo visible para roles ACCOUNTANT, ADMIN, OWNER.
Activado desde el menú de configuración o desde el ícono de usuario.

---

## Inspiración de Diseño

```
Stripe     → simplicidad en interfaces financieras complejas
Linear     → velocidad, atajos, navegación fluida
Notion     → jerarquía clara, información organizada sin abrumar
Nubox      → lenguaje simple, pensado para PYME chilena
Vercel     → dashboards limpios con datos densos
```

**Lo que NO queremos:**
```
SAP R/3    → 47 campos en un formulario de compra
Softland   → grillas infinitas de datos sin jerarquía
Odoo       → demasiados módulos visibles a la vez
Excel      → el "ERP" de la mayoría de nuestros clientes actuales
```

---

## Principios de Diseño

### 1. Progressive Disclosure
Mostrar solo lo necesario en cada momento.
Los detalles avanzados están disponibles pero no en primer plano.

```
COMPRA — Formulario rápido (vista default):
┌─────────────────────────────────────────┐
│  Proveedor:  [Construmart            ▼] │
│  Monto:      [$119.000               ] │
│  Tipo:       [Factura con IVA        ▼] │
│  Proyecto:   [OBR-001 - Planta Norte ▼] │
│  Fecha:      [16/05/2024             ] │
│                                         │
│  [+ Detalles adicionales]               │
│                                         │
│         [Cancelar]  [Registrar Compra]  │
└─────────────────────────────────────────┘

Al expandir "+ Detalles adicionales":
┌─────────────────────────────────────────┐
│  N° Factura: [...]                      │
│  Sucursal:   [...]                      │
│  Centro Costo: [...]                    │
│  Glosa:      [...]                      │
└─────────────────────────────────────────┘
```

### 2. Defaults Inteligentes
El sistema recuerda patrones y sugiere:
- Proveedor frecuente → sugiere tipo de compra habitual
- Proyecto activo → pre-seleccionado según el usuario
- Fecha → hoy (modificable)
- Moneda → CLP
- Período → el período contable abierto actual

### 3. Lenguaje Humano
```
❌ Técnico:        ✓ Humano:
"Imputación"       "¿A qué obra va este gasto?"
"Haber"            "¿Qué cuenta se abona?"
"Período fiscal"   "¿En qué mes contabilizas esto?"
"Asiento"          "Registro contable"
"Conciliación"     "Revisar que el banco cuadre"
```

### 4. Feedback Inmediato
Cada acción tiene respuesta visual clara:
- Loading states (skeleton screens, no spinners)
- Success: mensaje verde + qué pasó
- Error: qué salió mal + cómo solucionarlo
- Warning: alerta antes de acciones críticas

### 5. Sin Callejones Sin Salida
Si el usuario comete un error:
- "Borraste una compra que ya está contabilizada → se generará una nota de crédito automática"
- No hay mensajes de "Error 500" ni "Invalid operation"
- Siempre hay un camino para corregir

---

## Navegación Principal

```
┌──────────────────────────────────────────────────────────┐
│  [Logo ERP]    Búsqueda global...    [🔔] [👤 Juan P.]   │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  🏠 Dashboard                                             │
│  ─────────────                                           │
│  🏗️  Obras y Proyectos                                    │
│  🛒  Compras                                              │
│  📄  Ventas                                               │
│  🏦  Bancos y Tesorería                                   │
│  📦  Inventario                                           │
│  👥  Personas                                            │
│  ─────────────                                           │
│  📊  Reportes                                             │
│  📚  Contabilidad         ← visible solo si tiene rol    │
│  ─────────────                                           │
│  ⚙️  Configuración                                        │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

**La navegación muestra solo los módulos que el rol tiene acceso.**
Un Jefe de Obra no ve "Contabilidad" ni "Bancos".

---

## Dashboards por Rol

### Dashboard — Dueño de Empresa
```
┌─────────────────────────────────────────────────────────┐
│  Buenos días, Carlos.  Mayo 2024                        │
├────────────┬────────────┬─────────────┬────────────────┤
│  💰 Flujo  │  📈 Ventas │  ⚠️ Cobrar  │  ⚠️ Pagar      │
│  Caja Hoy  │  Este mes  │  Vencido    │  Próximos 7d   │
│  $2.3M     │  $8.1M     │  $1.2M      │  $890K         │
├────────────┴────────────┴─────────────┴────────────────┤
│  OBRAS ACTIVAS                                          │
│  ┌──────────────────────────┬────────────┬──────────┐   │
│  │ OBR-001 Planta Norte     │ ████░░ 65% │ +$150K ✓ │   │
│  │ OBR-002 SERVIU Rancagua  │ ██░░░░ 30% │ -$80K ⚠️ │   │
│  │ OBR-003 Mantención Codelco│ ████████ 90%│ +$220K ✓│  │
│  └──────────────────────────┴────────────┴──────────┘   │
├─────────────────────────────────────────────────────────┤
│  ÚLTIMOS MOVIMIENTOS                                    │
│  • Factura 001245 — Construmart — $236.000 — hace 2h   │
│  • Pago proveedor — Aceros del Sur — $480.000 — hoy    │
└─────────────────────────────────────────────────────────┘
```

### Dashboard — Jefe de Obra
```
┌────────────────────────────────────────────────────────┐
│  Mis Obras Activas                                      │
├────────────────────────────────────────────────────────┤
│  OBR-001 — MANTENCIÓN INDUSTRIAL PLANTA NORTE          │
│  ──────────────────────────────────────────            │
│  Avance: ████████░░░░ 65%    Meta: 70% al 31/05       │
│                                                         │
│  Presupuesto: $12.000.000                               │
│  Gastado:     $7.800.000 (65%)  ← EN VERDE             │
│  Saldo:       $4.200.000                                │
│                                                         │
│  Esta semana:                                           │
│  + Materiales comprados: $340.000                       │
│  + HH registradas: 280 hrs                              │
│                                                         │
│  [Ver detalle completo]  [Registrar costo]              │
└────────────────────────────────────────────────────────┘
```

### Dashboard — Contador
```
┌────────────────────────────────────────────────────────┐
│  Panel Contador — Mayo 2024                             │
├──────────────┬─────────────┬───────────────────────────┤
│  📋 Período  │  🔴 IVA     │  📅 Tareas del mes        │
│  ABIERTO     │  Débito:    │  □ Revisar libro compras  │
│  May/2024    │  $2.1M      │  □ Conciliar banco BCI    │
│              │  Crédito:   │  □ Cierre provisional     │
│  Asientos:   │  $1.4M      │  □ F29 (vence el 12/06)  │
│  143 posted  │  Neto: $700K│                           │
│  2 en borrador│            │                           │
├──────────────┴─────────────┴───────────────────────────┤
│  ALERTAS CONTABLES                                      │
│  ⚠️ 2 asientos en borrador sin postear                 │
│  ℹ️ Período Abril 2024 está cerrado (para tu info)     │
└────────────────────────────────────────────────────────┘
```

---

## Design System

### Colores
```
Primary:     #2563EB  (blue-600)  — acciones principales
Secondary:   #7C3AED  (violet-600)— acento
Success:     #16A34A  (green-600) — confirmaciones, positivo
Warning:     #D97706  (amber-600) — alertas, pendientes
Danger:      #DC2626  (red-600)   — errores, negativos, vencidos
Neutral:     #374151  (gray-700)  — texto principal
Background:  #F9FAFB  (gray-50)   — fondo general
Card:        #FFFFFF              — cards y panels
Border:      #E5E7EB  (gray-200)  — bordes suaves
```

### Tipografía
```
Font: Inter (Google Fonts — legible, moderna, amplio soporte)
Headings: font-semibold, tracking-tight
Body: font-normal, leading-relaxed
Numbers financieros: font-mono (Tabular figures)
```

### Componentes Core (shadcn/ui base)
```
DataTable       → tablas con sort, filter, paginación — el más usado en ERP
Form            → React Hook Form + Zod + shadcn
ComboBox        → autocomplete para cuentas, proveedores, proyectos
DatePicker      → con soporte período contable (bloquea fechas fuera de período)
MoneyInput      → formateo automático CLP, validación numérica
StatusBadge     → pastilla de estado con color semántico
ConfirmDialog   → para acciones destructivas o irreversibles
PageHeader      → título + breadcrumb + acciones rápidas
KPICard         → card de métrica con icono, valor, tendencia
```

### Reglas de UX Financiera
```
1. Los números negativos se muestran en rojo con paréntesis: ($234.500)
2. Los números positivos no tienen color especial (negro)
3. Alineación derecha para columnas numéricas SIEMPRE
4. Separador de miles: punto (.) → $1.234.567
5. Sin decimales para CLP en UI (pero almacenar con 2 decimales)
6. Fechas: DD/MM/YYYY (formato chileno)
7. RUT: XX.XXX.XXX-X (formateado al escribir)
8. Estados siempre con color semántico (verde=ok, rojo=error, amarillo=pendiente)
```

---

## Mobile First para Operaciones de Campo

El Jefe de Obra trabaja con celular en terreno.
Estas acciones deben ser perfectas en mobile:

```
✓ Ver mis obras activas y su avance
✓ Registrar costo en una obra (foto de boleta + monto + concepto)
✓ Aprobar una orden de compra
✓ Ver saldo de la obra
✓ Ver qué facturas están pendientes de pago
✗ Editar plan de cuentas → solo desktop (no tiene sentido en mobile)
✗ Generar estados financieros → solo desktop
```

### Patrones mobile
- Bottom navigation en mobile (no sidebar)
- Tap targets mínimo 44px
- Forms con una columna en mobile
- Tablas con scroll horizontal o card view en mobile
- Pull-to-refresh en listas

---

## Flujos UX Críticos

### Flujo: Registrar una Compra (< 60 segundos)

```
1. Tap "+ Nueva Compra" (desde dashboard o menú Compras)
2. Seleccionar o escribir proveedor (autocomplete)
3. Ingresar monto ($)
4. Seleccionar tipo: Factura con IVA / Sin IVA / Boleta / Anticipo
5. Asignar a obra (dropdown de obras activas — pre-seleccionada si tengo una)
6. [opcional] Número de factura
7. Tap "Registrar"
→ Confirmación: "Compra registrada. La contabilidad fue actualizada."
→ Opción: "Ver asiento generado" (para contadores curiosos)
```

### Flujo: Cierre de Período (para Contador)

```
1. Dashboard → "Cerrar período Mayo 2024"
2. Sistema muestra checklist:
   ✓ 143 asientos posteados
   ⚠️ 2 asientos en borrador — ¿qué hacemos? [Postear todos] [Revisar uno a uno]
   ✓ IVA cuadrado ($700.000 neto)
   ℹ️ No se han conciliado todos los bancos (puedes cerrar igual)
3. Confirmar: "Cerrar período"
4. Período queda CLOSED
5. Email automático al dueño con resumen del mes
```
