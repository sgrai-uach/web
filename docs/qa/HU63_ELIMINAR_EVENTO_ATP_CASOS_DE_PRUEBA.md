# Casos de Prueba QA — H63: Eliminar Evento ATP (Baja Lógica)

> **Módulo:** Administración y Gestión Territorial / Eventos ATP  
> **Historia:** H63  
> **Repositorios:** `sgrai-web` y `sgrai-api`  
> **Rutas:** `/gestion/admin/eventos-atp` y `/admin/eventos-atp`

## 1. Criterios cubiertos

- Acción de eliminación visible en listado y detalle solo para Administrador.
- Modal de confirmación con advertencia de impacto.
- Bloqueo de botones durante la petición.
- Manejo del `409 Conflict` con listado de entidades vinculadas, sin importar su estado.
- Toast y refresco/redirección tras la baja exitosa.
- Actualización reactiva por WebSocket.

## 2. Casos de prueba Web

| ID | Caso | Precondición | Acción | Resultado esperado | Prioridad |
|---|---|---|---|---|---|
| CP-H63-WEB-01 | Acción en listado | Sesión Administrador | Abrir catálogo | Botón **Eliminar** visible en cada fila | Crítica |
| CP-H63-WEB-02 | Acción oculta | Encargado sin `eventos_atp:eliminar` | Abrir catálogo | No aparece **Eliminar** | Crítica |
| CP-H63-WEB-03 | Acción en detalle | Sesión Administrador | Abrir detalle | Botón **Eliminar Evento ATP** visible en cabecera | Crítica |
| CP-H63-WEB-04 | Apertura del modal | Evento visible | Clic en Eliminar | Modal muestra código, nombre, estado, advertencia de baja lógica y auditoría SENAPRED | Crítica |
| CP-H63-WEB-05 | Cancelar | Modal abierto | Clic en Cancelar o tecla Escape | Modal se cierra sin llamar a la API | Alta |
| CP-H63-WEB-06 | Petición en curso | Evento sin entidades vinculadas | Confirmar | Botones deshabilitados y texto **Eliminando...** | Alta |
| CP-H63-WEB-07 | Baja exitosa desde listado | Evento sin entidades vinculadas | Confirmar | Toast de éxito, fila desaparece y listado se refresca | Crítica |
| CP-H63-WEB-08 | Baja exitosa desde detalle | Evento sin entidades vinculadas | Confirmar | Toast de éxito y redirección al catálogo | Crítica |
| CP-H63-WEB-09 | Conflicto 409 | Incidente vinculado, incluso `RESUELTO` | Confirmar | InlineNotice de advertencia y listado de incidentes con código y estado | Crítica |
| CP-H63-WEB-10 | Conflicto múltiple | Incidente, prevención, recuperación, asistencia social y misión vinculados | Confirmar | Se muestran los cinco grupos y el total de entidades vinculadas | Crítica |
| CP-H63-WEB-11 | Confirmación bloqueada tras 409 | Modal con conflicto | Observar botón confirmar | Permanece deshabilitado; solo se puede cerrar | Alta |
| CP-H63-WEB-12 | 404 | Evento ya eliminado | Confirmar | Mensaje “no existe o ya fue dado de baja” | Alta |
| CP-H63-WEB-13 | 403 | Usuario sin permiso | Intentar confirmar por API/UI | Mensaje que cita `eventos_atp:eliminar` | Alta |
| CP-H63-WEB-14 | Tiempo real en listado | Listado abierto en otra sesión | Otro Administrador elimina el evento | El listado se refresca y cierra el drawer si estaba abierto | Alta |
| CP-H63-WEB-15 | Tiempo real en detalle | Detalle abierto en otra sesión | Otro Administrador elimina el evento | Se muestra advertencia y se redirige al catálogo | Alta |
| CP-H63-WEB-16 | Accesibilidad | Modal abierto | Navegar con teclado | Foco y cierre con Escape; diálogo con `aria-modal` y título asociado | Media |
| CP-H63-WEB-17 | Sin permiso de lectura | Usuario sin `eventos_atp:leer` | Navegar a la ruta | Pantalla **Acceso Restringido** | Alta |

## 3. Pruebas automatizadas

Archivos principales:

- `web/src/hooks/__tests__/usePuedeEliminarEventoAtp.test.tsx`
- `web/src/components/admin/eventos-atp/__tests__/EventoAtpEliminarModal.test.tsx`
- `web/src/components/admin/eventos-atp/__tests__/EventosAtpTabla.test.tsx`
- `web/src/services/__tests__/eventosAtpService.test.ts`
- `web/src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx`
- `web/src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx`

## 4. Evidencia para el PR

- `npx vitest run` de los archivos anteriores.
- `npm run lint`, `npx tsc --noEmit` y `npm run build`.
- Captura del modal con conflicto `409`.
- Captura o descripción del toast posterior a la baja.
- Verificación de los tipos generados desde `/openapi.json`.
