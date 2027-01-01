import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createHmac } from 'node:crypto';
import { NextRequest } from 'next/server';
import {
  limpiarAlmacenamientoNavegador,
  handleUnauthorizedSession,
} from '@/lib/api/client';
import { resolverRutaInicioUsuario } from '@/components/auth/LoginForm';
import { incidentesService } from '@/services/incidentesService';
import { proxy, config as proxyConfig } from '@/proxy';
import {
  AUTH_COOKIE_NAME,
  TERRENO_AUTH_COOKIE_NAME,
} from '@/lib/utils/cookieUtils';

const TEST_JWT_SECRET = 'secreto-prueba-web-minimo-32-caracteres-123456';

function firmarTokenPrueba(
  rolCodigo: string,
  extraClaims: Record<string, unknown> = {}
): string {
  const b64 = (obj: Record<string, unknown>) =>
    Buffer.from(JSON.stringify(obj)).toString('base64url');
  const header = b64({ alg: 'HS256', typ: 'JWT' });
  const payload = b64({
    sub: '00000000-0000-4000-8000-000000000001',
    rolCodigo,
    rolNombre: rolCodigo,
    rolId: '20000000-0000-4000-8000-000000000001',
    cuadranteId: null,
    ver: 1,
    iss: 'sgrai-api',
    aud: 'sgrai-clients',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
    ...extraClaims,
  });
  const sig = createHmac('sha256', TEST_JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${sig}`;
}

describe('Regresión Sesiones Aisladas, Proxy y Derivación en sgrai-web', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.restoreAllMocks();
    process.env.JWT_SECRET = TEST_JWT_SECRET;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('limpiarAlmacenamientoNavegador preserva sgrai_chat_draft en sessionStorage y borra claves de sesión', () => {
    window.sessionStorage.setItem('sgrai_chat_draft', '{"paso":3}');
    window.sessionStorage.setItem('sgrai_auth_tmp', 'secreto');
    window.localStorage.setItem('sgrai_usuario_perfil', '{"id":"1"}');
    window.localStorage.setItem('token', 'abc');

    limpiarAlmacenamientoNavegador();

    expect(window.sessionStorage.getItem('sgrai_chat_draft')).toBe('{"paso":3}');
    expect(window.sessionStorage.getItem('sgrai_auth_tmp')).toBeNull();
    expect(window.localStorage.getItem('sgrai_usuario_perfil')).toBeNull();
    expect(window.localStorage.getItem('token')).toBeNull();
  });

  it('handleUnauthorizedSession no limpia almacenamiento ni redirige en rutas públicas (/ciudadania/reportar)', () => {
    window.history.pushState({}, '', '/ciudadania/reportar');
    window.sessionStorage.setItem('sgrai_chat_draft', '{"paso":2}');

    handleUnauthorizedSession();

    expect(window.sessionStorage.getItem('sgrai_chat_draft')).toBe('{"paso":2}');
  });

  it('resolverRutaInicioUsuario respeta returnUrl seguro bajo /gestion para usuarios web', () => {
    expect(
      resolverRutaInicioUsuario({ soloTerreno: false }, '/gestion/centro-incidentes?tab=activos')
    ).toBe('/gestion/centro-incidentes?tab=activos');
    expect(resolverRutaInicioUsuario({ soloTerreno: false }, 'https://evil.example')).toBe('/gestion');
    expect(resolverRutaInicioUsuario({ soloTerreno: false }, '//evil.example')).toBe('/gestion');
    expect(
      resolverRutaInicioUsuario({ soloTerreno: true }, '/terreno/misiones/123')
    ).toBe('/terreno/misiones/123');
  });

  it('derivarCuadrante envía X-Auth-Client: web y mapea { mensaje, incidente } y { error }', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          mensaje: 'Derivado correctamente',
          incidente: { estado: 'DERIVADO_CUADRANTE' },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const resOk = await incidentesService.derivarCuadrante('inc-123', 'cuad-1');
    expect(resOk.exito).toBe(true);
    expect(resOk.mensaje).toBe('Derivado correctamente');
    expect(resOk.estado).toBe('DERIVADO_CUADRANTE');
    const [, init] = fetchMock.mock.calls[0]!;
    expect((init?.headers as Record<string, string>)['X-Auth-Client']).toBe('web');

    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ error: 'Cuadrante sin cobertura' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    );
    const resErr = await incidentesService.derivarCuadrante('inc-123');
    expect(resErr.exito).toBe(false);
    expect(resErr.mensaje).toBe('Cuadrante sin cobertura');
  });

  it('proxy excluye uploads del matcher y valida /terreno exclusivamente con TERRENO_AUTH_COOKIE_NAME', async () => {
    process.env.ALLOWED_HOSTS = 'sgrai.inf.uach.cl';
    expect(proxyConfig.matcher[0]).toContain('uploads|');

    const tokenWeb = firmarTokenPrueba('ENCARGADO');
    const reqTerrenoSoloConWeb = new NextRequest('http://grupo1_frontend:3001/terreno', {
      headers: {
        'x-forwarded-proto': 'https',
        'x-forwarded-host': 'sgrai.inf.uach.cl',
        cookie: `${AUTH_COOKIE_NAME}=${tokenWeb}`,
      },
    });
    const resRedirect = await proxy(reqTerrenoSoloConWeb);
    expect(resRedirect.status).toBe(307);
    expect(resRedirect.headers.get('location')).toBe(
      'https://sgrai.inf.uach.cl/terreno/login?returnUrl=%2Fterreno'
    );

    const tokenTerreno = firmarTokenPrueba('PATRULLA_VERIFICADORA', {
      puedeAccederTerreno: true,
      soloTerreno: true,
    });
    const reqTerrenoConSuCookie = new NextRequest('http://grupo1_frontend:3001/terreno', {
      headers: {
        'x-forwarded-proto': 'https',
        'x-forwarded-host': 'sgrai.inf.uach.cl',
        cookie: `${AUTH_COOKIE_NAME}=${tokenWeb}; ${TERRENO_AUTH_COOKIE_NAME}=${tokenTerreno}`,
      },
    });
    const resOk = await proxy(reqTerrenoConSuCookie);
    expect(resOk.status).toBe(200);
  });
});
