# Manual de Usuario — H46: Exportar Informe ALFA Oficial para SENAPRED

- **Rol dirigido:** Supervisor Estratégico (`SUPERVISOR`) y Administrador (`ADMIN`).
- **Ruta del módulo:** `/gestion/reportes`
- **Permiso RBAC requerido:** `reportes:senapred:exportar`

---

## 1. Objetivo

Permitir al Supervisor Estratégico generar, revisar y descargar el **Informe ALFA — Sistema de Evaluación de Daños y Necesidades** en el formato oficial de **SENAPRED**, vinculado directamente a un **Evento ATP** específico (con corte temporal y delegación opcionales), consolidando automáticamente los datos levantados en terreno (`sgrai-pwa`) y en Asistencia Social / Ficha FIBE (`sgrai-web`).

---

## 2. Pasos para Generar y Descargar el Informe ALFA

1. **Ingresar al módulo:**
   - En la barra lateral izquierda, bajo **Estratégico**, selecciona **Reportes SENAPRED**, o bien haz clic en **Generar Informe ALFA** desde el resumen de un Evento ATP.
2. **Seleccionar el Evento ATP (obligatorio):**
   - Elige el Evento ATP correspondiente (ej. `ATP-2026-0001`). Opcionalmente puedes acotar por **Delegación municipal** o un **corte de fechas**.
   - El sistema consulta `GET /api/reportes/senapred/alfa37g/borrador` y precarga automáticamente las 10 secciones del formulario oficial.
3. **Revisar y completar las 10 secciones:**
   - **Encabezado (`N°`), 1. Identificación y 2. Ocurrencia:** Verifica el correlativo anual autogenerado (`<N> A/<AÑO>`), tu contacto (`Nombre - Teléfono`) y la fecha/hora de ocurrencia del evento.
   - **3. Tipo de Evento:** Confirma la casilla oficial SENAPRED preseleccionada (ej. `Meteorológico`) o ajusta si corresponde.
   - **4. Afectación a Personas:** Revisa la matriz `Adultas (H/M)` y `NNA* (H/M)` precargada desde los integrantes censados en terreno y FIBE; completa o ajusta cualquier categoría si existen registros históricos sin desagregación.
   - **5. Daño a Viviendas:** Verifica los totales de **Daño Menor**, **Daño Mayor** y **Destruida**.
   - **6–9. Decisiones, Recursos, Necesidades y Observaciones:** Ajusta o complementa los textos redactados automáticamente por SGRAI.
   - **10. Responsable y Formato:** Confirma tu identificación y elige **PDF Oficial (Informe ALFA)** (1 página horizontal con logo SENAPRED) o **CSV / Excel UTF-8**.
4. **Presionar `Exportar Informe ALFA`:**
   - El sistema registra auditoría persistente con el correlativo anual y descarga el archivo oficial.

---

## 3. Trazabilidad Técnica

- **Backend (`sgrai-api`):** `GET /api/reportes/senapred/alfa37g/borrador` y `POST /api/reportes/senapred/alfa37g`, documentados en `docs/api/reporteria-y-analitica.md` del repositorio `api`.
