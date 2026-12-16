# Arquitectura y Contratos — Eventos ATP (H60–H63)

> **Módulo:** Eventos ATP  
> **Historias relacionadas:** H60, H61, H62 y H63
> **Repositorios:** `sgrai-api` y `sgrai-web`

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
- Baja lógica: `eventos_atp:eliminar` o Administrador (migración `100_evento_atp_baja_logica.ts`).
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

## 9. Pruebas

- Backend: esquema, repositorio, servicio, rutas y contrato vacío.
- Frontend: hook de listado, filtros, tabla, drawer, servicio y página.
- H63: pruebas de baja lógica, conflicto `409`, modal, permisos y evento WebSocket.
- E2E: checklist manual documentada en `web/docs/qa/HU63_ELIMINAR_EVENTO_ATP_CASOS_DE_PRUEBA.md`.
- No se incorpora Playwright como dependencia.
