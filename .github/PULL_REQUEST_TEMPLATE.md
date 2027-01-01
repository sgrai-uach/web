## Resumen del Cambio
- Historia de Usuario / Ticket / Control PCG:
- Alcance (vistas/componentes afectados):

## Checklist de Seguridad y Calidad (`PCG-CIB-001`)
- [ ] Sin XSS (`dangerouslySetInnerHTML`, `L.divIcon`, URLs `javascript:` / `//`).
- [ ] Redirecciones y `proxy.ts` validados contra `PUBLIC_APP_ORIGIN` / `ALLOWED_HOSTS` y CSP con `nonce`.
- [ ] Sin PII ni tokens en `localStorage` / `sessionStorage` / consola.
- [ ] Pruebas unitarias y de regresión ejecutadas (`npm test`, `npm run lint`, `npm run typecheck`, `npm run build`).
- [ ] Commits firmados con GPG (`git commit -S`).
