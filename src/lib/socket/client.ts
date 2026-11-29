import { io, Socket } from 'socket.io-client';
import { getAuthCookie } from '@/lib/utils/cookieUtils';

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:3001';

let socket: Socket | null = null;
let lastHandshakeToken: string | null = null;

function readCurrentToken(): string | null {
  if (typeof window === 'undefined') return null;
  return getAuthCookie();
}

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      path: '/socket.io/',
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      withCredentials: true,
      auth: (cb) => {
        const token = readCurrentToken();
        lastHandshakeToken = token;
        cb(token ? { token } : {});
      },
    });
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
  if (nextToken === lastHandshakeToken && socket.connected) {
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
}
