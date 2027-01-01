import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_COOKIE_NAME, TERRENO_AUTH_COOKIE_NAME } from '@/lib/utils/cookieUtils';
import { esReturnUrlSeguro, verificarTokenJwtEnProxy } from '@/lib/utils/jwtVerifyEdge';

function obtenerHostsPermitidos(request: NextRequest): Set<string> {
  const hosts = new Set<string>();
  const publicOrigin = process.env.PUBLIC_APP_ORIGIN?.trim();
  if (publicOrigin) {
    try {
      hosts.add(new URL(publicOrigin).host.toLowerCase());
    } catch {
      // Ignorar URL inválida
    }
  }
  const allowedRaw = process.env.ALLOWED_HOSTS?.trim();
  if (allowedRaw) {
    for (const item of allowedRaw.split(',')) {
      const h = item.trim().toLowerCase();
      if (h) hosts.add(h);
    }
  }
  const nextHost = request.nextUrl.host?.trim().toLowerCase();
  if (nextHost) hosts.add(nextHost);
  return hosts;
}

export function resolverOrigenPublico(request: NextRequest): string {
  const publicOrigin = process.env.PUBLIC_APP_ORIGIN?.trim();
  if (publicOrigin) {
    try {
      return new URL(publicOrigin).origin;
    } catch {
      // Continuar a validación de cabeceras
    }
  }

  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const hostHeader = request.headers.get('host')?.trim();
  const candidateHost = (forwardedHost || hostHeader || '').toLowerCase();
  const hostsPermitidos = obtenerHostsPermitidos(request);

  if (
    candidateHost &&
    !/[\s/@\\]/.test(candidateHost) &&
    (hostsPermitidos.has(candidateHost) ||
      (process.env.NODE_ENV !== 'production' && candidateHost === hostHeader?.toLowerCase()))
  ) {
    const rawProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
    const fallbackProto = request.nextUrl.protocol.replace(/:$/, '').toLowerCase();
    const proto =
      rawProto === 'https' || rawProto === 'http'
        ? rawProto
        : fallbackProto === 'https'
          ? 'https'
          : 'http';
    try {
      return new URL(`${proto}://${candidateHost}`).origin;
    } catch {
      return request.nextUrl.origin;
    }
  }
  return request.nextUrl.origin;
}

function generarNonceCsp(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]!);
  }
  return btoa(bin);
}

function construirCspConNonce(nonce: string): string {
  const isProd = process.env.NODE_ENV === 'production';
  const origins = new Set<string>();
  for (const raw of [process.env.NEXT_PUBLIC_API_URL, process.env.NEXT_PUBLIC_SOCKET_URL]) {
    if (!raw?.trim()) continue;
    try {
      const u = new URL(raw.trim());
      origins.add(u.origin);
      if (raw === process.env.NEXT_PUBLIC_SOCKET_URL) {
        origins.add(`${u.protocol === 'https:' ? 'wss:' : 'ws:'}//${u.host}`);
      }
    } catch {
      // Ignorar URL inválida
    }
  }
  const extraConnect = Array.from(origins).join(' ');

  return [
    "default-src 'self'",
    isProd
      ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`
      : `script-src 'self' 'nonce-${nonce}' 'unsafe-eval'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.tile.openstreetmap.org https://*.basemaps.cartocdn.com",
    "media-src 'self' blob:",
    "frame-src 'self' blob:",
    isProd
      ? `connect-src 'self' https://*.tile.openstreetmap.org${extraConnect ? ` ${extraConnect}` : ''}`
      : `connect-src 'self' https: http: ws: wss:${extraConnect ? ` ${extraConnect}` : ''}`,
    "font-src 'self' data:",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

function esRutaPublica(pathname: string): boolean {
  if (
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/recuperar-contrasena' ||
    pathname === '/restablecer-contrasena' ||
    pathname === '/ciudadania'
  ) {
    return true;
  }
  if (pathname.startsWith('/ciudadania/')) {
    return true;
  }
  if (
    pathname === '/terreno/login' ||
    pathname.startsWith('/terreno/_next/') ||
    pathname === '/terreno/manifest.webmanifest' ||
    pathname === '/terreno/site.webmanifest' ||
    pathname === '/terreno/sw.js' ||
    pathname === '/terreno/favicon.ico' ||
    pathname.endsWith('.webmanifest') ||
    (pathname.startsWith('/terreno/') && (
      pathname.endsWith('.png') ||
      pathname.endsWith('.ico') ||
      pathname.endsWith('.json')
    ))
  ) {
    return true;
  }
  return false;
}

export function decodificarPayloadJwt(
  token?: string
): { rolCodigo?: unknown; puedeAccederTerreno?: unknown; soloTerreno?: unknown; exp?: unknown } | null {
  if (!token) return null;
  try {
    const partes = token.split('.');
    if (partes.length !== 3) return null;
    const base64Url = partes[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const jsonPayload = atob(padded);
    const parsed = JSON.parse(jsonPayload);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as {
      rolCodigo?: unknown;
      puedeAccederTerreno?: unknown;
      soloTerreno?: unknown;
      exp?: unknown;
    };
  } catch {
    return null;
  }
}

/**
 * Evalúa expiración en modo fail-closed: si falta payload o exp numérico, se considera expirado/inválido.
 */
export function esTokenExpirado(
  token?: string,
  nowSeconds = Math.floor(Date.now() / 1000)
): boolean {
  const payload = decodificarPayloadJwt(token);
  if (!payload || typeof payload.exp !== 'number') return true;
  return payload.exp <= nowSeconds;
}

export async function proxy(request: NextRequest) {
  const nonce = generarNonceCsp();
  const cspHeader = construirCspConNonce(nonce);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', cspHeader);

  const nextConNonce = () => {
    const res = NextResponse.next({ request: { headers: requestHeaders } });
    res.headers.set('Content-Security-Policy', cspHeader);
    return res;
  };
  const redirigirConCsp = (url: URL) => {
    const res = NextResponse.redirect(url);
    res.headers.set('Content-Security-Policy', cspHeader);
    return res;
  };

  const { pathname, search } = request.nextUrl;
  const origenPublico = resolverOrigenPublico(request);
  const esRutaTerreno = pathname === '/terreno' || pathname.startsWith('/terreno/');

  // 1. Redirecciones de compatibilidad para rutas heredadas del informante
  if (pathname === '/reportar') {
    return redirigirConCsp(new URL('/ciudadania/reportar', origenPublico));
  }
  if (pathname === '/seguimiento') {
    return redirigirConCsp(new URL('/ciudadania', origenPublico));
  }
  if (pathname.startsWith('/seguimiento/')) {
    const codigo = pathname.replace('/seguimiento/', '');
    return redirigirConCsp(new URL(`/ciudadania/seguimiento/${codigo}${search}`, origenPublico));
  }

  // 2. Rutas públicas (incluye /terreno/login y assets PWA)
  if (esRutaPublica(pathname) && pathname !== '/login') {
    return nextConNonce();
  }

  // 3. Manejo aislado de /terreno/* usando TERRENO_AUTH_COOKIE_NAME
  if (esRutaTerreno) {
    const terrenoToken = request.cookies.get(TERRENO_AUTH_COOKIE_NAME)?.value;
    const verificacionTerreno = await verificarTokenJwtEnProxy(terrenoToken);
    const terrenoValido = verificacionTerreno.valido;
    const terrenoInvalido = Boolean(terrenoToken && !terrenoValido);
    const puedeAccederTerreno = verificacionTerreno.payload?.puedeAccederTerreno === true;

    if (!terrenoValido) {
      const returnUrl = encodeURIComponent(pathname + search);
      const motivoParam = terrenoInvalido ? 'motivo=sesion_expirada&' : '';
      const loginTerrenoUrl = new URL(
        `/terreno/login?${motivoParam}returnUrl=${returnUrl}`,
        origenPublico
      );
      const res = redirigirConCsp(loginTerrenoUrl);
      if (terrenoInvalido) {
        res.cookies.delete(TERRENO_AUTH_COOKIE_NAME);
      }
      return res;
    }

    if (!puedeAccederTerreno) {
      const returnUrl = encodeURIComponent(pathname + search);
      return redirigirConCsp(
        new URL(`/terreno/login?motivo=sin_permiso_terreno&returnUrl=${returnUrl}`, origenPublico)
      );
    }

    return nextConNonce();
  }

  // 4. Rutas web (/login y rutas protegidas de gestión) usando AUTH_COOKIE_NAME
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const verificacion = await verificarTokenJwtEnProxy(token);
  const sesionValida = verificacion.valido;
  const tokenInvalidoOExpirado = Boolean(token && !sesionValida);
  const soloTerreno = verificacion.payload?.soloTerreno === true;

  if (pathname === '/login') {
    if (!token) {
      return nextConNonce();
    }
    const motivo = request.nextUrl.searchParams.get('motivo');
    if (tokenInvalidoOExpirado || motivo === 'sesion_expirada') {
      const res = nextConNonce();
      res.cookies.delete(AUTH_COOKIE_NAME);
      return res;
    }

    const returnUrl = request.nextUrl.searchParams.get('returnUrl');
    if (soloTerreno) {
      if (esReturnUrlSeguro(returnUrl, '/terreno')) {
        return redirigirConCsp(new URL(returnUrl!, origenPublico));
      }
      return redirigirConCsp(new URL('/terreno', origenPublico));
    }

    if (esReturnUrlSeguro(returnUrl, '/gestion')) {
      return redirigirConCsp(new URL(returnUrl!, origenPublico));
    }

    return redirigirConCsp(new URL('/gestion', origenPublico));
  }

  // 5. Rutas web protegidas: fail-closed si no hay token válido
  if (!sesionValida) {
    const returnUrl = encodeURIComponent(pathname + search);
    const motivoParam = tokenInvalidoOExpirado ? 'motivo=sesion_expirada&' : '';
    const loginUrl = new URL(`/login?${motivoParam}returnUrl=${returnUrl}`, origenPublico);
    const res = redirigirConCsp(loginUrl);
    if (tokenInvalidoOExpirado) {
      res.cookies.delete(AUTH_COOKIE_NAME);
    }
    return res;
  }

  // 6. Perfil exclusivo de terreno intentando entrar a /gestion o /eventos-atp
  if (
    pathname === '/gestion' ||
    pathname.startsWith('/gestion/') ||
    pathname === '/eventos-atp' ||
    pathname.startsWith('/eventos-atp/')
  ) {
    if (soloTerreno) {
      return redirigirConCsp(new URL('/terreno', origenPublico));
    }
  }

  // 7. Redirección canónica heredada
  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/centro-incidentes') ||
    pathname.startsWith('/callcenter') ||
    pathname.startsWith('/asistente-social') ||
    pathname.startsWith('/dashboard')
  ) {
    const canonicalUrl = new URL(`/gestion${pathname}${search}`, origenPublico);
    return redirigirConCsp(canonicalUrl);
  }

  return nextConNonce();
}

export const config = {
  matcher: [
    '/((?!api|uploads|_next/static|_next/image|terreno/_next/static|terreno/_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
