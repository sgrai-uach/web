# Arquitectura y Contratos — Listado de Eventos ATP (H62)

> **Módulo:** Eventos ATP  
> **Historias relacionadas:** H60, H61 y H62  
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

## 8. Pruebas

- Backend: esquema, repositorio, servicio, rutas y contrato vacío.
- Frontend: hook de listado, filtros, tabla, drawer, servicio y página.
- E2E: checklist manual documentada en `web/docs/qa/HU62_LISTADO_EVENTOS_ATP_CASOS_DE_PRUEBA.md`.
- No se incorpora Playwright como dependencia.
