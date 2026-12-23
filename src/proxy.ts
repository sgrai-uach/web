import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_COOKIE_NAME, TERRENO_AUTH_COOKIE_NAME } from '@/lib/utils/cookieUtils';
import { esReturnUrlSeguro, verificarTokenJwtEnProxy } from '@/lib/utils/jwtVerifyEdge';

export function resolverOrigenPublico(request: NextRequest): string {
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || request.headers.get('host')?.trim();
  if (host) {
    const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
    const proto = forwardedProto || request.nextUrl.protocol.replace(/:$/, '') || 'http';
    return `${proto}://${host}`;
  }
  return request.nextUrl.origin;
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
): { rolCodigo?: unknown; exp?: unknown } | null {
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
    return parsed as { rolCodigo?: unknown; exp?: unknown };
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

export function obtenerRolDesdeToken(token?: string): string | null {
  const payload = decodificarPayloadJwt(token);
  if (!payload || typeof payload.rolCodigo !== 'string') return null;
  const trimmed = payload.rolCodigo.trim().toUpperCase();
  return trimmed || null;
}

export function esRolDeTerreno(rolCodigo: string | null): boolean {
  if (!rolCodigo) return false;
  return (
    rolCodigo === 'PATRULLA_VERIFICADORA' ||
    rolCodigo === 'PATRULLA' ||
    rolCodigo === 'DELEGADO_CUADRILLA' ||
    rolCodigo === 'CUADRILLA'
  );
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const origenPublico = resolverOrigenPublico(request);
  const esRutaTerreno = pathname === '/terreno' || pathname.startsWith('/terreno/');

  // 1. Redirecciones de compatibilidad para rutas heredadas del informante
  if (pathname === '/reportar') {
    return NextResponse.redirect(new URL('/ciudadania/reportar', origenPublico));
  }
  if (pathname === '/seguimiento') {
    return NextResponse.redirect(new URL('/ciudadania', origenPublico));
  }
  if (pathname.startsWith('/seguimiento/')) {
    const codigo = pathname.replace('/seguimiento/', '');
    return NextResponse.redirect(new URL(`/ciudadania/seguimiento/${codigo}${search}`, origenPublico));
  }

  // 2. Rutas públicas (incluye /terreno/login y assets PWA)
  if (esRutaPublica(pathname) && pathname !== '/login') {
    return NextResponse.next();
  }

  // 3. Manejo aislado de /terreno/* usando TERRENO_AUTH_COOKIE_NAME
  if (esRutaTerreno) {
    const terrenoToken = request.cookies.get(TERRENO_AUTH_COOKIE_NAME)?.value;
    const verificacionTerreno = await verificarTokenJwtEnProxy(terrenoToken);
    const terrenoValido = verificacionTerreno.valido;
    const terrenoInvalido = Boolean(terrenoToken && !terrenoValido);
    const rolTerreno =
      terrenoValido && typeof verificacionTerreno.payload?.rolCodigo === 'string'
        ? verificacionTerreno.payload.rolCodigo.trim().toUpperCase() || null
        : null;

    if (!terrenoValido) {
      const returnUrl = encodeURIComponent(pathname + search);
      const motivoParam = terrenoInvalido ? 'motivo=sesion_expirada&' : '';
      const loginTerrenoUrl = new URL(
        `/terreno/login?${motivoParam}returnUrl=${returnUrl}`,
        origenPublico
      );
      const res = NextResponse.redirect(loginTerrenoUrl);
      if (terrenoInvalido) {
        res.cookies.delete(TERRENO_AUTH_COOKIE_NAME);
      }
      return res;
    }

    if (rolTerreno !== null && !esRolDeTerreno(rolTerreno)) {
      const returnUrl = encodeURIComponent(pathname + search);
      return NextResponse.redirect(
        new URL(`/terreno/login?motivo=rol_no_terreno&returnUrl=${returnUrl}`, origenPublico)
      );
    }

    return NextResponse.next();
  }

  // 4. Rutas web (/login y rutas protegidas de gestión) usando AUTH_COOKIE_NAME
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const verificacion = await verificarTokenJwtEnProxy(token);
  const sesionValida = verificacion.valido;
  const tokenInvalidoOExpirado = Boolean(token && !sesionValida);
  const rolCodigo =
    sesionValida && typeof verificacion.payload?.rolCodigo === 'string'
      ? verificacion.payload.rolCodigo.trim().toUpperCase() || null
      : null;

  if (pathname === '/login') {
    if (!token) {
      return NextResponse.next();
    }
    const motivo = request.nextUrl.searchParams.get('motivo');
    if (tokenInvalidoOExpirado || motivo === 'sesion_expirada') {
      const res = NextResponse.next();
      res.cookies.delete(AUTH_COOKIE_NAME);
      return res;
    }

    const returnUrl = request.nextUrl.searchParams.get('returnUrl');
    if (esRolDeTerreno(rolCodigo)) {
      if (esReturnUrlSeguro(returnUrl, '/terreno')) {
        return NextResponse.redirect(new URL(returnUrl!, origenPublico));
      }
      return NextResponse.redirect(new URL('/terreno', origenPublico));
    }

    if (esReturnUrlSeguro(returnUrl, '/gestion')) {
      return NextResponse.redirect(new URL(returnUrl!, origenPublico));
    }

    return NextResponse.redirect(new URL('/gestion', origenPublico));
  }

  // 5. Rutas web protegidas: fail-closed si no hay token válido
  if (!sesionValida) {
    const returnUrl = encodeURIComponent(pathname + search);
    const motivoParam = tokenInvalidoOExpirado ? 'motivo=sesion_expirada&' : '';
    const loginUrl = new URL(`/login?${motivoParam}returnUrl=${returnUrl}`, origenPublico);
    const res = NextResponse.redirect(loginUrl);
    if (tokenInvalidoOExpirado) {
      res.cookies.delete(AUTH_COOKIE_NAME);
    }
    return res;
  }

  // 6. Rol de terreno intentando entrar a /gestion o /eventos-atp
  if (
    pathname === '/gestion' ||
    pathname.startsWith('/gestion/') ||
    pathname === '/eventos-atp' ||
    pathname.startsWith('/eventos-atp/')
  ) {
    if (esRolDeTerreno(rolCodigo)) {
      return NextResponse.redirect(new URL('/terreno', origenPublico));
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
    return NextResponse.redirect(canonicalUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|uploads|_next/static|_next/image|terreno/_next/static|terreno/_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
