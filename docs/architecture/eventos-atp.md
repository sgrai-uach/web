# Arquitectura y Contratos — Eventos ATP (H60–H64)

> **Módulo:** Eventos ATP  
> **Historias relacionadas:** H60, H61, H62, H63 y H64  
> **Repositorios:** `sgrai-api` y `sgrai-web`  
> **Base:** `develop` con H62 y H63 integrados

## 1. Vista general

H62 agrega una capa de consulta administrativa sobre el dominio de Eventos ATP creado en H61 y vinculado en H60.

```text
Página /gestion/admin/eventos-atp
        │
        ├── usePuedeLeerEventoAtp
        ├── useEventosAtpListado
        │       ├── URLSearchParams (filtros y paginación)
        │       └── eventosAtpService.listarEventosAtp
        │               └── GET /api/eventos-atp
        │
        ├── EventosAtpFiltros
        ├── EventosAtpTabla
        ├── EventosAtpEmptyState
        ├── Pagination
        └── EventoAtpResumenDrawer
                └── eventosAtpService.obtenerResumenEventoAtp
                        └── GET /api/eventos-atp/{id}/resumen
```

## 2. Contratos

### `GET /api/eventos-atp`

- Paginación H34: `page`, `limit`, `meta`, `total`, `totalPages`.
- Filtros: `estado`, `tipoAmenaza`, `fechaDesde`, `fechaHasta`, `busqueda`. El parámetro `delegacionId` existe en la API, pero no se expone en la interfaz H62.
- Semántica de fechas: superposición de vigencia.
- Respuesta vacía: `200` con `data: []`, `total: 0`, `meta.total: 0`.
- Cada elemento incluye `totalVinculados`, calculado con agregación por tabla.

### `GET /api/eventos-atp/{id}/resumen`

- Devuelve los datos del evento y `contadores`.
- No carga las entidades completas.
- Contadores:

```json
{
  "incidentes": 8,
  "eventosPrevencion": 3,
  "recuperaciones": 2,
  "eventosAsistenciaSocial": 1,
  "total": 14
}
```

## 3. Definición de métricas

| Contador | Tabla | Filtros |
|---|---|---|
| `incidentes` | `incidente` | `evento_atp_id = :id` |
| `eventosPrevencion` | `evento_prevencion` | `evento_atp_id = :id`, `activo = true`, `eliminado_en IS NULL` |
| `recuperaciones` | `recuperacion` | `evento_atp_id = :id`, `eliminado_en IS NULL` |
| `eventosAsistenciaSocial` | `evento_asistencia_social` | `evento_atp_id = :id`, `eliminado_en IS NULL` |
| `total` | — | Suma de los cuatro contadores |

Los contadores reflejan únicamente registros vigentes y no eliminados lógicamente.

## 4. Estrategia anti-N+1

- El listado usa `contarVinculosPorEventoAtp` con `GROUP BY` por tabla para la página solicitada.
- El resumen usa cuatro consultas de agregación fijas en paralelo.
- La cantidad de consultas no depende del número de entidades vinculadas.

## 5. RBAC

- Lectura: `eventos_atp:leer`, `eventos_atp:vincular` o Administrador.
- Creación: `eventos_atp:crear`.
- Vinculación: `eventos_atp:vincular`.
- Migración: `089_evento_atp_lectura.ts`.
- Baja lógica: `eventos_atp:eliminar` o Administrador (migración `103_evento_atp_baja_logica.ts`).
- Roles con lectura inicial: Administrador, Encargado del Centro de Mando y Supervisor.
- Política frontend: fail-closed mediante `usePuedeLeerEventoAtp`,
  `usePuedeVincularEventoAtp`, `usePuedeCrearEventoAtp` y
  `usePuedeEliminarEventoAtp`.

## 6. Persistencia de filtros

`useEventosAtpListado` sincroniza `URLSearchParams` con `window.history.replaceState`, siguiendo el patrón de `useOperativosRecuperacion`:

- `estado`
- `tipoAmenaza`
- `fechaDesde`
- `fechaHasta`
- `busqueda`
- `page`
- `limit`

Al recargar la página se reconstruye el estado desde la URL.

## 7. Componentes

| Componente | Responsabilidad |
|---|---|
| `EventosAtpFiltros` | Controles, chips y limpieza de filtros |
| `EventosAtpTabla` | Tabla, badges, delegaciones y navegación |
| `EventoAtpNivelBadge` | Badge temático de nivel de alerta |
| `EventoAtpResumenDrawer` | Drawer y contadores agregados |
| `EventosAtpEmptyState` | Estado vacío institucional |
| `Pagination` | Paginación H34 reutilizable |

## 8. Baja lógica de Eventos ATP (H63)

### Contrato

`DELETE /api/eventos-atp/{id}`

- Requiere `eventos_atp:eliminar` o rol Administrador.
- `200`: aplica `activo=false`, `eliminado_en` y `eliminado_por_id`, solo cuando no quedan operaciones activas, y emite `evento_atp:eliminado` a `admin`, `administrador`, `encargado`, `sala:encargados` y `mapa`.
- `404`: evento inexistente, inactivo o ya dado de baja.
- `409`: existen operaciones activas. Devuelve `detalles` con listas de `incidentes`, `eventosPrevencion`, `recuperaciones`, `eventosAsistenciaSocial`, `misiones` y `totales`.

### Criterios de bloqueo

| Tipo | Condición |
|---|---|
| Incidente | Estado distinto de `RESUELTO` y `NO_ABORDABLE` (se normaliza con `UPPER` y reemplazo de espacios). |
| Prevención | `activo = true`, no eliminada y estado `PLANIFICADA` o `EN_EJECUCION`. |
| Recuperación | No eliminada y estado `PLANIFICADA` o `EN_EJECUCION`. |
| Asistencia social | No eliminada y estado `PENDIENTE`, `ASIGNADO` o `EN_EVALUACION_FIBE`. |
| Misión | `PLANIFICADA`, `DESPACHADA` o `EN_CURSO`, vinculada por incidente, prevención o recuperación vigentes. |

Las entidades ya cerradas (`RESUELTO`, `NO_ABORDABLE`, `COMPLETADA`, `CANCELADA`, `FINALIZADO`, `DESCARTADO`) **no impiden la baja** y conservan su `evento_atp_id` para trazabilidad y reportería SENAPRED (CA-5).

### Frontend

- `usePuedeEliminarEventoAtp` con política fail-closed.
- `EventoAtpEliminarModal` reutilizado por listado y detalle:
  - advertencia de baja lógica con preservación del historial;
  - bloqueo de botones durante la petición y guarda síncrona anti doble envío;
  - render agrupado del `409` con `Heading` y `Chip` planos y estados en Sentence Case;
  - el detalle de operaciones activas se conserva aunque se cierre el aviso;
  - toast de éxito.
- El listado refresca y cierra el drawer si corresponde; el detalle redirige al catálogo. Ambas pantallas deduplican el eco del socket para no mostrar avisos duplicados ni refrescar dos veces.
- `useEventoAtpEliminadoSocket` escucha el evento y mantiene las interfaces sincronizadas.
- `useEventosAtpActivos` mantiene el catálogo de Eventos ATP vigentes de los filtros de Kanban, Misiones y Asistencia Social, retirando en vivo la opción del evento eliminado.

## 9. Edición y cierre de Eventos ATP (H64)

### Contrato

`PATCH /api/eventos-atp/{id}`

- Requiere `eventos_atp:editar` o rol Administrador.
- Contrato parcial: al menos un campo editable.
- Campos: nombre, descripción, tipo de amenaza, nivel de alerta, fechas y delegaciones.
- `codigo` es inmutable.
- Sincroniza `evento_atp_delegacion` por diferencia dentro de una transacción.
- Registra `actualizado_en = CURRENT_TIMESTAMP` y `actualizado_por_id`.
- Emite `evento_atp:actualizado` a `admin`, `encargado`, `supervisor` y `mapa`.

### Máquina de estados

```text
ACTIVO ──── edición de datos ───────────────► ACTIVO
ACTIVO ──── FINALIZADO + fecha real ────────► FINALIZADO
FINALIZADO ─────────────────────────────────► solo lectura
CANCELADO ──────────────────────────────────► solo lectura / legado
```

- Solo se permite `ACTIVO → FINALIZADO`.
- Al finalizar se exige la fecha real de término y se valida `>= fecha_inicio`.
- El cierre conserva todos los vínculos históricos.
- No se bloquea por operaciones activas; la baja lógica con bloqueo corresponde a H63.

### Frontend

- Ruta `/gestion/admin/eventos-atp/{id}/editar` y espejo `/admin/...`.
- `EventoAtpEditarForm` reutiliza `EventoAtpDatosSection` y `EventoAtpAlcanceSection`.
- `EventoAtpCerrarModal` confirma el cierre y captura la fecha real.
- `usePuedeEditarEventoAtp` aplica política fail-closed.
- `useEventoAtpActualizadoSocket` refresca listado, detalle y edición.
- `useEventosAtpActivos` (H63) se extiende para escuchar `evento_atp:actualizado` y sincronizar los selectores de filtros.
- Acciones “Editar” visibles solo para eventos activos y usuarios autorizados.

### Migración y RBAC

- Migración `104_evento_atp_edicion.ts`.
- Columna `actualizado_por_id`.
- Permiso `eventos_atp:editar`, asignado al Administrador.

## 10. Pruebas

- Backend: migración, esquema, repositorio, servicio, ruta, socket y OpenAPI.
- Frontend: formulario, modal de cierre, página, permisos, servicio y socket.
- H63: pruebas de baja lógica, conflicto `409`, modal, permisos y evento WebSocket.
- H64: casos documentados en `web/docs/qa/HU64_EDITAR_EVENTO_ATP_CASOS_DE_PRUEBA.md`.
- Regresión H60/H61/H62: listado, detalle, vinculación y selectores.
- E2E: checklists manuales documentados en `web/docs/qa/HU63_ELIMINAR_EVENTO_ATP_CASOS_DE_PRUEBA.md` y `web/docs/qa/HU64_EDITAR_EVENTO_ATP_CASOS_DE_PRUEBA.md`.
- No se incorpora Playwright como dependencia.
