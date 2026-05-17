# Preguntas Críticas — Antes de Escribir Código

## Preguntas de Negocio

### 1. ¿LCR tiene contabilidad informatizada actualmente?
**Por qué importa:** Si tienen datos en Excel o en otro sistema, necesitamos un plan de migración.
Un ERP sin datos históricos pierde contexto para los primeros meses.
**Implicancia técnica:** Necesitamos importador de asientos de apertura y/o saldos iniciales.

### 2. ¿Quién es el contador de LCR? ¿Es externo (empresa de contabilidad) o interno?
**Por qué importa:** Si el contador es externo, el ERP debe tener acceso para contadores externos
con su propio login. La interfaz "Modo Contador" debe funcionar para alguien que no está en la oficina.
Si es interno, el ERP reemplaza su Excel y debe ser cómodo para usar todos los días.

### 3. ¿Cuántas obras activas tienen simultáneamente en promedio?
**Por qué importa:** Define qué tan crítico es el módulo de Proyectos en el MVP.
Si tienen 10+ obras activas, el módulo de Proyectos es urgente.
Si tienen 1-2, podemos hacer el módulo contable primero y agregar Proyectos después.

### 4. ¿Necesitan emisión de DTE (facturas electrónicas) desde el día 1?
**Por qué importa:** La integración con SII es la parte más compleja y regulada del ERP.
Si LCR ya emite DTE por otro medio (SII directamente, portal), podemos separar eso al inicio.
Si necesitan DTE desde el ERP desde el inicio, Fase 6 sube en prioridad.

### 5. ¿Cuántos usuarios van a usar el sistema?
**Por qué importa:** Define el modelo de licenciamiento y el diseño de roles.
Estimación: 1 dueño, 1-2 contadores, 2-5 jefes de obra, 1-3 administrativos = ~10 usuarios.
Eso es muy manejable y define que el sistema es para equipos pequeños.

### 6. ¿Tienen múltiples RUT (varias empresas legales) o solo LCR Construcción EIRL?
**Por qué importa:** Si son un grupo con varias empresas, la feature multiempresa es para Fase 1.
Si solo es una empresa, podemos simplificar el MVP y agregar multiempresa después.

### 7. ¿Cuáles son los 3 reportes que más necesitan hoy?
**Por qué importa:** En vez de construir 20 reportes, construir los 3 críticos perfectos.
Hipótesis: (1) Rentabilidad por obra, (2) Flujo de caja, (3) Estado de resultados mensual.
¿Es correcto o hay otros prioritarios?

### 8. ¿Tienen obras con subcontratos con retenciones de garantía actualmente?
**Por qué importa:** Las retenciones de garantía son un flujo contable específico chileno
que es crítico para constructoras. Si es importante para LCR, debe estar en el MVP de Proyectos.

### 9. ¿Participan en licitaciones públicas (Mercado Público)?
**Por qué importa:** Las licitaciones públicas tienen flujos contables específicos:
boletas de seriedad, garantías técnicas, anticipos de contrato, multas.
Si es importante, agregar al plan de cuentas y flujos de Proyectos.

### 10. ¿El sistema debe integrarse con algún sistema externo existente?
**Por qué importa:** Si tienen software de RRHH, sistema de bodegas, o planillas de obra en Excel,
necesitamos definir si importamos, exportamos, o reemplazamos esos sistemas.

---

## Preguntas Técnicas

### 11. ¿Cuál es el ambiente de hosting preferido?
**Opciones:**
- Cloud puro (AWS/GCP/Azure) — más flexible, más caro
- VPS simple (Digital Ocean, Linode) — más barato, suficiente para PYME
- On-premise — no recomendado para SaaS, pero podría ser requerido por algún cliente

### 12. ¿Hay requerimiento de respaldo de datos?
**Por qué importa:** Los datos contables deben respaldarse como mínimo diariamente.
La norma tributaria chilena exige conservar registros contables por 6 años.
Necesitamos definir política de backups y retención.

### 13. ¿Hay requerimiento de acceso offline?
**Por qué importa:** Si los jefes de obra trabajan en zonas sin internet, necesitamos
estrategia offline (PWA con sync). Si siempre tienen internet, podemos ignorar esto.

---

## Decisiones de Diseño Pendientes

### D1. ¿El período contable cierra automáticamente o manual?
**Opción A:** El contador cierra manualmente el mes → más control
**Opción B:** El sistema cierra automáticamente el día 20 del mes siguiente → más automático
**Recomendación:** Manual con recordatorio automático (email al contador el día 10)

### D2. ¿El reconocimiento de ingresos IFRS % terminación es automático o manual?
**Opción A:** El sistema calcula automáticamente el ingreso según % avance → más IFRS correcto
**Opción B:** El contador ingresa manualmente el ingreso del período → más control humano
**Recomendación:** Sugerencia automática que el contador aprueba

### D3. ¿Modelo de precios del SaaS?
**Opciones:**
- Por empresa (flat): $X/mes por empresa — más simple para MYPE
- Por módulo: base + módulos adicionales — más flexible
- Por usuario: $X/usuario/mes — estándar SaaS pero menos predecible para cliente
**Recomendación:** Por empresa con tier (Starter / Professional / Enterprise)
donde Starter incluye contabilidad + proyectos, Professional agrega DTE + nómina

### D4. ¿Los asientos automáticos son visibles para el usuario operativo?
**Opción A:** Visibles con leyenda "Generado automáticamente" — transparencia total
**Opción B:** Ocultos del menú principal, solo accesibles desde módulo Contabilidad
**Recomendación:** Opción B con acceso fácil para quienes quieren verlo

### D5. ¿Permite anular (sin reversar) en períodos anteriores cerrados?
**Opción A:** Nunca — todo es reversión — integridad total
**Opción B:** Permite con permiso especial y justificación — más flexible para errores
**Recomendación:** Opción A siempre. La reversión queda en el registro histórico.

---

## Riesgos Técnicos

```
RIESGO 1: Complejidad del motor contable
Probabilidad: Media | Impacto: Alto
El motor contable tiene muchas reglas de negocio.
Si no se diseña bien desde el inicio, los módulos futuros tendrán deuda.
MITIGACIÓN: Fase 1 completa antes de agregar módulos operativos.

RIESGO 2: Migración de datos de LCR
Probabilidad: Alta | Impacto: Medio
LCR tiene historial contable que querrán en el sistema.
MITIGACIÓN: Construir importador de saldos de apertura en Fase 1.

RIESGO 3: Integración SII/DTE
Probabilidad: Baja (a corto plazo) | Impacto: Alto (a largo plazo)
La API del SII es la parte más difícil de integrar — cambia sin previo aviso,
requiere certificación, manejo de folios, etc.
MITIGACIÓN: No depender del DTE para el MVP. Fases 0-3 funcionan sin DTE.

RIESGO 4: Performance de reportes contables
Probabilidad: Baja en fase inicial | Impacto: Medio
Los estados financieros con años de historia pueden ser lentos.
MITIGACIÓN: Materialized views desde el inicio. Índices bien diseñados.

RIESGO 5: Cambios normativos SII
Probabilidad: Media | Impacto: Alto para módulos tributarios
La normativa tributaria chilena cambia periódicamente (tasas, tablas, formatos).
MITIGACIÓN: Toda la configuración tributaria es parametrizable, no hardcoded.
```
