import createClient from 'openapi-fetch';
import type { paths } from '@/types/api-generated';
import { removeAuthCookie } from '@/lib/utils/cookieUtils';
import { refreshSocketAuth } from '@/lib/socket/client';

const RUTAS_PROTEGIDAS = [
  '/gestion',
  '/admin',
  '/centro-incidentes',
  '/callcenter',
  '/asistente-social',
  '/dashboard',
  '/eventos-atp',
];

const CLAVES_STORAGE_PRESERVADAS = new Set<string>(['sgrai_chat_draft']);

function esClaveSesion(clave: string): boolean {
  if (CLAVES_STORAGE_PRESERVADAS.has(clave)) {
    return false;
  }
  return clave === 'token' || clave.startsWith('sgrai_');
}

export function limpiarAlmacenamientoNavegador(): void {
  if (typeof window === 'undefined') return;
  for (const storage of [window.localStorage, window.sessionStorage]) {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < storage.length; i++) {
        const k = storage.key(i);
        if (k && esClaveSesion(k)) {
          keysToRemove.push(k);
        }
      }
      for (const k of keysToRemove) {
        storage.removeItem(k);
      }
    } catch {
      // Ignorar en entornos sin Web Storage
    }
  }
}

export function handleUnauthorizedSession() {
  if (typeof window === 'undefined') return;

  const pathname = window.location.pathname;
  const rutasPublicas = ['/login', '/recuperar-contrasena', '/restablecer-contrasena'];
  if (
    pathname === '/' ||
    rutasPublicas.some((r) => pathname === r || pathname.startsWith(`${r}/`)) ||
    pathname.startsWith('/ciudadania')
  ) {
    return;
  }

  removeAuthCookie();
  refreshSocketAuth(null);
  limpiarAlmacenamientoNavegador();

  if (!pathname.startsWith('/login')) {
    const esRutaProtegida = RUTAS_PROTEGIDAS.some(
      (ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`)
    );

    if (esRutaProtegida) {
      const returnUrl = encodeURIComponent(pathname + window.location.search);
      try {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`/login?motivo=sesion_expirada&returnUrl=${returnUrl}`);
      } catch {
        // Ignorar excepciones en entornos de prueba jsdom
      }
    }
  }
}

function resolveApiBaseUrl(): string {
  if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'test') {
    return '';
  }
  return (
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:4001'
  );
}

const apiClient = createClient<paths>({
  baseUrl: resolveApiBaseUrl(),
  credentials: 'include',
});

apiClient.use({
  async onRequest({ request }) {
    request.headers.set('X-Auth-Client', 'web');
    return request;
  },
  async onResponse({ response }) {
    if (response.status === 401) {
      handleUnauthorizedSession();
    }
    return response;
  },
});

export default apiClient;
