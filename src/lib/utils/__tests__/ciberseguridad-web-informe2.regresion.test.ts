import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';
import { esReturnUrlSeguro } from '@/lib/utils/jwtVerifyEdge';
import { loginUsuario } from '@/services/seguridadService';
import apiClient from '@/lib/api/client';

describe('Regresión Ciberseguridad web/ (Informe PCG 2)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('evita bucle infinito en /login?motivo=sesion_expirada limpiando cookie sgrai_auth_token', async () => {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(
      JSON.stringify({
        sub: '00000000-0000-4000-8000-000000000001',
        rolCodigo: 'ADMIN',
        iss: 'sgrai-api',
        aud: 'sgrai-clients',
        exp: Math.floor(Date.now() / 1000) + 3600,
      })
    ).toString('base64url');
    const fakeJwt = `${header}.${payload}.firma`;

    const req = new NextRequest('http://localhost:3000/login?motivo=sesion_expirada', {
      headers: {
        cookie: `sgrai_auth_token=${fakeJwt}`,
      },
    });

    const res = await proxy(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('location')).toBeNull();
    expect(res.cookies.get('sgrai_auth_token')?.value).toBe('');
  });

  it('esReturnUrlSeguro rechaza URLs externas y esquemas inseguros', () => {
    expect(esReturnUrlSeguro('https://evil.com', '/terreno')).toBe(false);
    expect(esReturnUrlSeguro('//evil.com/terreno', '/terreno')).toBe(false);
    expect(esReturnUrlSeguro('javascript:alert(1)', '/terreno')).toBe(false);
    expect(esReturnUrlSeguro('/terreno/misiones/1', '/terreno')).toBe(true);
  });

  it('loginUsuario opera correctamente sin token en JSON (cookie HttpOnly)', async () => {
    const postSpy = vi.spyOn(apiClient, 'POST').mockResolvedValueOnce({
      data: {
        data: {
          tipoSesion: 'cookie',
          expiraEn: '2026-12-20T12:00:00.000Z',
          usuario: {
            id: '00000000-0000-4000-8000-000000000001',
            rut: '11111111-1',
            nombre: 'Admin',
            email: 'admin@valdivia.cl',
            rolId: '20000000-0000-4000-8000-000000000001',
            rolNombre: 'Administrador',
            rolCodigo: 'ADMIN',
            delegacionId: null,
            permisos: ['seguridad:roles:leer'],
          },
        },
      },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);

    const resultado = await loginUsuario({
      identificador: 'admin@valdivia.cl',
      password: 'PasswordSegura123!',
    });

    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(resultado.token).toBeUndefined();
    expect(resultado.usuario.email).toBe('admin@valdivia.cl');
  });
});
