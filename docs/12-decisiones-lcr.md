# Decisiones LCR — Respuestas y Consecuencias Arquitectónicas

## Respuestas Recibidas

| # | Pregunta | Respuesta |
|---|----------|-----------|
| 1 | ¿Tiene contabilidad informatizada? | No — solo Excel |
| 2 | ¿Contador interno o externo? | Interno |
| 3 | ¿Necesita DTE desde el día 1? | No |
| 4 | ¿Cuántas obras activas simultáneas? | 4-5 |
| 5 | ¿Solo LCR o grupo empresarial? | Solo LCR |

---

## Análisis de Implicancias

### R1: Solo Excel → Sin migración compleja

**Buena noticia:** No hay miles de asientos históricos que migrar.
La migración se reduce a un único **Asiento de Apertura** con los saldos actuales de cada cuenta.

```
ASIENTO DE APERTURA (ejemplo)
────────────────────────────────────────────────────────────
DEBE  1.1.01.002  Banco BCI                   $4.500.000
DEBE  1.1.02.001  Clientes Privados           $8.200.000
DEBE  1.1.02.004  Estados de Pago Cobrar      $3.100.000
DEBE  1.2.01.003  Maquinaria Pesada          $45.000.000
DEBE  1.2.02.001  (-) Dep. Acumulada Maq.   ($12.000.000)  ← negativo = crédito
...
HABER 2.1.01.001  Proveedores Materiales      $2.800.000
HABER 3.1.01      Capital                    $30.000.000
HABER 3.1.03      Utilidades Retenidas       $16.000.000
────────────────────────────────────────────────────────────
```

**Consecuencia de diseño:**
- El onboarding de LCR incluye un paso: "Ingresa tus saldos del último balance"
- UI de Asiento de Apertura: tabla editable con cuentas y saldos (importable desde Excel)
- El período de apertura queda CLOSED después de ingresar los saldos
- A partir de ahí, el sistema es la fuente de verdad

**Feature crítica para Fase 1:** Importador de saldos desde Excel (CSV mapping simple).

---

### R2: Contador Interno → Power User Diario

El contador va a usar el sistema todos los días, probablemente por horas.
No es un usuario ocasional que llega una vez al mes.

**Esto cambia el UX del Modo Contador:**

1. **Atajos de teclado son obligatorios** — no un nice-to-have
   - `Ctrl+N` → nuevo asiento
   - `Ctrl+Enter` → postear asiento
   - `Tab` → navegar entre campos del asiento
   - Búsqueda de cuentas por código + tecla (escribe "1.1.01" y selecciona)

2. **Flujo de asiento manual debe ser rápido**
   - La tabla de líneas del asiento debe sentirse como Excel
   - Al escribir el código de cuenta, autocompletar instantáneo
   - Al cambiar de línea: validación en tiempo real del balance D = H
   - Indicador visual del descuadre: "Falta $X en Haber"

3. **Dashboard del contador como herramienta de trabajo, no solo reporte**
   - Ver asientos del día pendientes de postear
   - Ver qué compras llegaron del módulo de Compras (para revisar asientos automáticos)
   - Acceso rápido a Libro Diario del día
   - Estado del período actual (abierto, asientos posteados, pendientes)

4. **No proteger al contador de la complejidad** — él la domina
   - Modo Contador siempre activo (no necesita cambiarlo en settings)
   - Ver asientos automáticos generados por otros módulos
   - Poder editar glosas de asientos automáticos en estado DRAFT
   - Poder revisar y corregir antes de que queden POSTED

---

### R3: Sin DTE → Gran simplificación del MVP

Las facturas (compras y ventas) se registran manualmente con su número.
No hay validación SII, no hay folios, no hay firma electrónica.

**Consecuencia:** El módulo de Compras y Ventas en el MVP es mucho más simple.

```
Formulario Factura de Proveedor (MVP):
├── Proveedor (RUT + nombre)
├── N° Factura (texto libre, sin validación SII)
├── Fecha de factura
├── Monto neto
├── IVA (cálculo automático: neto × 19%)
├── Total
├── Proyecto/Obra (dropdown)
└── [Registrar]
```

Sin DTE, el "Libro de Compras" es solo un reporte interno para que el contador lleve control.
Cuando llegue DTE en Fase 6, el número de factura ya existe — solo se agrega la capa de validación SII encima.

**Lo que NO construimos aún:**
- CAF (Código de Autorización de Folios)
- Firma electrónica de documentos
- Envío de documentos al SII
- Recepción de DTE de proveedores
- Formato XML del SII

---

### R4: 4-5 Obras Simultáneas → Proyectos sube al MVP Core

Con 4-5 obras activas, el módulo de Proyectos no es un nice-to-have — es la razón por la que LCR necesita el ERP.

**El dueño de LCR necesita saber en todo momento:**
- ¿Cuánto estoy ganando en cada obra?
- ¿Cuál obra está por encima del presupuesto?
- ¿Cuánto me deben en estados de pago?

**Consecuencia de diseño:**

1. **Proyectos sube a Fase 1.5** (entre Core Accounting y Compras)
   - No espera a Fase 2 — se construye junto con el motor contable

2. **Cada compra SIEMPRE se imputa a una obra** (para LCR)
   - El campo "Proyecto/Obra" es OBLIGATORIO en el formulario de compra
   - Si no hay obra asignada → categoría "Administración" por defecto
   - No existe gasto "sin clasificar" en una empresa de construcción

3. **Dashboard del dueño = Overview de las 4-5 obras**
   - Card por obra con: nombre, % avance, presupuesto vs real, margen actual
   - Semáforo: verde (en presupuesto), amarillo (desvío <15%), rojo (desvío >15%)
   - Sin esta vista, el dueño no tiene razón para abrir el ERP todos los días

4. **Mobile para jefes de obra es crítico**
   - Si hay 4-5 obras → hay 4-5 jefes de obra potencialmente
   - Cada uno en terreno, con celular
   - Flujo mobile: ver mis obras → ver mi presupuesto → registrar un gasto
   - Debe funcionar sin formación previa

5. **Costeo real vs presupuesto es el reporte más importante** para LCR
   - No el Balance General (eso es para el contador y el SII)
   - El dueño quiere saber: "¿esta obra me está ganando o perdiendo?"

---

### R5: Solo LCR → MVP más simple y rápido

Sin multiempresa en la UI del MVP:
- No hay selector de empresa al hacer login (va directo al dashboard de LCR)
- No hay comparativo entre empresas
- No hay consolidado

La arquitectura multiempresa (schema per tenant) sigue siendo correcta — simplemente en el MVP
solo hay una empresa en el tenant de LCR.

Cuando un segundo cliente se suscriba, ya todo funciona.

---

## Roadmap Ajustado Post-Respuestas

```
ANTES (estimado):  ~13 semanas al MVP usable por LCR
DESPUÉS:           ~10-11 semanas al MVP usable por LCR

Por qué más rápido:
├── Sin DTE: elimina 6+ semanas de trabajo en Fase 6 del MVP
├── Solo LCR: no necesitamos UI de selector de empresa
├── Sin migración compleja: solo Asiento de Apertura
└── Contador interno: onboarding más simple (no necesita tutorial básico de contabilidad)
```

### Nuevo orden de construcción

```
FASE 0 (3 semanas)
  Monorepo, Docker, Auth, Tenant, Company setup, Onboarding wizard

FASE 1 (4 semanas)
  Core Accounting + Asiento de Apertura desde Excel
  Plan de cuentas, períodos, asientos manuales, reportes básicos

FASE 1.5 (3 semanas)  ← nuevo, antes era Fase 2
  Proyectos/Obras
  Dashboard obras para dueño, costeo, presupuesto vs real

FASE 2 (3 semanas)  ← comprimido porque sin DTE
  Compras con facturas manuales
  Registro factura proveedor → asiento automático → imputación obra

FASE 3 (2 semanas)
  Bancos/Tesorería básico
  Registro de pagos → asiento automático

── AQUÍ LCR YA PUEDE OPERAR EL ERP COMO HERRAMIENTA DE NEGOCIO ──

FASE 4 (3 semanas)
  Ventas / Estados de Pago

FASE 5 (4 semanas)
  Remuneraciones

FASE 6 (6 semanas)  ← cuando LCR lo solicite
  DTE / SII
```

---

## Feature Crítica Descubierta: Importador de Apertura

El onboarding de LCR tiene una necesidad específica que no estaba en el diseño original:
**ingresar los saldos del Excel actual al sistema**.

Diseño del flujo de apertura:

```
WIZARD DE APERTURA (paso final del onboarding)

Paso 1: "¿Desde qué fecha vas a usar el sistema?"
  → Selecciona mes: [Junio 2024 ▼]
  → El sistema crea el período de apertura

Paso 2: "Ingresa los saldos de tu último balance"
  → Opción A: Completar tabla en pantalla (cuenta por cuenta)
  → Opción B: Descargar plantilla Excel → completar → subir
  → El sistema mapea columnas: Cuenta | Saldo Deudor | Saldo Acreedor

Paso 3: Revisión y confirmación
  → Muestra la tabla con los saldos ingresados
  → Verifica que Activo = Pasivo + Patrimonio
  → Si hay diferencia: alerta con el monto del descuadre
  → [Confirmar Apertura]
  → Genera asiento de apertura automático
  → Período de apertura queda CLOSED
  → Se abre el primer período operativo
```

**Nota importante:** LCR no necesita subir todos los asientos históricos.
Solo los SALDOS del último balance. Los detalles históricos quedan en Excel como archivo.
