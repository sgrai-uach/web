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

import { getSocket, refreshSocketAuth, __resetSocketForTests } from '../client';

describe('Socket.io client — autenticación JWT en handshake (HU-70)', () => {
  beforeEach(() => {
    __resetSocketForTests();
    vi.clearAllMocks();
    mockSocket.connected = false;
    mockSocket.active = false;
  });

  it('envía dinámicamente el token JWT desde getAuthCookie en el callback auth del handshake', () => {
    vi.spyOn(cookieUtils, 'getAuthCookie').mockReturnValue('jwt-token-mapa');

    getSocket();

    expect(ioMock).toHaveBeenCalledTimes(1);
    const options = ioMock.mock.calls[0][1] as {
      auth: (cb: (data: Record<string, unknown>) => void) => void;
    };
    expect(typeof options.auth).toBe('function');

    const cb = vi.fn();
    options.auth(cb);
    expect(cb).toHaveBeenCalledWith({ token: 'jwt-token-mapa' });
  });

  it('envía objeto vacío en auth cuando no hay sesión iniciada', () => {
    vi.spyOn(cookieUtils, 'getAuthCookie').mockReturnValue(null);

    getSocket();
    const options = ioMock.mock.calls[0][1] as {
      auth: (cb: (data: Record<string, unknown>) => void) => void;
    };

    const cb = vi.fn();
    options.auth(cb);
    expect(cb).toHaveBeenCalledWith({});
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
    vi.spyOn(cookieUtils, 'getAuthCookie').mockReturnValue('jwt-inicial');
    getSocket();
    const options = ioMock.mock.calls[0][1] as {
      auth: (cb: (data: Record<string, unknown>) => void) => void;
    };
    options.auth(vi.fn());
    mockSocket.connected = true;
    mockSocket.active = true;

    refreshSocketAuth(null);

    expect(mockSocket.disconnect).toHaveBeenCalledTimes(1);
    expect(mockSocket.connect).not.toHaveBeenCalled();
  });
});
