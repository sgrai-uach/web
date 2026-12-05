# Guía Técnica: Integración Cartográfica Leaflet y Estándares de Marcadores (H19)

## 1. Carga Dinámica SSR-Safe en Next.js

Leaflet accede directamente a objetos del DOM (`window`, `document`), por lo que nunca debe importarse en el bundle de servidor (SSR). En `sgrai-web`:

- El contenedor [MapaOperativoMando.tsx](../../src/components/mando/MapaOperativoMando.tsx) carga [MapaOperativoMandoInner.tsx](../../src/components/mando/MapaOperativoMandoInner.tsx) mediante `next/dynamic(..., { ssr: false })`.
- Los estilos base `leaflet/dist/leaflet.css` se importan únicamente dentro de `MapaOperativoMandoInner.tsx`.

## 2. Coordenadas de Referencia Comunal y Formato GeoJSON

- **Centro base DGRD (Comuna de Valdivia):** `lat: -39.8142, lng: -73.2459` (zoom inicial `13`, SRID `EPSG:4326`), definido en [src/types/mapa.ts](../../src/types/mapa.ts) (`VALDIVIA_CENTER`, `VALDIVIA_DEFAULT_ZOOM`).
- **Conversión obligatoria:** Los endpoints `GET /api/incidentes/mapa` y `GET /api/recursos/terreno/mapa` de `sgrai-api` retornan GeoJSON estándar `[longitud, latitud]`. Todo consumo hacia Leaflet debe pasar por `geoJsonCoordsToLatLng(coordinates)` para invertir a `[latitud, longitud]`.

## 3. Estándar de Marcadores SVG (`lucide-react`)

Queda prohibido el uso de emojis o caracteres Unicode informales. Todos los marcadores se generan en [src/components/mando/mapaIconHelpers.ts](../../src/components/mando/mapaIconHelpers.ts) usando `renderToStaticMarkup` sobre íconos de `lucide-react` y tokens institucionales de `src/styles/tokens.css`:

| Capa / Elemento | Ícono `lucide-react` | Paleta Institucional | Comportamiento Especial |
|---|---|---|---|
| **Incidentes activos** | `AlertTriangle` (o `HeartHandshake` si es FIBE) | `--color-danger` (`#D32F2F`), `--color-warning` (`#E65100`), `--color-primary-teal` (`#1B6F7D`), `--color-text-muted` (`#5F676E`) | Badge `FIBE` y anillo naranja al activar filtro FIBE |
| **Patrullas verificadoras** | `Shield` | Fondo `--color-primary-teal-dark` (`#14505A`), borde `--color-accent-mint` (`#4FAE9B`) | Atenuación (`opacity: 0.58`) si `ubicacionReciente === false` |
| **Cuadrillas operativas** | `HardHat` | Fondo `--color-charcoal` (`#3B3F45`), borde `--color-warning` (`#E65100`) | Atenuación si señal > 30 min |
| **Asistentes sociales** | `HeartHandshake` | Fondo `--color-primary-teal` (`#1B6F7D`), borde `--color-sage` (`#A9CBA4`) | Atenuación si señal > 30 min |
| **Eventos de Prevención / Recuperación** | `ShieldAlert` / `PackageCheck` | Ámbar (`#D97706`) / Esmeralda (`#0D9488`) | Enlaces directos al detalle de evento ATP |

## 4. Tiempo Real (Socket.io sala `mapa`)

El hook [useMapaEncargado.ts](../../src/hooks/useMapaEncargado.ts) se suscribe con token JWT a la sala restringida `mapa` y reacciona ante `telemetria:posicion`, `telemetria:inactiva`, `incidente:creado`, `incidente:actualizado`, `patrulla:actualizada`, `patrulla:liberada`, `mision:asignada` y `mision:actualizada`.
