# Informe de Auditoría Técnica y Matriz de Casos de Prueba (QA): H78 — Finalizar Mitigación de un Evento de Prevención (Frontend Web)

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Eventos ATP / Prevención (`sgrai-web` — Drawer de prevención y ficha `/eventos-atp/prevencion/[id]`).  
> **Historia de Usuario:** H78 — *"Como Encargado quiero declarar concluido un evento de prevención al terminar las faenas de mitigación en el punto crítico, para cerrar la misión preventiva en el sistema, liberar las cuadrillas y reintegrar herramientas al inventario disponible."*  
> **Rama Git Evaluada:** `feature/H78-cerrar-evento-prevencion`  
> **Base:** `origin/develop`  
> **Issue:** [sgrai-uach/docs#90](https://github.com/sgrai-uach/docs/issues/90)  
> **Stack:** Next.js 16 + React 19 + TypeScript + CSS Modules + openapi-fetch + Socket.io-client + Vitest 3 + Testing Library.

---

## 1. Alcance de la Verificación

| Artefacto | Ruta |
|---|---|
| Tipos derivados de OpenAPI | `src/types/evento-prevencion.ts`, `src/types/api-generated.d.ts` |
| Validación cliente | `src/lib/validations/eventoPrevencionSchema.ts` |
| Servicio | `src/services/prevencionService.ts` (`cerrarEventoPrevencion`) |
| Hook fail-closed | `src/hooks/usePuedeCerrarPrevencion.ts` |
| Modal de cierre | `src/components/mando/prevencion/ModalCerrarEventoPrevencion.tsx` + `.module.css` |
| Drawer | `src/components/mando/prevencion/EventoPrevencionDrawer.tsx` |
| Ficha completa | `src/components/prevencion/DetalleEventoPrevencionClient.tsx` |
| Vista de listado | `src/components/mando/prevencion/EventosPrevencionView.tsx` |
| Permisos simulados | `src/context/SimulatedSessionContext.tsx` |
| Manual | `docs/manuals/H78-cerrar-evento-prevencion.md` |

---

## 2. Matriz de Casos de Prueba

| ID | Categoría | Caso | Resultado Esperado | Automatizado en |
|---|---|---|---|---|
| CP-H78-WEB-01 | Permisos | Hook fuera de proveedores de sesión | `false` (fail-closed) | `usePuedeCerrarPrevencion.test.ts` |
| CP-H78-WEB-02 | Permisos | AuthContext cargando | `false` | `usePuedeCerrarPrevencion.test.ts` |
| CP-H78-WEB-03 | Permisos | Usuario con `prevencion:eventos:cerrar` | `true` | `usePuedeCerrarPrevencion.test.ts` |
| CP-H78-WEB-04 | Permisos | Rol ADMIN sin listar el permiso | `true` | `usePuedeCerrarPrevencion.test.ts` |
| CP-H78-WEB-05 | Permisos | Usuario sin permiso | `false` | `usePuedeCerrarPrevencion.test.ts` |
| CP-H78-WEB-06 | Permisos | Fallback de sesión simulada | `true` si posee el permiso o es admin; `false` en caso contrario | `usePuedeCerrarPrevencion.test.ts` |
| CP-H78-WEB-07 | Drawer | Sin permiso de cierre | No se muestra **Finalizar Mitigación** | `EventoPrevencionDrawer.test.tsx` |
| CP-H78-WEB-08 | Drawer | Evento `EN_EJECUCION` + permiso | Se muestra el botón y abre el modal | `EventoPrevencionDrawer.test.tsx` |
| CP-H78-WEB-09 | Drawer | Evento `COMPLETADA` | No se muestra el botón | `EventoPrevencionDrawer.test.tsx` |
| CP-H78-WEB-10 | Drawer | Evento cerrado con resumen | Se muestra **Conclusión Formal de la Mitigación** con fecha y resumen | `EventoPrevencionDrawer.test.tsx` |
| CP-H78-WEB-11 | Modal | Valores iniciales | Consumido en `0`; activos individuales bloqueados; restitución calculada | `ModalCerrarEventoPrevencion.test.tsx` |
| CP-H78-WEB-12 | Modal | Resumen < 10 caracteres | Error local y no se llama al servicio | `ModalCerrarEventoPrevencion.test.tsx` |
| CP-H78-WEB-13 | Modal | Consumo > asignado | Error local y no se llama al servicio | `ModalCerrarEventoPrevencion.test.tsx` |
| CP-H78-WEB-14 | Modal | Cierre exitoso | Envía `resumenCierre` + `consumos`, toast con unidades restituidas y unidades liberadas, `onSuccess` y `onClose` | `ModalCerrarEventoPrevencion.test.tsx` |
| CP-H78-WEB-15 | Modal | `409` de estado | Muestra error, invoca `onConflictoEstado` y bloquea reintento | `ModalCerrarEventoPrevencion.test.tsx` |
| CP-H78-WEB-16 | Modal | `404` evento inexistente | Muestra error e invoca `onNotFound` | `ModalCerrarEventoPrevencion.test.tsx` |
| CP-H78-WEB-17 | Servicio | POST correcto al endpoint de cierre | URL, path param, body y headers (`x-user-id`, `Authorization`) | `prevencionService.test.ts` |
| CP-H78-WEB-18 | Servicio | `400` con `fieldErrors` | `PrevencionServiceError` con `fieldErrors.resumenCierre` | `prevencionService.test.ts` |
| CP-H78-WEB-19 | Servicio | `409` / `404` / `403` | Mapeo `ESTADO_BLOQUEADO`, mensaje de evento no encontrado y permiso `prevencion:eventos:cerrar` | `prevencionService.test.ts` |
| CP-H78-WEB-20 | Ficha completa | Botón y modal en `/eventos-atp/prevencion/[id]` | Visible solo con permiso y estado `EN_EJECUCION`; bloque de conclusión al cerrar | Verificación funcional / `DetalleEventoPrevencionClient.test.tsx` (regresión) |
| CP-H78-WEB-21 | Tiempo real | `prevencion:actualizada` tras cierre | El listado y la ficha refrescan estado y resumen | `usePrevencionSocket.test.ts`, `useEventosPrevencion.test.ts` |
| CP-H78-WEB-22 | Regresión | Suite global web | `npm test` sin fallos; `tsc --noEmit`, `lint` y `build` limpios | CI / verificación local |

---

## 3. Casos de Borde Verificados

- Evento sin recursos asignados: el modal muestra el aviso "no registra herramientas ni insumos" y permite cerrar.
- Activo individual con cantidad 1: input bloqueado en 0 y badge "Activo".
- Cambio de evento con el modal abierto: el estado del formulario se reinicia (consumos, resumen y errores).
- Cierre exitoso con patrulla y cuadrilla: el toast lista ambas unidades liberadas.
- Error 409: el botón de confirmación queda deshabilitado y el panel se refresca con el estado vigente.
- Escape con el modal abierto: cierra el modal sin cerrar el Drawer de fondo.

---

## 4. Trazabilidad de Automatización

```
npx vitest run \
  src/components/mando/prevencion/__tests__/ModalCerrarEventoPrevencion.test.tsx \
  src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx \
  src/hooks/__tests__/usePuedeCerrarPrevencion.test.ts \
  src/services/__tests__/prevencionService.test.ts
```

Resultado esperado: **33 pruebas aprobadas** (6 modal + 15 drawer + 7 hook + 4 servicio de cierre, más la suite existente de servicio).

---

## 5. Documentación Asociada

- Manual de usuario: [`docs/manuals/H78-cerrar-evento-prevencion.md`](../manuals/H78-cerrar-evento-prevencion.md).
- Contrato API: [`sgrai-api/docs/api/eventos-atp.md`](https://github.com/sgrai-uach/sgrai-api/blob/develop/docs/api/eventos-atp.md).
- QA backend: [`sgrai-api/docs/qa/HU78_CERRAR_EVENTO_PREVENCION_CASOS_DE_PRUEBA.md`](https://github.com/sgrai-uach/sgrai-api/blob/develop/docs/qa/HU78_CERRAR_EVENTO_PREVENCION_CASOS_DE_PRUEBA.md).
