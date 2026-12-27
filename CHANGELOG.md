# Changelog — sgrai-web

Todos los cambios relevantes de este repositorio se documentan en este archivo.
El formato sigue la convención de [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/)
y los mensajes de commit siguen [Conventional Commits](https://www.conventionalcommits.org/).

## [Unreleased]

### Añadido — Tablero del Centro de Mando: marcos por prioridad y orden por nivel de amenaza

- Marco rojo para incidentes con prioridad `CRITICA` y marco amarillo para prioridad `ALTA` en las tarjetas del tablero Kanban.
- Franja interior para indicadores operativos existentes sin interferir con el marco de prioridad.
- Selector “Ordenar por” con modo operativo predeterminado y modo “Nivel de amenaza (crítica primero)”.
- Ordenamiento por prioridad en cada columna, manteniendo los desempates operativos y la actualización en tiempo real.
- Pruebas unitarias de normalización, marco visual, filtros y ordenamiento del Kanban.

### Añadido — H64: Editar Evento ATP

- Ruta `/gestion/admin/eventos-atp/{id}/editar` y espejo `/admin/eventos-atp/{id}/editar`.
- Formulario `EventoAtpEditarForm` precargado con los datos actuales del evento.
- Reutilización de las secciones H61 y estilos CSS Modules existentes.
- Código oficial del Evento ATP en modo solo lectura.
- Edición de nombre, descripción, tipo de amenaza, nivel de alerta, fechas y delegaciones.
- Modal de confirmación para el cierre oficial con fecha real de término.
- Validación cliente de fechas y errores por campo.
- Servicio `actualizarEventoAtp` con `openapi-fetch` y manejo de `400/401/403/404/409/500`.
- Hook `usePuedeEditarEventoAtp` con política fail-closed.
- Hook `useEventoAtpActualizadoSocket` para refrescar listado, detalle y selectores.
- Acciones “Editar” en listado, detalle y drawer para eventos activos.
- Evento finalizado en modo solo lectura.
- Pruebas de formulario, modal, página, servicio, permisos, tabla y socket.
- Manual de usuario, casos de prueba QA y actualización de arquitectura.


## [0.10.1] - 2026-12-19
### Seguridad
- Adaptación a `POST /api/seguridad/login` cookie-first (sin `token` en JSON) y limpieza de tipos OpenAPI.
- Corrección de bucle de redirección en `proxy.ts` ante `/login?motivo=sesion_expirada`.
- Validación estricta `iss`/`aud` en `jwtVerifyEdge.ts`, `credentials: 'include'` en `geolocalizacionService.ts`, `esReturnUrlSeguro()` en `LoginForm.tsx`, limpieza de `?token=` en historial en `RestablecerContrasenaForm.tsx`, limpieza de `trazabilidadStore` en `logout()`, `form-action 'self'` en CSP y `ARG NEXT_PUBLIC_*=""` en `Dockerfile`.
- Actualización de `vitest@^4.1.12` (0 vulnerabilidades en `npm audit`).
- Centralización de documentación hacia `sgrai-docs` (`docs/`).
