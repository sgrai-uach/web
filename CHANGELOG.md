# Changelog — sgrai-web

Todos los cambios relevantes de este repositorio se documentan en este archivo.
El formato sigue la convención de [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/)
y los mensajes de commit siguen [Conventional Commits](https://www.conventionalcommits.org/).

## [Unreleased]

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
