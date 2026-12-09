# Casos de Prueba — H64: Editar Evento ATP (Web)

> **Módulo:** Administración / Eventos ATP  
> **Ruta:** `/gestion/admin/eventos-atp/{id}/editar`  
> **Permiso:** `eventos_atp:editar` + `eventos_atp:leer`  
> **Rama:** `feature/h64-editar-evento-atp`  
> **Base:** `develop` con H62 integrado

---

## 1. Alcance

Validar la precarga del formulario, la edición de datos y nivel de alerta, la validación de fechas, el cierre explícito con fecha real, el manejo de errores y la sincronización WebSocket.

## 2. Casos de prueba

| ID | Caso | Precondición | Acción | Resultado esperado |
|---|---|---|---|---|
| CP-H64-WEB-01 | Acceso al formulario | Usuario con `editar` y `leer` | Navegar a `/{id}/editar` | Formulario precargado |
| CP-H64-WEB-02 | Acceso denegado | Usuario sin `eventos_atp:editar` | Navegar a la ruta | Pantalla de Acceso Restringido |
| CP-H64-WEB-03 | Precarga de datos | Evento activo | Abrir formulario | Nombre, descripción, amenaza, alerta, fechas y delegaciones actuales |
| CP-H64-WEB-04 | Código inmutable | Evento activo | Abrir formulario | Código visible y deshabilitado |
| CP-H64-WEB-05 | Edición de datos y alerta | Evento activo | Cambiar nombre y alerta; guardar | `PATCH` con los cambios; toast de éxito; redirección al detalle |
| CP-H64-WEB-06 | Validación término < inicio | Evento activo | Ingresar término anterior; guardar | Error de validación; no se envía `PATCH` |
| CP-H64-WEB-07 | Confirmación de cierre | Evento activo | Seleccionar “Finalizar Evento ATP” | Se abre modal con advertencia y fecha real |
| CP-H64-WEB-08 | Cierre sin fecha real | Modal abierto | Vaciar fecha; confirmar | Error que exige la fecha real; no se envía `PATCH` |
| CP-H64-WEB-09 | Cierre válido | Modal abierto | Ingresar fecha real válida; confirmar | `PATCH` con `estado: FINALIZADO`; redirección |
| CP-H64-WEB-10 | Cancelar cierre | Modal abierto | Cancelar | Estado vuelve a `ACTIVO`; no se envía `PATCH` |
| CP-H64-WEB-11 | Evento finalizado | Evento `FINALIZADO` | Abrir formulario | Solo lectura; sin botón guardar |
| CP-H64-WEB-12 | 409 de concurrencia | Evento finalizado por otro usuario | Guardar | Aviso de error y modo solo lectura |
| CP-H64-WEB-13 | 403 del servidor | Sesión sin permiso | Guardar | Mensaje que cita `eventos_atp:editar` |
| CP-H64-WEB-14 | 404 | Evento eliminado o inexistente | Abrir ruta | Aviso de no encontrado |
| CP-H64-WEB-15 | Acción Editar en listado | Usuario con permiso; evento activo | Ver columna Acciones | Enlace a `/{id}/editar` sin abrir el drawer |
| CP-H64-WEB-16 | Acción Editar en detalle | Usuario con permiso; evento activo | Ver cabecera | Botón “Editar Evento ATP” |
| CP-H64-WEB-17 | Sin acción Editar | Evento finalizado | Ver listado/detalle | No se muestra la acción |
| CP-H64-WEB-18 | WebSocket actualizado | Dos sesiones abiertas | Editar en una sesión | La otra refresca listado/detalle/selector |
| CP-H64-WEB-19 | Selector de vinculación | Evento finalizado | Abrir selector en H60 | El evento finalizado ya no aparece como opción activa |
| CP-H64-WEB-20 | Regresión H62 | Evento editado | Volver al listado | Se muestran los datos actualizados y el estado correcto |

## 3. Comandos

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
```

Pruebas focalizadas:

```bash
npx vitest run \
  src/components/admin/eventos-atp/__tests__/EventoAtpEditarForm.test.tsx \
  "src/app/(admin)/admin/eventos-atp/[id]/editar/__tests__/page.test.tsx" \
  src/services/__tests__/eventosAtpService.test.ts \
  src/hooks/__tests__/usePuedeEditarEventoAtp.test.tsx \
  src/hooks/__tests__/useEventoAtpActualizadoSocket.test.tsx
```

## 4. Documentos relacionados

- [Manual H64](../manuals/H64-editar-evento-atp.md)
- [Arquitectura Eventos ATP](../architecture/eventos-atp.md)
- [QA API H64](../../../api/docs/qa/HU64_EDITAR_EVENTO_ATP_CASOS_DE_PRUEBA.md)
