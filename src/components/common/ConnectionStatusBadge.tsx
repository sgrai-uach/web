import React from 'react';
import Chip from '@/components/ui/Chip';

export interface ConnectionStatusBadgeProps {
  connected: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
  tooltip?: string;
  className?: string;
}

export default function ConnectionStatusBadge({
  connected,
  activeLabel = 'En vivo',
  inactiveLabel = 'Reconectando...',
  tooltip,
  className = '',
}: ConnectionStatusBadgeProps) {
  const defaultTooltip = connected
    ? 'Conexión activa con el servidor en tiempo real'
    : 'Intentando restablecer conexión con el servidor...';

  return (
    <Chip
      variant={connected ? 'success' : 'warning'}
      size="md"
      dot
      className={className}
      title={tooltip || defaultTooltip}
      role="status"
      aria-live="polite"
    >
      {connected ? activeLabel : inactiveLabel}
    </Chip>
  );
}
