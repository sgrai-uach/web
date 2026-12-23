import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as cookieUtils from '@/lib/utils/cookieUtils';

const { mockSocket, ioMock } = vi.hoisted(() => {
  const socket = {
    connected: false,
    active: false,
    connect: vi.fn(),
    disconnect: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
  };
  return {
    mockSocket: socket,
    ioMock: vi.fn(() => socket),
  };
});

vi.mock('socket.io-client', () => ({
  io: ioMock,
}));

import {
  getSocket,
  refreshSocketAuth,
  resolveSocketUrl,
  __resetSocketForTests,
} from '../client';

describe('Socket.io client — autenticación JWT en handshake (HU-70)', () => {
  beforeEach(() => {
    __resetSocketForTests();
    vi.clearAllMocks();
    mockSocket.connected = false;
    mockSocket.active = false;
  });

  it('configura withCredentials: true y no lee el JWT HttpOnly desde cookieUtils en el handshake', () => {
    getSocket();

    expect(ioMock).toHaveBeenCalledTimes(1);
    const options = ioMock.mock.calls[0][1] as {
      withCredentials?: boolean;
      auth: (cb: (data: Record<string, unknown>) => void) => void;
    };
    expect(options.withCredentials).toBe(true);
    expect(typeof options.auth).toBe('function');

    const cb = vi.fn();
    options.auth(cb);
    expect(cb).toHaveBeenCalledWith({ client: 'web' });
  });

  it('envía ámbito client: web en auth cuando no hay sesión iniciada', () => {
    vi.spyOn(cookieUtils, 'getAuthCookie').mockReturnValue(null);

    getSocket();
    const options = ioMock.mock.calls[0][1] as {
      auth: (cb: (data: Record<string, unknown>) => void) => void;
    };

    const cb = vi.fn();
    options.auth(cb);
    expect(cb).toHaveBeenCalledWith({ client: 'web' });
  });

  it('reconecta el socket singleton cuando refreshSocketAuth recibe un nuevo token tras login', () => {
    vi.spyOn(cookieUtils, 'getAuthCookie').mockReturnValue(null);
    getSocket();
    mockSocket.connected = true;
    mockSocket.active = true;

    refreshSocketAuth('nuevo-jwt-login');

    expect(mockSocket.disconnect).toHaveBeenCalledTimes(1);
    expect(mockSocket.connect).toHaveBeenCalledTimes(1);
  });

  it('desconecta sin reconectar cuando refreshSocketAuth recibe null en logout', () => {
    getSocket();
    mockSocket.connected = true;
    mockSocket.active = true;

    refreshSocketAuth(null);

    expect(mockSocket.disconnect).toHaveBeenCalledTimes(1);
    expect(mockSocket.connect).not.toHaveBeenCalled();
  });

  it('BUG-H70-WEB-04: resolveSocketUrl retorna undefined (mismo origen Caddy) en navegador fuera de test sin URL pública', () => {
    const prevSocketUrl = process.env.NEXT_PUBLIC_SOCKET_URL;
    const prevApiUrl = process.env.NEXT_PUBLIC_API_URL;
    const prevNodeEnv = process.env.NODE_ENV;

    delete process.env.NEXT_PUBLIC_SOCKET_URL;
    delete process.env.NEXT_PUBLIC_API_URL;
    vi.stubEnv('NODE_ENV', 'production');

    try {
      expect(resolveSocketUrl()).toBeUndefined();
    } finally {
      if (prevSocketUrl !== undefined) process.env.NEXT_PUBLIC_SOCKET_URL = prevSocketUrl;
      if (prevApiUrl !== undefined) process.env.NEXT_PUBLIC_API_URL = prevApiUrl;
      vi.stubEnv('NODE_ENV', prevNodeEnv || 'test');
    }
  });
});
