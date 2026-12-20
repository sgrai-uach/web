import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/lib/utils/cookieUtils';
import { esReturnUrlSeguro, verificarTokenJwtEnProxy } from '@/lib/utils/jwtVerifyEdge';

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
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  const verificacion = await verificarTokenJwtEnProxy(token);
  const sesionValida = verificacion.valido;
  const tokenInvalidoOExpirado = Boolean(token && !sesionValida);
  const rolCodigo =
    sesionValida && typeof verificacion.payload?.rolCodigo === 'string'
      ? verificacion.payload.rolCodigo.trim().toUpperCase() || null
      : null;

  // 1. Redirecciones de compatibilidad para rutas heredadas del informante
  if (pathname === '/reportar') {
    return NextResponse.redirect(new URL('/ciudadania/reportar', request.url));
  }
  if (pathname === '/seguimiento') {
    return NextResponse.redirect(new URL('/ciudadania', request.url));
  }
  if (pathname.startsWith('/seguimiento/')) {
    const codigo = pathname.replace('/seguimiento/', '');
    return NextResponse.redirect(new URL(`/ciudadania/seguimiento/${codigo}${search}`, request.url));
  }

  // 2. Manejo de /login
  if (pathname === '/login' && token) {
    const motivo = request.nextUrl.searchParams.get('motivo');
    if (tokenInvalidoOExpirado || motivo === 'sesion_expirada') {
      const res = NextResponse.next();
      res.cookies.delete(AUTH_COOKIE_NAME);
      return res;
    }

    const returnUrl = request.nextUrl.searchParams.get('returnUrl');
    if (esRolDeTerreno(rolCodigo)) {
      if (esReturnUrlSeguro(returnUrl, '/terreno')) {
        return NextResponse.redirect(new URL(returnUrl!, request.url));
      }
      return NextResponse.redirect(new URL('/terreno', request.url));
    }

    if (rolCodigo !== null) {
      return NextResponse.redirect(new URL('/gestion', request.url));
    }

    return NextResponse.redirect(new URL('/gestion', request.url));
  }

  // 3. Rutas públicas
  if (esRutaPublica(pathname)) {
    return NextResponse.next();
  }

  // 4. Rutas protegidas: fail-closed si no hay token válido
  if (!sesionValida) {
    const returnUrl = encodeURIComponent(pathname + search);
    const motivoParam = tokenInvalidoOExpirado ? 'motivo=sesion_expirada&' : '';
    const loginUrl = new URL(`/login?${motivoParam}returnUrl=${returnUrl}`, request.url);
    const res = NextResponse.redirect(loginUrl);
    if (tokenInvalidoOExpirado) {
      res.cookies.delete(AUTH_COOKIE_NAME);
    }
    return res;
  }

  // 4b. Rol oficina intentando entrar a /terreno*
  if (pathname === '/terreno' || pathname.startsWith('/terreno/')) {
    if (rolCodigo !== null && !esRolDeTerreno(rolCodigo)) {
      const returnUrl = encodeURIComponent(pathname + search);
      return NextResponse.redirect(
        new URL(`/terreno/login?motivo=rol_no_terreno&returnUrl=${returnUrl}`, request.url)
      );
    }
  }

  // 5. Rol de terreno intentando entrar a /gestion o /eventos-atp
  if (
    pathname === '/gestion' ||
    pathname.startsWith('/gestion/') ||
    pathname === '/eventos-atp' ||
    pathname.startsWith('/eventos-atp/')
  ) {
    if (esRolDeTerreno(rolCodigo)) {
      return NextResponse.redirect(new URL('/terreno', request.url));
    }
  }

  // 6. Redirección canónica heredada
  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/centro-incidentes') ||
    pathname.startsWith('/callcenter') ||
    pathname.startsWith('/asistente-social') ||
    pathname.startsWith('/dashboard')
  ) {
    const canonicalUrl = new URL(`/gestion${pathname}${search}`, request.url);
    return NextResponse.redirect(canonicalUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|terreno/_next/static|terreno/_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
