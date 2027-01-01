import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { verificarTokenJwtEnProxy, esReturnUrlSeguro } from '@/lib/utils/jwtVerifyEdge';
import { resolverUrlEvidencia } from '@/lib/utils/mediaUrl';
import { setAuthCookie, getAuthCookie, removeAuthCookie } from '@/lib/utils/cookieUtils';
import { limpiarAlmacenamientoNavegador } from '@/lib/api/client';

async function firmarJwtHs256(
  payload: Record<string, unknown>,
  secret: string
): Promise<string> {
  const encodeB64Url = (obj: unknown) => {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

  const headerB64 = encodeB64Url({ alg: 'HS256', typ: 'JWT' });
  const payloadB64 = encodeB64Url(payload);
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(`${headerB64}.${payloadB64}`)
  );
  let sigBin = '';
  for (const b of new Uint8Array(sigBuf)) sigBin += String.fromCharCode(b);
  const sigB64 = btoa(sigBin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${headerB64}.${payloadB64}.${sigB64}`;
}

describe('Regresión de Ciberseguridad PCG-CIB-001 (web)', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  describe('PCG-01 / N-01: Verificación criptográfica de JWT en proxy (fail-closed)', () => {
    it('acepta un JWT HS256 válido con firma correcta y exp futuro', async () => {
      process.env.JWT_SECRET = 'secreto-pruebas-hs256-super-seguro-123456';
      const now = Math.floor(Date.now() / 1000);
      const token = await firmarJwtHs256(
        { sub: 'user-1', rolCodigo: 'ADMIN', exp: now + 300 },
        process.env.JWT_SECRET
      );

      const res = await verificarTokenJwtEnProxy(token, now);
      expect(res.valido).toBe(true);
      expect(res.expirado).toBe(false);
      expect(res.payload?.sub).toBe('user-1');
    });

    it('rechaza un JWT con firma manipulada o secreto distinto', async () => {
      process.env.JWT_SECRET = 'secreto-real-del-servidor-123456';
      const now = Math.floor(Date.now() / 1000);
      const tokenForjado = await firmarJwtHs256(
        { sub: 'admin-falso', rolCodigo: 'ADMIN', exp: now + 300 },
        'secreto-atacante'
      );

      const res = await verificarTokenJwtEnProxy(tokenForjado, now);
      expect(res.valido).toBe(false);
      expect(res.expirado).toBe(true);
      expect(res.payload).toBeNull();
    });

    it('rechaza tokens sin claim numérico exp (fail-closed)', async () => {
      process.env.JWT_SECRET = 'secreto-pruebas-hs256-super-seguro-123456';
      const tokenSinExp = await firmarJwtHs256(
        { sub: 'user-1', rolCodigo: 'ADMIN' },
        process.env.JWT_SECRET
      );

      const res = await verificarTokenJwtEnProxy(tokenSinExp);
      expect(res.valido).toBe(false);
      expect(res.expirado).toBe(true);
    });

    it('rechaza tokens en producción si falta JWT_SECRET', async () => {
      vi.stubEnv('NODE_ENV', 'production');
      delete process.env.JWT_SECRET;
      const now = Math.floor(Date.now() / 1000);
      const token = await firmarJwtHs256(
        { sub: 'user-1', rolCodigo: 'ADMIN', exp: now + 300 },
        'cualquier-secreto'
      );

      const res = await verificarTokenJwtEnProxy(token, now);
      expect(res.valido).toBe(false);
      expect(res.expirado).toBe(true);
    });
  });

  describe('H-02 / PCG-01: Cookie HttpOnly no manipulable desde JS', () => {
    it('setAuthCookie y getAuthCookie no exponen ni almacenan JWT en document.cookie o localStorage', () => {
      setAuthCookie('jwt.falso.token');
      expect(getAuthCookie()).toBeNull();
      expect(localStorage.getItem('sgrai_auth_token')).toBeNull();
      expect(document.cookie).not.toContain('jwt.falso.token');
      removeAuthCookie();
    });

    it('limpiarAlmacenamientoNavegador purga claves de sesión sgrai_ y legacy preservando sgrai_chat_draft', () => {
      localStorage.setItem('sgrai_auth_token', 'secret');
      localStorage.setItem('sgrai_user_data', '{"id":1}');
      localStorage.setItem('token', 'legacy');
      sessionStorage.setItem('sgrai_chat_draft', '{"paso":"1"}');

      limpiarAlmacenamientoNavegador();

      expect(localStorage.getItem('sgrai_auth_token')).toBeNull();
      expect(localStorage.getItem('sgrai_user_data')).toBeNull();
      expect(localStorage.getItem('token')).toBeNull();
      expect(sessionStorage.getItem('sgrai_chat_draft')).toBe('{"paso":"1"}');
    });
  });

  describe('Open Redirect & Sanitización de URLs de Evidencia', () => {
    it('esReturnUrlSeguro rechaza URLs externas, protocol-relative y backslashes', () => {
      expect(esReturnUrlSeguro('https://evil.com')).toBe(false);
      expect(esReturnUrlSeguro('//evil.com/phish')).toBe(false);
      expect(esReturnUrlSeguro('/\\evil.com')).toBe(false);
      expect(esReturnUrlSeguro('javascript:alert(1)')).toBe(false);
      expect(esReturnUrlSeguro('/gestion/incidentes')).toBe(true);
      expect(esReturnUrlSeguro('/terreno/misiones', '/terreno')).toBe(true);
      expect(esReturnUrlSeguro('/gestion', '/terreno')).toBe(false);
    });

    it('resolverUrlEvidencia bloquea esquemas peligrosos y mantiene /uploads/ en mismo origen', () => {
      process.env.NEXT_PUBLIC_API_URL = 'https://cdn.sgrai.cl';
      expect(resolverUrlEvidencia('javascript:alert(1)')).toBe('');
      expect(resolverUrlEvidencia('data:text/html,<script>alert(1)</script>')).toBe('');
      expect(resolverUrlEvidencia('vbscript:msgbox(1)')).toBe('');
      expect(resolverUrlEvidencia('/uploads/evidencia/foto.jpg')).toBe('/uploads/evidencia/foto.jpg');
      expect(resolverUrlEvidencia('https://cdn.sgrai.cl/foto.jpg')).toBe('https://cdn.sgrai.cl/foto.jpg');
      expect(resolverUrlEvidencia('https://atacante.example/foto.jpg')).toBe('');
    });
  });
});
