import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy, resolverOrigenPublico } from '@/proxy';
import { esReturnUrlSeguro } from '@/lib/utils/jwtVerifyEdge';
import { resolverUrlEvidencia } from '@/lib/utils/mediaUrl';

describe('Regresión de Ciberseguridad sgrai-web', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllEnvs();
  });

  it('bloquea Host Header Injection y Open Redirect en resolverOrigenPublico', () => {
    vi.stubEnv('NODE_ENV', 'production');
    process.env.PUBLIC_APP_ORIGIN = 'https://sgrai.valdivia.cl';

    const req = new NextRequest('http://localhost:3000/login', {
      headers: {
        'x-forwarded-host': 'evil.attacker.com',
        'x-forwarded-proto': 'javascript',
      },
    });
    expect(resolverOrigenPublico(req)).toBe('https://sgrai.valdivia.cl');
  });

  it('emite CSP con nonce dinámico y sin unsafe-inline en script-src ni ws:/wss: comodín en producción', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    process.env.PUBLIC_APP_ORIGIN = 'https://sgrai.valdivia.cl';

    const req = new NextRequest('http://localhost:3000/login');
    const res = await proxy(req);
    const csp = res.headers.get('Content-Security-Policy') ?? '';

    expect(csp).toMatch(/script-src 'self' 'nonce-[A-Za-z0-9+/=]+' 'strict-dynamic'/);
    expect(csp).not.toContain("script-src 'self' 'unsafe-inline'");
    expect(csp).not.toMatch(/connect-src[^;]*\bws:\b/);
    expect(csp).not.toMatch(/connect-src[^;]*\bwss:\b/);
  });

  it('valida límite de segmento en esReturnUrlSeguro', () => {
    expect(esReturnUrlSeguro('/gestion', '/gestion')).toBe(true);
    expect(esReturnUrlSeguro('/gestion/incidentes?id=1', '/gestion')).toBe(true);
    expect(esReturnUrlSeguro('/gestion-fake', '/gestion')).toBe(false);
    expect(esReturnUrlSeguro('//evil.com', '/gestion')).toBe(false);
  });

  it('bloquea URLs protocol-relative (//) y orígenes externos en resolverUrlEvidencia', () => {
    expect(resolverUrlEvidencia('//evil.com/payload.pdf')).toBe('');
    expect(resolverUrlEvidencia('https://evil.com/payload.pdf')).toBe('');
    expect(resolverUrlEvidencia('javascript:alert(1)')).toBe('');
    expect(resolverUrlEvidencia('/uploads/evidencia/foto.webp')).toBe('/uploads/evidencia/foto.webp');
  });
});
