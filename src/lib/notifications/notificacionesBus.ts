import type { NotificacionOperativaDTO } from '@/types/notificacionOperativa';

type NotificacionLocalListener = (notif: NotificacionOperativaDTO) => void;

const listeners = new Set<NotificacionLocalListener>();

export function emitirNotificacionOperativaLocal(notif: NotificacionOperativaDTO): void {
  for (const listener of listeners) {
    try {
      listener(notif);
    } catch {
      // Aislar errores de suscriptores para no afectar al emisor
    }
  }
}

export function suscribirNotificacionOperativaLocal(
  listener: NotificacionLocalListener
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

