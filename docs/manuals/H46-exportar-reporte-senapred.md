# Manual de Usuario — H46: Exportar Reporte a SENAPRED (Informe Alfa 37G)

- **Rol dirigido:** Supervisor Estratégico (`SUPERVISOR`) y Administrador (`ADMIN`).
- **Ruta del módulo:** `/gestion/reportes`
- **Permiso RBAC requerido:** `reportes:senapred:exportar`

---

## 1. Objetivo

Permitir al Supervisor Estratégico generar, descargar y auditar el **Informe Alfa 37G** consolidado en el formato exigido por **SENAPRED**, integrando en un solo documento el resumen comunal de eventos, catastro de personas y familias afectadas, evaluación habitacional por nivel de daño y despliegue de recursos tácticos y cuadrillas.

---

## 2. Pasos para Generar y Descargar el Informe Alfa 37G

1. **Ingresar al módulo:**
   - En la barra lateral izquierda, bajo el grupo **Estratégico**, selecciona **Reportes SENAPRED**.
   - También puedes acceder desde la tarjeta **Reportes SENAPRED (Alfa 37G)** en `/gestion` o mediante el botón **Exportar Alfa 37G** en `/gestion/dashboard` (el cual precarga automáticamente el rango de fechas, delegación y Evento ATP activos).
2. **Definir el período obligatorio:**
   - Utiliza los atajos rápidos (**Hoy**, **Últimos 7 días**, **Mes actual**, **Trimestre**) o ingresa manualmente **Fecha desde** y **Fecha hasta** (máximo 366 días).
3. **Aplicar filtros opcionales:**
   - **Delegación municipal:** Selecciona una delegación específica o deja *"Todas las delegaciones comunales"* para el consolidado comunal.
   - **Evento ATP asociado:** Selecciona una Alerta Temprana Preventiva si deseas acotar el informe a una contingencia específica.
4. **Elegir el formato de salida:**
   - **PDF Formal (Informe Alfa 37G):** Documento institucional multipágina listo para firma, timbre y envío oficial a SENAPRED.
   - **CSV / Excel UTF-8:** Tabla delimitada por `;` con BOM UTF-8 compatible con Microsoft Excel y LibreOffice Calc.
5. **Presionar `Exportar SENAPRED`:**
   - El sistema invocará `GET /api/reportes/senapred/alfa37g`, descargará el archivo en tu navegador y mostrará en pantalla la tarjeta de confirmación con el **nombre de archivo** y el **Folio de Auditoría** (`UUID`).

---

## 3. Interpretación de Secciones del Informe

- **Sección I (Identificación):** Banda superior destacada con **Fecha y Hora de Emisión** (Chile) y período informado, más jurisdicción (Región de Los Ríos / Provincia de Valdivia / Comuna de Valdivia), delegación y Evento ATP.
- **Sección II (Resumen Comunal de Eventos):** Incidentes por estado ICS, prioridad, tipología, delegación y operativos de prevención y recuperación.
- **Sección III (Catastro de Personas y Familias):** Personas afectadas, familias, niños, adultos mayores, personas con discapacidad, electrodependientes, mascotas y casos FIBE (aplicando regla anti-doble conteo cuando un incidente cuenta con ficha social).
- **Sección IV (Evaluación Habitacional):** Clasificación oficial SENAPRED de viviendas en *Sin daño*, *Daño Menor (habitable)*, *Daño Mayor (no habitable)* y *Destruida / Inhabitable*.
- **Sección V (Despliegue de Recursos y Cuadrillas):** Misiones desplegadas, cuadrillas movilizadas con horas-hombre, patrullas verificadoras e insumos logísticos movilizados y consumidos.
- **Sección VI (Datos de Emisión y Trazabilidad):** Identificación completa de quien emitió el informe (nombre, RUT, rol institucional, correo, delegación), fecha/hora de emisión, Folio de Auditoría y archivo generado.

---

## 4. Casos Especiales y Mensajes de Error

- **Sin permiso `reportes:senapred:exportar` (`403`):** Se muestra la pantalla de acceso denegado institucional; solicita al Administrador asignar el permiso a tu rol.
- **Rango mayor a 366 días o `Fecha desde` posterior a `Fecha hasta` (`400`):** El botón **Exportar SENAPRED** permanece deshabilitado hasta corregir las fechas.
- **Delegación o Evento ATP inexistente (`404`):** Recarga la página para actualizar los catálogos disponibles.

---

## 5. Trazabilidad Técnica

- **Backend (`sgrai-api`):** Endpoint `GET /api/reportes/senapred/alfa37g`, mapeo taxonómico SENAPRED y registro de auditoría en `auditoria_exportacion_reporte` documentados en `docs/api/reporteria-y-analitica.md` del repositorio `sgrai-api`.
