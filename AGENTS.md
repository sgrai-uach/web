# AGENTS.md — `sgrai-web` (`web/`)

Este archivo define el contexto arquitectónico, el sistema de diseño institucional y las reglas operativas para cualquier asistente de IA que trabaje sobre `sgrai-web` (`sgrai-web@0.10.0`), la **plataforma web** del Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) de la Dirección de Gestión de Riesgos de Desastres (DGRD) de la Ilustre Municipalidad de Valdivia.

---

## 1. Rol del Repositorio y Mapa de Vistas

`sgrai-web` agrupa **todos los roles de escritorio/navegador**, incluido el portal ciudadano público. **No contiene lógica de negocio propia**: consume `sgrai-api` vía HTTPS/REST (`openapi-fetch`) y `socket.io-client`.

| Rol | Rutas principales (`src/app/`) | Acciones clave |
|---|---|---|
| **Informante (Ciudadanía)** | `/ciudadania`, `/ciudadania/reportar`, `/ciudadania/seguimiento/[codigo]` (y alias `/reportar`, `/seguimiento`) | Reporte guiado de incidentes, seguimiento por código, llamada directa |
| **Call Center** | `/gestion/callcenter`, `/gestion/callcenter/manual` | Bandeja de avisos, verificación, ingreso manual de incidentes |
| **Encargado (Centro de Mando)** | `/gestion/centro-incidentes`, `/eventos-atp/prevencion/[id]`, `/eventos-atp/recuperacion/[id]` | Tablero Kanban ICS, derivación a cuadrante, despacho de patrullas/cuadrillas/recursos, timeline de misión |
| **Supervisor / Encargado Comunal** | `/gestion/dashboard`, `/gestion/reportes`, `/gestion/supervisor/mapa`, `/gestion/supervisor/incidentes`, `/gestion/supervisor/misiones` | KPIs, exportación SENAPRED (Informe Alfa 37G), mapa integral comunal, listados transversales |
| **Administrador** | `/gestion/admin/roles-permisos`, `/gestion/admin/configuracion`, `/gestion/admin/empleados`, `/gestion/admin/recursos`, `/gestion/admin/cuadrillas`, `/gestion/admin/patrullas`, `/gestion/admin/puntos-criticos`, `/gestion/admin/eventos-atp` | CRUD de roles y matriz de permisos, configuración del sistema y catálogo de tipos de afectación, personal, inventario logístico, unidades, puntos críticos y eventos ATP |
| **Asistente Social** | `/gestion/asistente-social`, `/gestion/asistente-social/nuevo`, `/gestion/asistente-social/personal` | Levantamiento de Fichas FIBE y gestión de casos sociales |

> **Exclusión:** Los roles **Patrulla Verificadora** y **Delegado de Cuadrilla** operan en `sgrai-pwa` (`../web-app/`, bajo `/terreno`), no en este repositorio.

---

## 2. Stack Tecnológico y Estructura Interna

- **Framework:** Next.js `16.5.3` (React 19, `output: "standalone"`, `agentRules: false`, build con `--webpack`) y TypeScript estricto.
- **Proxy / Middleware y Rewrites:** `src/proxy.ts` para control de rutas y `next.config.ts` con rewrites hacia `apiBackendUrl` (`/api/:path*`, `/uploads/:path*`) y `pwaTerrenoUrl` (`/terreno/:path*`).
- **Mapas (GIS):** Leaflet + OpenStreetMap (`src/lib/maps/`).
- **Tiempo real:** `socket.io-client` (`src/lib/socket/`).
- **Autenticación y Permisos:** Cookie `HttpOnly` `sgrai_auth_token`, `src/context/AuthContext.tsx` (`useAuth().tienePermiso(...)`), `src/context/SimulatedSessionContext.tsx`.
- **Testing:** Vitest + React Testing Library (`npm test`).

### Organización de `src/`

- `src/app/`: Grupos de rutas `(auth)`, `(ciudadania)`, `(informante)`, `(gestion)`, `(admin)`, `(callcenter)`, `(mando)`, `(asistente-social)`.
- `src/components/ui/`: Primitivas obligatorias (`Button`, `Chip`, `Heading`, `InlineNotice`, `Input`, `Select`, `Textarea`, `Toast`).
- `src/components/layout/`: `AppHeader`, `AppSidebar`, `navItems.ts`, `HeaderUserWidget`.
- `src/services/`, `src/hooks/`, `src/types/`, `src/lib/` (`api`, `constants`, `maps`, `socket`, `utils`, `validations`).

---

## 3. Guía Visual: Identidad Municipalidad de Valdivia (Flat UI)

Toda interfaz debe seguir la identidad visual institucional (ver [../docs/diseno/design-system-web.md](../docs/diseno/design-system-web.md) y [../docs/diseno/components-web.md](../docs/diseno/components-web.md)):

- **Paleta principal (Manual de Marca 2021 + WCAG AA/AAA):**
  - `--color-primary-teal: #2D5E6E` · `--color-primary-teal-dark: #1F4552` · `--color-accent-mint: #2E7D6B` · `--color-sage: #A0D0AD` (`--color-brand-green`) · `--color-brand-coral: #F39772`
  - `--color-charcoal: #3B3C43` · `--color-charcoal-dark: #24252A` · `--color-bg-light: #ECEFF3` · `--color-white: #FFFFFF`
  - `--color-text-dark: #2B2B2B` · `--color-text-light: #FFFFFF` · `--color-text-muted: #5F676E`
- **Estados semánticos:** `--color-danger` (`#D32F2F` / `#FFEBEE`), `--color-success` (`#2E7D32` / `#E8F5E9`), `--color-warning` (`#E65100` / `#FFF3E0`), `--color-info` (`#2D5E6E` / `#E0F2F1`).
- **Tipografía:** **Plus Jakarta Sans** (encabezados) y **Noto Sans** (cuerpo/tablas) vía `next/font/local` (`--font-plus-jakarta-sans`, `--font-noto-sans`). **Prohibido `next/font/google`.**
- **Marca Oficial:** Usar siempre `<MunicipalBrand />` (`public/branding/`) y respetar favicons/iconos unificados (`#3B3C43` + logo blanco).
- **Geometría plana estricta:** `--radius-none: 0px` en botones, tarjetas, modales, inputs y chips (única excepción: `--radius-round: 9999px` en dots de estado en línea). Sin sombras pronunciadas ni degradados.
- **Iconografía:** Exclusivamente **`lucide-react`**. **Estrictamente prohibido el uso de emojis** en la UI.
- **Navegación:** Los enlaces de `AppSidebar` nunca deben subrayarse (`text-decoration: none !important`); el acceso al portal principal vive al pie de la barra lateral con el ícono `Home`.

### Componentes Base Obligatorios (`src/components/ui/`)

Queda prohibido crear encabezados, botones o chips con estilos ad-hoc sueltos. Usa siempre:
- `<Heading as="..." variant="..." color="...">` — `color`: `'teal-dark' | 'teal' | 'charcoal-dark' | 'charcoal' | 'white' | 'inherit'`.
- `<Button variant="..." size="..." href="...">` — `variant`: `'primary' | 'secondary' | 'teal' | 'destructive' | 'outline' | 'ghost'`.
- `<Chip variant="..." size="...">` — sincronizado 1:1 con `sgrai-pwa`, geometría `0px`, Sentence Case, tamaños `sm`/`md`, utilidades en `src/lib/utils/chipVariants.ts`.
- `<Input />`, `<Select />`, `<Textarea />`, `<InlineNotice />`, `useToast()`.
- **Selectores buscables (regla obligatoria):** `<Select />` es un combobox institucional Flat UI con desplegable en Portal, búsqueda insensible a tildes/orden (`src/lib/utils/textSearch.ts`), soporte de `description`/`badges` y activación automática del buscador sobre 6 opciones (`searchable="auto"`). Todo selector de **entidades o catálogos dinámicos** (recursos de inventario, cuadrillas, patrullas, personal/asistentes sociales, puntos críticos, eventos ATP, tipos de afectación, cuadrantes, vehículos, rubros) **debe usar `<Select searchable />`**; queda prohibido usar `<select>` nativo crudo para listados de entidades.
- **Escala local de interfaz:** La escala visual proporcional se gestiona con `UiScaleContext` (`--ui-scale` y `data-ui-scale` en `html`, persistida localmente en `localStorage` bajo `sgrai_ui_scale` con presets `90%`–`140%`), accesible desde **Configuración del Sistema → Visualización y Escala** y desde el control rápido `UiScaleWidget` en `AppHeader` (junto a `NotificacionesBellWidget`). Los portales de `<Select />` compensan `--ui-scale` y Leaflet calcula su escala dinámicamente (`getScale`).

---

## 4. Comunicación con `sgrai-api` y Comandos Esenciales

- **Tipos OpenAPI:** Generados en `src/types/api-generated.d.ts` mediante `npm run generate-api-types` (no editar manualmente).
- **Cliente HTTP:** `apiClient` (`openapi-fetch`) en `src/lib/api/client.ts`.
- **Comandos clave (ejecutar dentro de `web/`):**
  ```bash
  npm run dev                 # Servidor dev en :3000
  npm run generate-api-types  # Regenerar src/types/api-generated.d.ts desde /openapi.json
  npm test                    # Suite Vitest
  npm run typecheck           # next typegen --webpack && tsc --noEmit
  npm run lint                # ESLint
  npm run build               # next build --webpack
  ```

---

## 5. Reglas de Negocio Relevantes para la UI

- Ciclo de incidente: `Reportado → Derivado a Polígono → Verificando → En Atención → No Abordable / Resuelto`.
- Al despachar cuadrilla tras evaluación, reflejar que la **patrulla verificadora queda liberada**.
- Mostrar el **motivo de rechazo** cuando una cuadrilla/patrulla rechace una misión.
- Permitir crear eventos de prevención o recuperación en puntos críticos sin exigir incidente previo.
- Todos los listados soportan filtros estándar (ver [../docs/api/estandar-filtros-listados.md](../docs/api/estandar-filtros-listados.md)).
- Sin módulo de albergues ni DIDECO; vulnerabilidad social gestionada vía Ficha FIBE.
- Cierre de sesión seguro (H27) en `HeaderUserWidget`.
- En Gestión de Roles, el botón eliminar aparece para todo rol **excepto Administrador** (si el usuario posee `seguridad:roles:eliminar`).
- **Prohibido exponer enums crudos en la UI:** Todo estado, prioridad, origen o código interno debe transformarse con formateadores legibles (`formatearEstado`, `formatearFuenteOrigen`, `formatearPrioridad`, etc.) antes de mostrarse al usuario.
- **Formato de RUT en inputs y textos de ayuda:** Formatear en vivo con puntos y guion (`formatearRutEnVivo`) manteniendo envío canónico sin puntos (`XXXXXXXX-Y`), y usar únicamente ejemplos estándar (`12.345.678-5`, nunca `1-9`).

---

## 6. Referencias a Documentación (`sgrai-docs`)

- **Diseño y Componentes:** [../docs/diseno/README.md](../docs/diseno/README.md) · [../docs/diseno/design-system-web.md](../docs/diseno/design-system-web.md) · [../docs/diseno/components-web.md](../docs/diseno/components-web.md) · [../docs/diseno/estandar-tarjetas-reportes-mando.md](../docs/diseno/estandar-tarjetas-reportes-mando.md)
- **Arquitectura y Mapas:** [../docs/arquitectura/architecture.md](../docs/arquitectura/architecture.md) · [../docs/arquitectura/tecnica-mapa-leaflet-h19.md](../docs/arquitectura/tecnica-mapa-leaflet-h19.md) · [../docs/arquitectura/capas-cartograficas.md](../docs/arquitectura/capas-cartograficas.md)
- **Contratos API y Seguridad:** [../docs/api/README.md](../docs/api/README.md) · [../docs/api/estandar-filtros-listados.md](../docs/api/estandar-filtros-listados.md) · [../docs/ciberseguridad/AUTENTICACION_Y_CLIENTES.md](../docs/ciberseguridad/AUTENTICACION_Y_CLIENTES.md)
- **Manuales y QA:** [../docs/manuales/README.md](../docs/manuales/README.md) · [../docs/qa/registro-defectos-web.md](../docs/qa/registro-defectos-web.md)

---

## 7. Manuales y Flujo de Desarrollo

- Toda funcionalidad nueva debe incluir su manual en `../docs/manuales/web/` (`H<numero>-<slug-corto>.md`) dentro del mismo PR.
- **Git Flow (`develop`)**, Conventional Commits firmados con GPG (`git commit -S`), Pair Review + PO Review obligatorias.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
