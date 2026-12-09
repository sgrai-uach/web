# Arquitectura y Contratos — Eventos ATP (H60–H64)

> **Módulo:** Eventos ATP  
> **Historias relacionadas:** H60, H61, H62 y H64  
> **Repositorios:** `sgrai-api` y `sgrai-web`  
> **Base:** `develop` con H62 integrado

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

- Lectura: `eventos_atp:leer` o Administrador.
- Creación: `eventos_atp:crear`.
- Vinculación: `eventos_atp:vincular`.
- Migración: `089_evento_atp_lectura.ts`.
- Roles con lectura inicial: Administrador, Encargado del Centro de Mando y Supervisor.
- Política frontend: fail-closed mediante `usePuedeLeerEventoAtp`.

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

## 8. Edición y cierre de Eventos ATP (H64)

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
- `useEventoAtpActualizadoSocket` refresca listado, detalle y selectores.
- Acciones “Editar” visibles solo para eventos activos y usuarios autorizados.

### Migración y RBAC

- Migración `100_evento_atp_edicion.ts`.
- Columna `actualizado_por_id`.
- Permiso `eventos_atp:editar`, asignado al Administrador.

## 9. Pruebas

- Backend: migración, esquema, repositorio, servicio, ruta, socket y OpenAPI.
- Frontend: formulario, modal de cierre, página, permisos, servicio y socket.
- H64: casos documentados en `web/docs/qa/HU64_EDITAR_EVENTO_ATP_CASOS_DE_PRUEBA.md`.
- Regresión H60/H61/H62: listado, detalle, vinculación y selectores.
- No se incorpora Playwright como dependencia.
