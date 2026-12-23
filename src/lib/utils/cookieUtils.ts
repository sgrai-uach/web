/**
 * Utilidades de sesión para sgrai-web.
 * El JWT se gestiona exclusivamente vía cookie HttpOnly emitida por sgrai-api;
 * JavaScript del navegador nunca debe leer ni persistir el token JWT.
 */

export const AUTH_COOKIE_NAME = 'sgrai_auth_token';
export const TERRENO_AUTH_COOKIE_NAME = 'sgrai_terreno_auth_token';

export function setAuthCookie(_token: string, _expiraEn?: string): void {
  // No-op: la cookie HttpOnly es emitida directamente por sgrai-api en Set-Cookie.
}

export function getAuthCookie(): string | null {
  // El token vive en cookie HttpOnly y viaja automáticamente con credentials: 'include'.
  return null;
}

export function removeAuthCookie(): void {
  if (typeof document === 'undefined') return;
  let cookieString = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
  if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
    cookieString += '; Secure';
  }
  document.cookie = cookieString;
}
