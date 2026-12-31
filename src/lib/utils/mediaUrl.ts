/**
 * Resuelve la URL pública de un adjunto multimedia contra `NEXT_PUBLIC_API_URL`
 * cuando está configurada, o conserva rutas relativas `/uploads/...` para mismo origen
 * / rewrite de Next.js sin forzar `http://localhost:3000` (BUG-H43-WEB-02).
 *
 * Reglas de seguridad (BUG-INT-35):
 * - Permite URLs absolutas únicamente con protocolo http:// o https://.
 * - Preserva URLs `blob:` generadas en cliente para previsualizaciones locales.
 * - Bloquea esquemas no permitidos (javascript:, data:, vbscript:, file:, etc.).
 */
export function resolverUrlEvidencia(url?: string | null): string {
  if (!url || typeof url !== 'string') return '';
  const limpia = url.trim();
  if (!limpia) return '';

  if (/^https?:\/\//i.test(limpia)) {
    try {
      const parsed = new URL(limpia);
      const apiRaw = process.env.NEXT_PUBLIC_API_URL?.trim();
      const apiOrigin = apiRaw ? new URL(apiRaw).origin : null;
      const windowOrigin =
        typeof window !== 'undefined' && window.location?.origin
          ? window.location.origin
          : null;
      if (
        (windowOrigin && parsed.origin === windowOrigin) ||
        (apiOrigin && parsed.origin === apiOrigin)
      ) {
        return limpia;
      }
    } catch {
      return '';
    }
    return '';
  }

  if (/^blob:/i.test(limpia)) {
    return limpia;
  }

  // Cualquier otro esquema o ruta protocol-relative se rechaza.
  if (
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/i.test(limpia) ||
    limpia.startsWith('//') ||
    limpia.includes('\\')
  ) {
    return '';
  }

  const rutaNormalizada = limpia.startsWith('/') ? limpia : `/${limpia}`;

  // Las rutas de evidencia protegidas deben resolverse contra el mismo origen
  // para que Next.js reenvíe la cookie HttpOnly al backend sin exponer URLs internas.
  if (rutaNormalizada.startsWith('/uploads/')) {
    return rutaNormalizada;
  }

  const apiBase = (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');

  return apiBase ? `${apiBase}${rutaNormalizada}` : rutaNormalizada;
}
