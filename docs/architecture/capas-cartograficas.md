# Guía Técnica de Capas Cartográficas y Modo Solo Lectura (`sgrai-web`)

Este documento detalla la arquitectura frontend de las capas geoespaciales integrales introducidas en **HU-49** y su convivencia sin regresiones con el Mapa Operativo del Centro de Mando (**HU-19 / HU-29 / HU-30 / HU-70**).

---

## 1. Componentes y Responsabilidades

| Archivo | Rol |
|---|---|
| `src/types/mapaIntegral.ts` | Contratos derivados directamente de `src/types/api-generated.d.ts` (OpenAPI `0.14.0`). |
| `src/services/mapaIntegralService.ts` | Cliente DAL basado en `openapi-fetch` (`apiClient`) para las 5 capas REST. |
| `src/hooks/usePermisoMapaIntegral.ts` | Guard RBAC *Fail-Closed* estricto para `geolocalizacion:mapa:leer` (sin chequeos por nombre de rol). |
| `src/hooks/useMapaIntegralSupervisor.ts` | Hidratación paralela, filtro por `delegacionId`, detección de `meta.truncado`, manejo de `403` y suscripción Socket.io (`mapa` + `supervisor`). |
| `src/components/mando/MapaOperativoMando.tsx` | Componente contenedor compartido (exportado también como alias `MapaCentroMando`) con soporte `readOnly` y `modoIntegral`. |
| `src/components/mando/MapaOperativoMandoInner.tsx` | Capa Leaflet (`L.map`, `L.geoJSON` en `delegacionesPane`, marcadores `draggable: false`, círculos de precisión y centrado en Valdivia `[-39.8142, -73.2459]`). |
| `src/components/mando/mapaCapasHelpers.ts` | Generación de simbología SVG y popups sanitizados contra XSS con clases de CSS Modules (`MapaOperativoMando.module.css`). |
| `src/components/mando/mapaTelemetriaHelpers.ts` | Enriquecimiento de unidades en terreno y diferenciación visual entre señal en vivo (`senalActiva: true`) y última posición persistida (`senalActiva: false`). |

---

## 2. Convivencia H19 (Centro de Mando) vs H49 (Supervisor)

`MapaOperativoMando` mantiene **dos modos de operación compatibles**:

1. **Modo Táctico H19 (`readOnly={false}`, `modoIntegral={false}` — por defecto en `KanbanBoard.tsx`):**
   - Consume incidentes del tablero Kanban, eventos operativos de prevención/recuperación y `useMapaTelemetria` (posiciones en vivo de Redis).
   - Permite botones de creación (`Crear Prevención`, `Crear Recuperación`) y acciones en popups (`Ver Detalle del Incidente`, `Ficha de Cuadrilla`, enlace a detalle de recuperación).
2. **Modo Integral Solo Lectura H49 (`readOnly={true}`, `modoIntegral={true}` en `/gestion/supervisor/mapa`):**
   - Bloquea en UI todo botón/enlace de acción táctica, creación o despacho y marca todos los marcadores con `draggable: false`.
   - Recibe las 5 capas desde `useMapaIntegralSupervisor` evitando duplicar fetches en `useMapaTelemetria`.

---

## 3. Contrato de las 5 Capas y Casos Borde

| Capa | Endpoint (`openapi-fetch`) | Eventos WebSocket que refrescan/actualizan | Casos Borde |
|---|---|---|---|
| **1. Incidentes activos** | `GET /api/incidentes/mapa` | `incidente:actualizado`, `mision:asignada`, `mision:actualizada` | Omite PII de informante; si `meta.truncado === true` (tope `2000`), muestra aviso para acotar por delegación. |
| **2. Puntos críticos** | `GET /api/puntos-criticos/mapa` | `punto_critico:creado`, `punto_critico:actualizado`, `punto_critico:eliminado`, `prevencion:creada`, `recuperacion:creada`, `recuperacion:actualizada`, `evento_atp:creado` | Simbología romboidal por `prioridad` (`BAJA`, `MEDIA`, `ALTA`, `CRITICA`). |
| **3. Recursos individuales** | `GET /api/recursos/mapa` | `recurso:eliminado`, `recurso:actualizado`, `cuadrilla:actualizada` | Solo activos individuales no asignados a cuadrillas (`DISPONIBLE`, `BAJO_STOCK`, `EN_MANTENCION`). |
| **4. Unidades en terreno** | `GET /api/geolocalizacion/posiciones?incluirUltimaPersistida=true` | `telemetria:posicion`, `telemetria:inactiva`, `patrulla:creada/actualizada/liberada/desactivada`, `cuadrilla:actualizada`, `mision:asignada/actualizada` | `telemetria:posicion` actualiza coordenadas in situ con monotonicidad temporal; `telemetria:inactiva` degrada a `senalActiva: false` y revalida contra REST. |
| **5. Límites delegaciones** | `GET /api/delegaciones/limites` | Carga inicial / filtro por delegación | `esGeometriaPoligonoValida()` omite con seguridad polígonos con `geometry: null` sin lanzar excepciones y muestra aviso informativo si ninguna delegación posee cartografía cargada. |

