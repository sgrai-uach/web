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

export function limpiarAlmacenamientoNavegador(): void {
  if (typeof window === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && (k.startsWith('sgrai_') || k === 'token')) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignorar en entornos sin localStorage
  }

  try {
    window.sessionStorage.clear();
  } catch {
    // Ignorar en entornos sin sessionStorage
  }
}

export function handleUnauthorizedSession() {
  if (typeof window === 'undefined') return;
  removeAuthCookie();
  refreshSocketAuth(null);
  limpiarAlmacenamientoNavegador();

  const pathname = window.location.pathname;
  const rutasPublicas = ['/login', '/recuperar-contrasena', '/restablecer-contrasena'];
  if (
    rutasPublicas.some((r) => pathname === r || pathname.startsWith(`${r}/`)) ||
    pathname.startsWith('/ciudadania')
  ) {
    return;
  }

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
