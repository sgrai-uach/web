import { io, Socket } from 'socket.io-client';

/**
 * Resuelve la URL del servidor Socket.io respetando despliegues mismo origen detrás de Caddy.
 * Si no se define NEXT_PUBLIC_SOCKET_URL ni NEXT_PUBLIC_API_URL en navegador, retorna undefined
 * para conectar contra window.location.origin (HTTPS mismo origen).
 */
export function resolveSocketUrl(): string | undefined {
  const configured =
    process.env.NEXT_PUBLIC_SOCKET_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured;
  }
  if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'test') {
    return undefined;
  }
  return 'http://localhost:3001';
}

let socket: Socket | null = null;
let lastHandshakeToken: string | null = null;
const roomRefCounts = new Map<string, number>();

export function retainSocketRooms(rooms: readonly string[]): void {
  for (const room of rooms) {
    roomRefCounts.set(room, (roomRefCounts.get(room) ?? 0) + 1);
  }
}

export function emitJoinSocketRooms(targetSocket: Socket, rooms: readonly string[]): void {
  for (const room of rooms) {
    targetSocket.emit('unirse', room);
    targetSocket.emit('join', room);
  }
}

export function releaseSocketRooms(targetSocket: Socket, rooms: readonly string[]): void {
  for (const room of rooms) {
    const current = roomRefCounts.get(room) ?? 0;
    if (current <= 1) {
      roomRefCounts.delete(room);
      targetSocket.emit('salir', room);
      targetSocket.emit('leave', room);
    } else {
      roomRefCounts.set(room, current - 1);
    }
  }
}

function readCurrentToken(): string | null {
  return null;
}

export function getSocket(): Socket {
  if (!socket) {
    const socketUrl = resolveSocketUrl();
    const options = {
      path: '/api/socket.io/',
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      withCredentials: true,
      auth: (cb: (data: object) => void) => {
        const token = readCurrentToken();
        lastHandshakeToken = token;
        cb(token ? { token, client: 'web' } : { client: 'web' });
      },
    };
    socket = socketUrl ? io(socketUrl, options) : io(options);
    if (typeof socket?.on === 'function') {
      socket.on('connect_error', (err) => {
        const msg = err?.message ?? '';
        if (/autenticaci[oó]n|inv[aá]lida|expirado|revocado|401/i.test(msg)) {
          socket?.disconnect();
          import('@/lib/api/client')
            .then(({ handleUnauthorizedSession }) => handleUnauthorizedSession())
            .catch(() => {});
        }
      });
    }
  } else {
    const currentToken = readCurrentToken();
    if (currentToken && currentToken !== lastHandshakeToken) {
      lastHandshakeToken = currentToken;
      if (socket.connected) {
        socket.disconnect();
      }
      socket.connect();
    }
  }
  return socket;
}

/**
 * Sincroniza el token JWT en el handshake del socket singleton ante login/logout.
 * Si el socket aún no fue inicializado, es una operación segura sin efectos secundarios.
 */
export function refreshSocketAuth(explicitToken?: string | null): void {
  if (!socket) return;

  const nextToken = explicitToken !== undefined ? explicitToken : readCurrentToken();
  if (nextToken && nextToken === lastHandshakeToken && socket.connected) {
    return;
  }

  lastHandshakeToken = nextToken;

  if (socket.connected || socket.active) {
    socket.disconnect();
    if (nextToken) {
      socket.connect();
    }
  }
}

/**
 * Reinicia el singleton del cliente Socket.io para aislamiento en pruebas unitarias.
 */
export function __resetSocketForTests(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  lastHandshakeToken = null;
  roomRefCounts.clear();
}
