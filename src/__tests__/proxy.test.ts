import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy, decodificarPayloadJwt } from '../proxy';
import {
  AUTH_COOKIE_NAME,
  TERRENO_AUTH_COOKIE_NAME,
} from '@/lib/utils/cookieUtils';

function crearJwtMock(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(
    JSON.stringify({
      exp: Math.floor(Date.now() / 1000) + 3600,
      ...payload,
    })
  )
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${header}.${body}.signature`;
}

describe('proxy middleware (sgrai-web)', () => {
  it('debe extraer soloTerreno y puedeAccederTerreno desde un token JWT válido', () => {
    const token = crearJwtMock({
      sub: 'u-1',
      rolCodigo: 'ROL_CUSTOM_TERRENO',
      puedeAccederTerreno: true,
      soloTerreno: true,
    });
    const payload = decodificarPayloadJwt(token);
    expect(payload?.puedeAccederTerreno).toBe(true);
    expect(payload?.soloTerreno).toBe(true);
  });

  it('debe redirigir a /terreno cuando un usuario con soloTerreno=true accede a /login sin returnUrl', async () => {
    const token = crearJwtMock({
      sub: 'u-pat',
      rolCodigo: 'ROL_CUSTOM_TERRENO',
      puedeAccederTerreno: true,
      soloTerreno: true,
    });
    const req = new NextRequest('http://localhost:3000/login', {
      headers: {
        cookie: `${AUTH_COOKIE_NAME}=${token}`,
      },
    });

    const res = await proxy(req);
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe('http://localhost:3000/terreno');
  });

  it('debe redirigir a /terreno cuando un usuario con soloTerreno=true accede a /gestion', async () => {
    const token = crearJwtMock({
      sub: 'u-cuad',
      rolCodigo: 'BRIGADISTA',
      puedeAccederTerreno: true,
      soloTerreno: true,
    });
    const req = new NextRequest('http://localhost:3000/gestion', {
      headers: {
        cookie: `${AUTH_COOKIE_NAME}=${token}`,
      },
    });

    const res = await proxy(req);
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe('http://localhost:3000/terreno');
  });

  it('debe redirigir a /gestion cuando un usuario con rol ADMIN accede a /login sin returnUrl', async () => {
    const token = crearJwtMock({ sub: 'u-adm', rolCodigo: 'ADMIN' });
    const req = new NextRequest('http://localhost:3000/login', {
      headers: {
        cookie: `${AUTH_COOKIE_NAME}=${token}`,
      },
    });

    const res = await proxy(req);
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe('http://localhost:3000/gestion');
  });

  it('debe permitir acceso público sin sesión a las rutas de infraestructura PWA (/terreno/manifest.webmanifest, /terreno/sw.js)', async () => {
    const reqManifest = new NextRequest('http://localhost:3000/terreno/manifest.webmanifest');
    const resManifest = await proxy(reqManifest);
    expect(resManifest.status).toBe(200);

    const reqSw = new NextRequest('http://localhost:3000/terreno/sw.js');
    const resSw = await proxy(reqSw);
    expect(resSw.status).toBe(200);

    const reqLoginPwa = new NextRequest('http://localhost:3000/terreno/login');
    const resLoginPwa = await proxy(reqLoginPwa);
    expect(resLoginPwa.status).toBe(200);

    const reqChunkPwa = new NextRequest('http://localhost:3000/terreno/_next/static/chunks/main.js');
    const resChunkPwa = await proxy(reqChunkPwa);
    expect(resChunkPwa.status).toBe(200);
  });

  it('debe redirigir a /terreno cuando un rol exclusivo de terreno intenta ingresar a /eventos-atp/prevencion/[id]', async () => {
    const tokenPatrulla = crearJwtMock({
      sub: 'u-pat',
      rolCodigo: 'PATRULLA_VERIFICADORA',
      puedeAccederTerreno: true,
      soloTerreno: true,
    });
    const reqPat = new NextRequest(
      'http://localhost:3000/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001',
      { headers: { cookie: `${AUTH_COOKIE_NAME}=${tokenPatrulla}` } }
    );
    const resPat = await proxy(reqPat);
    expect(resPat.status).toBe(307);
    expect(resPat.headers.get('location')).toBe('http://localhost:3000/terreno');

    const tokenCuadrilla = crearJwtMock({
      sub: 'u-cuad',
      rolCodigo: 'DELEGADO_CUADRILLA',
      puedeAccederTerreno: true,
      soloTerreno: true,
    });
    const reqCuad = new NextRequest(
      'http://localhost:3000/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001',
      { headers: { cookie: `${AUTH_COOKIE_NAME}=${tokenCuadrilla}` } }
    );
    const resCuad = await proxy(reqCuad);
    expect(resCuad.status).toBe(307);
    expect(resCuad.headers.get('location')).toBe('http://localhost:3000/terreno');
  });

  it('HU-68: debe redirigir a /terreno si un perfil soloTerreno intenta acceder a /gestion/admin/recursos o /gestion/admin/cuadrillas', async () => {
    const token = crearJwtMock({
      sub: 'u-cuad',
      rolCodigo: 'DELEGADO_CUADRILLA',
      puedeAccederTerreno: true,
      soloTerreno: true,
    });

    const reqRecursos = new NextRequest('http://localhost:3000/gestion/admin/recursos', {
      headers: { cookie: `${AUTH_COOKIE_NAME}=${token}` },
    });
    const resRecursos = await proxy(reqRecursos);
    expect(resRecursos.status).toBe(307);
    expect(resRecursos.headers.get('location')).toBe('http://localhost:3000/terreno');

    const reqCuadrillas = new NextRequest('http://localhost:3000/gestion/admin/cuadrillas', {
      headers: { cookie: `${AUTH_COOKIE_NAME}=${token}` },
    });
    const resCuadrillas = await proxy(reqCuadrillas);
    expect(resCuadrillas.status).toBe(307);
    expect(resCuadrillas.headers.get('location')).toBe('http://localhost:3000/terreno');
  });

  it('redirige a /terreno/login?motivo=sesion_expirada y elimina cookie de terreno cuando el JWT expiró en /terreno', async () => {
    const expiredToken = crearJwtMock({
      sub: 'u-pat',
      rolCodigo: 'PATRULLA_VERIFICADORA',
      exp: Math.floor(Date.now() / 1000) - 60,
    });
    const req = new NextRequest('http://localhost:3000/terreno', {
      headers: { cookie: `${TERRENO_AUTH_COOKIE_NAME}=${expiredToken}` },
    });

    const res = await proxy(req);
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe(
      'http://localhost:3000/terreno/login?motivo=sesion_expirada&returnUrl=%2Fterreno'
    );
    expect(res.cookies.get(TERRENO_AUTH_COOKIE_NAME)?.value).toBe('');
  });

  it('permite renderizar /login (200) y elimina cookie cuando el JWT expiró', async () => {
    const expiredToken = crearJwtMock({
      sub: 'u-adm',
      rolCodigo: 'ADMIN',
      exp: Math.floor(Date.now() / 1000) - 60,
    });
    const req = new NextRequest('http://localhost:3000/login', {
      headers: { cookie: `${AUTH_COOKIE_NAME}=${expiredToken}` },
    });

    const res = await proxy(req);
    expect(res.status).toBe(200);
    expect(res.cookies.get(AUTH_COOKIE_NAME)?.value).toBe('');
  });

  it('redirige a /gestion (y no a /terreno) si un rol de oficina accede a /login?returnUrl=/terreno', async () => {
    const adminToken = crearJwtMock({
      sub: 'u-adm',
      rolCodigo: 'ADMIN',
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    const req = new NextRequest('http://localhost:3000/login?returnUrl=%2Fterreno', {
      headers: { cookie: `${AUTH_COOKIE_NAME}=${adminToken}` },
    });

    const res = await proxy(req);
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe('http://localhost:3000/gestion');
  });

  it('redirige a /terreno/login?motivo=sin_permiso_terreno sin borrar cookie cuando un usuario sin permiso en cookie de terreno accede a /terreno', async () => {
    const adminToken = crearJwtMock({
      sub: 'u-adm',
      rolCodigo: 'ADMIN',
      puedeAccederTerreno: false,
      soloTerreno: false,
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    const req = new NextRequest('http://localhost:3000/terreno', {
      headers: { cookie: `${TERRENO_AUTH_COOKIE_NAME}=${adminToken}` },
    });

    const res = await proxy(req);
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe(
      'http://localhost:3000/terreno/login?motivo=sin_permiso_terreno&returnUrl=%2Fterreno'
    );
    expect(res.headers.get('set-cookie')).toBeNull();
  });

  it('permite paso (200) a /terreno con JWT vigente con puedeAccederTerreno=true en cookie de terreno', async () => {
    const patrullaToken = crearJwtMock({
      sub: 'u-pat',
      rolCodigo: 'ROL_CUSTOM_TERRENO',
      puedeAccederTerreno: true,
      soloTerreno: true,
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    const req = new NextRequest('http://localhost:3000/terreno', {
      headers: { cookie: `${TERRENO_AUTH_COOKIE_NAME}=${patrullaToken}` },
    });

    expect((await proxy(req)).status).toBe(200);
  });
});
