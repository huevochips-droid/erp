# Plan de Cuentas — LCR Construcción EIRL
# Template: Industria Construcción — IFRS para PYMES Chile

## Estructura del Código de Cuenta

```
Nivel 1: X          → Clase principal (Activo, Pasivo, Patrimonio, Ingreso, Costo, Gasto)
Nivel 2: X.X        → Grupo (Activo Corriente, Activo No Corriente, etc.)
Nivel 3: X.X.XX     → Subgrupo (Disponible, Clientes, Proveedores, etc.)
Nivel 4: X.X.XX.XXX → Cuenta imputable (Caja, Banco BCI, etc.)

Ejemplo: 1.1.01.001 = Activo > Corriente > Disponible > Caja

Las cuentas de Nivel 1, 2 y 3 son AGRUPADORAS (isGroup = true).
Las cuentas de Nivel 4 son IMPUTABLES (isGroup = false).
```

---

## 1. ACTIVO

```
1           ACTIVO                                          [AGRUPADORA]
1.1         Activo Corriente                                [AGRUPADORA]

1.1.01      Disponible                                      [AGRUPADORA]
1.1.01.001    Caja                                          DEBE  Imputable
1.1.01.002    Banco BCI Cta. Corriente Operacional          DEBE  Imputable
1.1.01.003    Banco Santander Cta. Corriente Proyectos      DEBE  Imputable
1.1.01.004    Banco Estado Cta. Corriente                   DEBE  Imputable

1.1.02      Deudores Comerciales y Otras Cuentas por Cobrar [AGRUPADORA]
1.1.02.001    Clientes Contratos Construcción Privados      DEBE  Imputable
1.1.02.002    Clientes Contratos SERVIU                     DEBE  Imputable
1.1.02.003    Clientes Contratos Municipalidades            DEBE  Imputable
1.1.02.004    Clientes Contratos Minería                    DEBE  Imputable
1.1.02.005    Estados de Pago por Cobrar                    DEBE  Imputable
1.1.02.006    Retenciones de Garantía por Cobrar            DEBE  Imputable
1.1.02.007    Deudores Varios                               DEBE  Imputable
1.1.02.008    Préstamos a Empleados                         DEBE  Imputable

1.1.03      Existencias                                     [AGRUPADORA]
1.1.03.001    Materiales de Construcción en Bodega          DEBE  Imputable
1.1.03.002    Acero y Perfiles en Bodega                    DEBE  Imputable
1.1.03.003    EPP (Equipos Protección Personal)             DEBE  Imputable
1.1.03.004    Herramientas y Equipos Menores                DEBE  Imputable
1.1.03.005    Combustible en Bodega                         DEBE  Imputable
1.1.03.006    Insumos de Faena                              DEBE  Imputable

1.1.04      Activos por Impuestos Corrientes                [AGRUPADORA]
1.1.04.001    IVA Crédito Fiscal                            DEBE  Imputable
1.1.04.002    Pagos Provisorios Mensuales (PPM)             DEBE  Imputable
1.1.04.003    Remanente IVA Crédito Fiscal                  DEBE  Imputable

1.1.05      Otros Activos Corrientes                        [AGRUPADORA]
1.1.05.001    Anticipo a Proveedores                        DEBE  Imputable
1.1.05.002    Anticipo a Subcontratistas                    DEBE  Imputable
1.1.05.003    Gastos Anticipados                            DEBE  Imputable
1.1.05.004    Contratos en Curso (IFRS % Terminación)       DEBE  Imputable

1.2         Activo No Corriente                             [AGRUPADORA]

1.2.01      Propiedades, Planta y Equipo                    [AGRUPADORA]
1.2.01.001    Terrenos                                      DEBE  Imputable
1.2.01.002    Construcciones y Mejoras                      DEBE  Imputable
1.2.01.003    Maquinaria Pesada                             DEBE  Imputable
1.2.01.004    Vehículos de Carga                            DEBE  Imputable
1.2.01.005    Vehículos Livianos                            DEBE  Imputable
1.2.01.006    Herramientas y Equipos Especializados         DEBE  Imputable
1.2.01.007    Equipos de Cómputo                            DEBE  Imputable
1.2.01.008    Muebles y Enseres                             DEBE  Imputable
1.2.01.009    Equipos de Comunicación                       DEBE  Imputable

1.2.02      Depreciación Acumulada                          [AGRUPADORA]
1.2.02.001    (-) Dep. Acumulada Maquinaria Pesada          HABER Imputable
1.2.02.002    (-) Dep. Acumulada Vehículos de Carga         HABER Imputable
1.2.02.003    (-) Dep. Acumulada Vehículos Livianos         HABER Imputable
1.2.02.004    (-) Dep. Acumulada Equipos Especializados     HABER Imputable
1.2.02.005    (-) Dep. Acumulada Equipos Cómputo            HABER Imputable
1.2.02.006    (-) Dep. Acumulada Muebles y Enseres          HABER Imputable

1.2.03      Activos Intangibles                             [AGRUPADORA]
1.2.03.001    Licencias Software                            DEBE  Imputable
1.2.03.002    (-) Amort. Acumulada Intangibles              HABER Imputable

1.2.04      Inversiones y Otros Activos No Corrientes       [AGRUPADORA]
1.2.04.001    Depósitos en Garantía                         DEBE  Imputable
1.2.04.002    Boletas de Garantía Entregadas                DEBE  Imputable
1.2.04.003    Impuesto Diferido Activo                      DEBE  Imputable
```

---

## 2. PASIVO

```
2           PASIVO                                          [AGRUPADORA]
2.1         Pasivo Corriente                                [AGRUPADORA]

2.1.01      Proveedores y Cuentas por Pagar                 [AGRUPADORA]
2.1.01.001    Proveedores de Materiales                     HABER Imputable
2.1.01.002    Subcontratistas por Pagar                     HABER Imputable
2.1.01.003    Proveedores de Servicios                      HABER Imputable
2.1.01.004    Proveedores Arriendos Maquinaria              HABER Imputable
2.1.01.005    Proveedores Combustible                       HABER Imputable
2.1.01.006    Acreedores Varios                             HABER Imputable

2.1.02      Remuneraciones y Cargas Sociales                [AGRUPADORA]
2.1.02.001    Remuneraciones por Pagar                      HABER Imputable
2.1.02.002    AFP por Enterar (Cotización Obligatoria)      HABER Imputable
2.1.02.003    Isapre por Enterar                            HABER Imputable
2.1.02.004    Fonasa por Enterar                            HABER Imputable
2.1.02.005    Mutual de Seguridad por Enterar               HABER Imputable
2.1.02.006    Gratificaciones por Pagar                     HABER Imputable
2.1.02.007    Vacaciones por Pagar (Provisión)              HABER Imputable
2.1.02.008    Indemnización por Antigüedad (Provisión)      HABER Imputable

2.1.03      Obligaciones Tributarias                        [AGRUPADORA]
2.1.03.001    IVA Débito Fiscal                             HABER Imputable
2.1.03.002    Impuesto a la Renta por Pagar                 HABER Imputable
2.1.03.003    Pagos Provisorios Mensuales (PPM) por Enterar HABER Imputable
2.1.03.004    Retenciones Honorarios (10%)                  HABER Imputable
2.1.03.005    Impuesto Único Trabajadores por Enterar       HABER Imputable

2.1.04      Anticipos y Retenciones                         [AGRUPADORA]
2.1.04.001    Anticipo de Clientes Privados                 HABER Imputable
2.1.04.002    Anticipo de Clientes SERVIU                   HABER Imputable
2.1.04.003    Anticipo de Clientes Municipalidades          HABER Imputable
2.1.04.004    Retenciones de Garantía por Pagar             HABER Imputable
2.1.04.005    Boletas de Garantía Recibidas                 HABER Imputable

2.1.05      Préstamos y Créditos de Corto Plazo             [AGRUPADORA]
2.1.05.001    Línea de Crédito Banco BCI                    HABER Imputable
2.1.05.002    Línea de Crédito Banco Santander              HABER Imputable
2.1.05.003    Créditos Bancarios CP (vence < 12 meses)      HABER Imputable

2.2         Pasivo No Corriente                             [AGRUPADORA]

2.2.01      Préstamos y Créditos de Largo Plazo             [AGRUPADORA]
2.2.01.001    Crédito Bancario LP — Maquinaria              HABER Imputable
2.2.01.002    Crédito Bancario LP — Capital de Trabajo      HABER Imputable
2.2.01.003    Leasing Maquinaria Pesada                     HABER Imputable
2.2.01.004    Leasing Vehículos de Carga                    HABER Imputable
2.2.01.005    Leasing Vehículos Livianos                    HABER Imputable

2.2.02      Pasivos por Impuestos Diferidos                 [AGRUPADORA]
2.2.02.001    Impuesto Diferido Pasivo                      HABER Imputable
```

---

## 3. PATRIMONIO

```
3           PATRIMONIO                                      [AGRUPADORA]

3.1.01      Capital Social                                  HABER Imputable
3.1.02      Reservas                                        HABER Imputable
3.1.03      Utilidades Retenidas de Ejercicios Anteriores   HABER Imputable
3.1.04      Pérdidas Acumuladas de Ejercicios Anteriores    DEBE  Imputable
3.1.05      Resultado del Ejercicio Actual                  HABER Imputable
```

---

## 4. INGRESOS

```
4           INGRESOS                                        [AGRUPADORA]

4.1         Ingresos Operacionales                          [AGRUPADORA]

4.1.01      Ingresos por Contratos de Construcción          [AGRUPADORA]
4.1.01.001    Contratos Obras Civiles — Sector Privado      HABER Imputable
4.1.01.002    Contratos Obras Civiles — SERVIU              HABER Imputable
4.1.01.003    Contratos Obras Civiles — Municipalidades     HABER Imputable
4.1.01.004    Contratos Obras Civiles — Minería             HABER Imputable
4.1.01.005    Contratos Montaje Industrial                  HABER Imputable
4.1.01.006    Contratos Estructuras Metálicas               HABER Imputable
4.1.01.007    Contratos Mantención Industrial               HABER Imputable
4.1.01.008    Ingresos Reconocidos % Terminación (IFRS)     HABER Imputable
4.1.01.009    Anticipos Clientes Reconocidos                HABER Imputable

4.1.02      Liberación de Retenciones de Garantía           [AGRUPADORA]
4.1.02.001    Liberación Retenciones Obras Privadas         HABER Imputable
4.1.02.002    Liberación Retenciones SERVIU                 HABER Imputable

4.2         Ingresos No Operacionales                       [AGRUPADORA]

4.2.01      Otros Ingresos                                  [AGRUPADORA]
4.2.01.001    Intereses Ganados                             HABER Imputable
4.2.01.002    Diferencia de Cambio Favorable                HABER Imputable
4.2.01.003    Ventas de Activos (utilidad)                  HABER Imputable
4.2.01.004    Recuperación Gastos y Seguros                 HABER Imputable
4.2.01.005    Ingresos Varios                               HABER Imputable
```

---

## 5. COSTOS DE VENTA / COSTOS DE OBRA

```
5           COSTOS                                          [AGRUPADORA]

5.1         Costos de Obra Directos                         [AGRUPADORA]

5.1.01      Mano de Obra Directa                            [AGRUPADORA]
5.1.01.001    Sueldos y Salarios Obreros                    DEBE  Imputable
5.1.01.002    Horas Extraordinarias Obra                    DEBE  Imputable
5.1.01.003    Bono de Producción Obreros                    DEBE  Imputable
5.1.01.004    AFP Empleador Obreros (SIS + Seguro Cesantía) DEBE  Imputable
5.1.01.005    Mutual de Seguridad Obreros                   DEBE  Imputable
5.1.01.006    Seguro de Cesantía Empleador Obreros          DEBE  Imputable

5.1.02      Materiales Directos                             [AGRUPADORA]
5.1.02.001    Materiales de Construcción                    DEBE  Imputable
5.1.02.002    Acero, Perfiles y Estructuras                 DEBE  Imputable
5.1.02.003    Hormigón y Áridos                             DEBE  Imputable
5.1.02.004    Instalaciones Eléctricas y Sanitarias         DEBE  Imputable
5.1.02.005    Pinturas y Revestimientos                     DEBE  Imputable
5.1.02.006    Materiales Varios de Obra                     DEBE  Imputable

5.1.03      Subcontratos                                    [AGRUPADORA]
5.1.03.001    Subcontratos Obra Civil General               DEBE  Imputable
5.1.03.002    Subcontratos Especialidades Eléctricas        DEBE  Imputable
5.1.03.003    Subcontratos Especialidades Sanitarias        DEBE  Imputable
5.1.03.004    Subcontratos Montaje Industrial               DEBE  Imputable
5.1.03.005    Subcontratos Soldadura y Estructura Metálica  DEBE  Imputable
5.1.03.006    Subcontratos Varios                           DEBE  Imputable

5.1.04      Equipos y Maquinaria de Obra                    [AGRUPADORA]
5.1.04.001    Arriendo Maquinaria Pesada                    DEBE  Imputable
5.1.04.002    Arriendo Equipos Especializados               DEBE  Imputable
5.1.04.003    Combustible y Lubricantes (Obra)              DEBE  Imputable
5.1.04.004    Mantención y Reparación Maquinaria            DEBE  Imputable
5.1.04.005    Depreciación Maquinaria Asignada a Obra       DEBE  Imputable
5.1.04.006    Depreciación Vehículos Asignados a Obra       DEBE  Imputable

5.1.05      Costos de Faena                                 [AGRUPADORA]
5.1.05.001    Arriendo Faena / Campamento                   DEBE  Imputable
5.1.05.002    Transporte Personal a Faena                   DEBE  Imputable
5.1.05.003    Alimentación Personal de Faena                DEBE  Imputable
5.1.05.004    EPP y Seguridad Industrial                    DEBE  Imputable
5.1.05.005    Exámenes Médicos Pre-Ocupacionales            DEBE  Imputable
5.1.05.006    Seguros de Obra                               DEBE  Imputable
5.1.05.007    Gastos Legales de Obra                        DEBE  Imputable
5.1.05.008    Gastos Técnicos de Obra                       DEBE  Imputable
```

---

## 6. GASTOS DE ADMINISTRACIÓN Y VENTAS

```
6           GASTOS                                          [AGRUPADORA]

6.1         Gastos de Administración                        [AGRUPADORA]

6.1.01      Remuneraciones Administración                   [AGRUPADORA]
6.1.01.001    Sueldos Personal Administrativo               DEBE  Imputable
6.1.01.002    Honorarios Profesionales                      DEBE  Imputable
6.1.01.003    AFP Empleador Administrativos                 DEBE  Imputable
6.1.01.004    Salud Empleador Administrativos               DEBE  Imputable
6.1.01.005    Mutual de Seguridad Administrativos           DEBE  Imputable
6.1.01.006    Bono y Gratificaciones Administrativos        DEBE  Imputable

6.1.02      Gastos Generales de Administración              [AGRUPADORA]
6.1.02.001    Arriendo Oficina                              DEBE  Imputable
6.1.02.002    Luz, Agua y Gas Oficina                       DEBE  Imputable
6.1.02.003    Telefonía y Internet Oficina                  DEBE  Imputable
6.1.02.004    Útiles de Oficina y Papelería                 DEBE  Imputable
6.1.02.005    Software y Licencias                          DEBE  Imputable
6.1.02.006    Seguros Administrativos                       DEBE  Imputable
6.1.02.007    Gastos de Representación                      DEBE  Imputable
6.1.02.008    Pasajes y Viáticos                            DEBE  Imputable
6.1.02.009    Mantención Vehículos Administrativos          DEBE  Imputable

6.1.03      Licitaciones y Propuestas                       [AGRUPADORA]
6.1.03.001    Gastos Presentación Licitaciones              DEBE  Imputable
6.1.03.002    Boletas Seriedad de Oferta                    DEBE  Imputable
6.1.03.003    Visitas Terreno Propuestas                    DEBE  Imputable
6.1.03.004    Asesorías Técnicas Licitaciones               DEBE  Imputable

6.1.04      Depreciaciones Administrativas                  [AGRUPADORA]
6.1.04.001    Depreciación Equipos Cómputo Admin.           DEBE  Imputable
6.1.04.002    Depreciación Muebles y Enseres                DEBE  Imputable
6.1.04.003    Amortización Intangibles Admin.               DEBE  Imputable

6.2         Gastos Financieros                              [AGRUPADORA]

6.2.01      Costos Financieros                              [AGRUPADORA]
6.2.01.001    Intereses Bancarios Créditos                  DEBE  Imputable
6.2.01.002    Intereses Leasing                             DEBE  Imputable
6.2.01.003    Comisiones Bancarias                          DEBE  Imputable
6.2.01.004    Gastos Línea de Crédito                       DEBE  Imputable
6.2.01.005    Diferencia de Cambio Desfavorable             DEBE  Imputable
6.2.01.006    Castigos y Provisiones Incobrables            DEBE  Imputable
```

---

## Template vs. Personalización

Este plan de cuentas es el **seed del template "construccion"**.
Cada empresa puede:
- Agregar cuentas hijas (ej: dividir Banco BCI en subcuentas)
- Inactivar cuentas no usadas (ej: si no tienen campamento)
- Renombrar cuentas manteniendo el código (ej: adaptar a nombre de cliente)
- NO puede cambiar la estructura de niveles 1 y 2 (rompería los estados financieros)

## Configuración para Otros Templates

Para crear el template "comercio":
- Las cuentas de clase 5 cambian: "Costo de Ventas" simple sin subgrupos de obra
- Las cuentas de clase 1.1.03 cambian: "Inventario de Productos"
- Se eliminan cuentas específicas de construcción
- Se agregan: "Cuentas por Cobrar cuotas", "Diferencias de Inventario"

Esto es configurable en el seed — no hay lógica hardcodeada en el código.
