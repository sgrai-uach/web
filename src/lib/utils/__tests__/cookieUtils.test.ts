import { describe, it, expect, beforeEach } from 'vitest';
import {
  AUTH_COOKIE_NAME,
  setAuthCookie,
  getAuthCookie,
  removeAuthCookie,
} from '../cookieUtils';

describe('cookieUtils (HttpOnly)', () => {
  beforeEach(() => {
    document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0`;
  });

  it('debe retornar null siempre porque la cookie de sesión es HttpOnly', () => {
    expect(getAuthCookie()).toBeNull();
    setAuthCookie('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.tokenTest');
    expect(getAuthCookie()).toBeNull();
  });

  it('debe soportar removeAuthCookie sin errores en entorno navegador', () => {
    removeAuthCookie();
    expect(getAuthCookie()).toBeNull();
  });
});
