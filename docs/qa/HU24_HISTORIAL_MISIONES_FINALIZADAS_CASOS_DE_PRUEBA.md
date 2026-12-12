# Casos de Prueba — HU-24: Historial de Misiones Finalizadas e Informes Técnicos

**Historia:** H24 (Issue #60)  
**Repositorios:** `sgrai-web` y `sgrai-api`  
**Permiso RBAC:** `misiones:leer`

## 1. Matriz de pruebas frontend

| ID | Caso | Precondición | Acción | Resultado esperado | Estado |
|---|---|---|---|---|---|
| CP-H24-WEB-01 | Mostrar pestaña Historial | Sesión Encargado con `misiones:leer` | Abrir `/gestion/centro-incidentes` | Se muestra **Historial / Misiones Finalizadas** | Pendiente |
| CP-H24-WEB-02 | Ocultar pestaña sin permiso | Sesión sin `misiones:leer` | Abrir Centro de Mando | La pestaña no se muestra; URL directa muestra Acceso Restringido | Pendiente |
| CP-H24-WEB-03 | Consulta solo COMPLETADA | Existen misiones en varios estados | Abrir la pestaña | Solo se listan misiones `COMPLETADA` | Pendiente |
| CP-H24-WEB-04 | Columnas exigidas | Existe una misión finalizada | Revisar tabla | Código, tipo, incidente, unidad, fecha inicio, fecha cierre y evaluador | Pendiente |
| CP-H24-WEB-05 | Filtro por rango de cierre | Existen misiones con distintas fechas | Seleccionar `fechaDesde`/`fechaHasta` | La tabla solo muestra misiones dentro del rango y reinicia a página 1 | Pendiente |
| CP-H24-WEB-06 | Filtro inválido | — | Ingresar desde > hasta | Se informa error de rango y no se muestran resultados inconsistentes | Pendiente |
| CP-H24-WEB-07 | Abrir informe final | Misión con `reporte_terreno` de cierre | Presionar **Ver informe** | Se abre el detalle con el informe técnico completo | Pendiente |
| CP-H24-WEB-08 | Campos del informe | Informe final con todos los datos | Revisar bloque de informes | Resumen, acciones, personas, daños, observaciones y estado final | Pendiente |
| CP-H24-WEB-09 | Galería y lightbox | Informe con imagen, video y PDF | Presionar miniatura | Se abre el visor correspondiente y `Esc` lo cierra | Pendiente |
| CP-H24-WEB-10 | Alerta por damnificados | Informe final con `personasAfectadas > 0` | Abrir detalle | Banner de seguimiento social visible | Pendiente |
| CP-H24-WEB-11 | Alerta por apoyo adicional | Informe final con `requiereApoyoAdicional = true` | Abrir detalle | Banner de seguimiento social visible | Pendiente |
| CP-H24-WEB-12 | Sin alerta | Informe final sin damnificados, apoyo ni FIBE | Abrir detalle | No se muestra el banner | Pendiente |
| CP-H24-WEB-13 | CTA H25 | Banner visible y usuario con acceso al incidente | Presionar **Ver incidente y derivar (H25)** | Se cierra el detalle y se abre el drawer del incidente | Pendiente |
| CP-H24-WEB-14 | Estado vacío | No existen misiones completadas | Abrir pestaña | Mensaje *"No se encontraron misiones finalizadas"* | Pendiente |
| CP-H24-WEB-15 | Error 403 | API responde `403` | Abrir pestaña | Pantalla **Acceso Restringido** | Pendiente |

## 2. Matriz de pruebas backend

| ID | Caso | Acción | Resultado esperado | Estado |
|---|---|---|---|---|
| CP-H24-API-01 | RBAC sin token | `GET /api/misiones` sin `Authorization` | `401 Unauthorized` | Pendiente |
| CP-H24-API-02 | RBAC sin permiso | `GET /api/misiones` con usuario sin `misiones:leer` | `403 Forbidden` | Pendiente |
| CP-H24-API-03 | Historial | `GET /api/misiones?estado=COMPLETADA` con Encargado | `200 OK`, solo misiones completadas y paginación H34 | Pendiente |
| CP-H24-API-04 | Fechas de cierre | `fechaDesde`/`fechaHasta` válidos | Filtra por `mision.fecha_cierre` en `America/Santiago` | Pendiente |
| CP-H24-API-05 | Rango inválido | `fechaDesde > fechaHasta` o rango > 366 días | `400 Bad Request` | Pendiente |
| CP-H24-API-06 | Evaluador | Misión con informe final | `evaluadorId` y `evaluadorNombre` del último reporte | Pendiente |
| CP-H24-API-07 | Detalle completo | `GET /api/misiones/{id}` de misión completada | `reportesTerreno[]` con todos los campos y `adjuntos[]` | Pendiente |
| CP-H24-API-08 | Compatibilidad PWA | `GET /api/misiones?patrullaId=...` con permiso `misiones:terreno:verificar` | `200 OK` | Pendiente |
| CP-H24-API-09 | Contrato OpenAPI | `GET /openapi.json` | Query con fechas, orden `fechaCierre`, `evaluadorNombre` y `403` documentado | Pendiente |

## 3. Pruebas automatizadas asociadas

- `api/src/modules/misiones/__tests__/mision-listado.test.ts`
- `api/src/modules/misiones/__tests__/mision-listado.repository.test.ts`
- `api/src/modules/misiones/__tests__/mision.service.test.ts`
- `api/src/app/api/misiones/__tests__/route.test.ts`
- `web/src/components/mando/historial/__tests__/HistorialMisionesView.test.tsx`
- `web/src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx`
- `web/src/hooks/__tests__/useMisiones.test.ts`
- `web/src/hooks/__tests__/usePermisosMando.test.tsx`
- `web/src/services/__tests__/misionesService.test.ts`
