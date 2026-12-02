# Casos de Prueba QA — HU-72: Finalización Oficial de Caso Social (Frontend Web)

> **Proyecto:** SGRAI — Municipalidad de Valdivia.
> **Repositorio:** `sgrai-web` (Next.js + React + Vitest + Testing Library).
> **Historia de Usuario:** HU-72.
> **Pantalla:** `/gestion/asistente-social`.
> **Componentes:** `AsistenciaSocialTabla`, `EventoAsistenciaSocialDetalleModal`, `ModalFinalizarCasoSocial`, `useEventosAsistenciaSocial`.

---

## 1. Alcance

- Acción **Finalizar** en la fila de la tabla, solo para `EN_EVALUACION_FIBE`.
- Acción **Finalizar Caso Social** en el pie de la ficha.
- Modal de confirmación con dictamen opcional.
- Actualización del indicador visual a `FINALIZADO`.
- Sincronización por WebSocket `asistencia_social:actualizada`.
- Manejo de `403`, `404`, `409` y errores de red.
- Regresión: el cierre social no altera el incidente (HU-86).

## 2. Matriz de Casos

| ID | Escenario | Precondición | Acción | Resultado Esperado | Estado |
|---|---|---|---|---|---|
| `CP-H72-WEB-01` | Acción visible con permiso | Caso `EN_EVALUACION_FIBE`, permiso `asistencia_social:fibe:gestionar` | Abrir tabla | Se muestra **Finalizar** en la fila | APROBADO |
| `CP-H72-WEB-02` | Acción oculta sin permiso | Usuario sin permiso | Abrir tabla | No se muestra **Finalizar** | APROBADO |
| `CP-H72-WEB-03` | Acción oculta fuera de evaluación | Caso `PENDIENTE` | Abrir tabla | No se muestra **Finalizar** | APROBADO |
| `CP-H72-WEB-04` | Acción oculta en finalizados | Caso `FINALIZADO` | Abrir tabla | No se muestra **Finalizar** | APROBADO |
| `CP-H72-WEB-05` | Acción en ficha | Ficha de caso `EN_EVALUACION_FIBE` con permiso | Abrir **Ver Ficha** | Se muestra **Finalizar Caso Social** en el pie | APROBADO |
| `CP-H72-WEB-06` | Modal de confirmación | Clic en **Finalizar** | Observar modal | Muestra código, dirección, afectados y aviso irreversible | APROBADO |
| `CP-H72-WEB-07` | Dictamen opcional | Modal abierto | Escribir resumen y confirmar | El servicio recibe el texto recortado | APROBADO |
| `CP-H72-WEB-08` | Dictamen vacío | Modal abierto | Confirmar sin texto | El servicio recibe `null` | APROBADO |
| `CP-H72-WEB-09` | Límite de dictamen | Modal abierto | Verificar campo | `maxLength = 2000` y contador visible | APROBADO |
| `CP-H72-WEB-10` | Cierre exitoso | API responde `200` | Confirmar | Toast de éxito, `onSuccess` y cierre del modal | APROBADO |
| `CP-H72-WEB-11` | Conflicto de estado | API responde `409` | Confirmar | Se muestra el mensaje del backend y no cierra el modal | APROBADO |
| `CP-H72-WEB-12` | Sin permiso | API responde `403` | Confirmar | Mensaje de permisos insuficientes | APROBADO |
| `CP-H72-WEB-13` | Caso inexistente | API responde `404` | Confirmar | Mensaje de caso inexistente o archivado | APROBADO |
| `CP-H72-WEB-14` | Indicador visual | Caso finalizado | Consultar tabla | Badge **FINALIZADO** en verde | APROBADO |
| `CP-H72-WEB-15` | Expediente en ficha | Caso `FINALIZADO` con dictamen | Abrir ficha | Sección **4. Cierre del Caso Social** con fecha y dictamen | APROBADO |
| `CP-H72-WEB-16` | Sincronización WebSocket | Otra sesión finaliza el caso | Recibir `asistencia_social:actualizada` | La fila se actualiza o se recarga según el filtro activo | APROBADO |
| `CP-H72-WEB-17` | Archivo de lectura | Caso `FINALIZADO` | Abrir ficha | Sin botones de edición ni de cierre | APROBADO |
| `CP-H72-WEB-18` | Regresión H86 | Caso social vinculado a incidente | Finalizar caso social | El incidente conserva estado y misiones | APROBADO |

## 3. Trazabilidad de Criterios de Aceptación

| Criterio | Casos |
|---|---|
| Acción para `EN_EVALUACION_FIBE` | `CP-H72-WEB-01`, `03`, `05` |
| Confirmación con dictamen opcional | `CP-H72-WEB-06`, `07`, `08`, `09` |
| Indicador visual `FINALIZADO` | `CP-H72-WEB-14` |
| Archivo como lectura | `CP-H72-WEB-04`, `15`, `17` |
| Evento WebSocket | `CP-H72-WEB-16` |
| Permiso `asistencia_social:fibe:gestionar` | `CP-H72-WEB-02`, `12` |

## 4. Pruebas Automatizadas

| Archivo | Cobertura |
|---|---|
| `src/services/__tests__/asistenciaSocialService.test.ts` | `200`, `403`, `409` y contrato del `PATCH` |
| `src/components/asistencia-social/__tests__/ModalFinalizarCasoSocial.test.tsx` | Confirmación, dictamen, error y límite |
| `src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx` | Visibilidad de la acción y apertura del modal |
| `src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx` | Acción en ficha y sección de cierre |
| `src/hooks/__tests__/useEventosAsistenciaSocial.test.ts` | Evento `asistencia_social:actualizada` |
