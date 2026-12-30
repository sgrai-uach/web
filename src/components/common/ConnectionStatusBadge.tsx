import React from 'react';
import Chip, { type ChipSize } from '@/components/ui/Chip';

export interface ConnectionStatusBadgeProps {
  connected: boolean;
  size?: ChipSize;
  dotPulse?: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
  tooltip?: string;
  className?: string;
}

export default function ConnectionStatusBadge({
  connected,
  size = 'md',
  dotPulse = true,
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
      size={size}
      dot
      dotPulse={connected && dotPulse}
      className={className}
      title={tooltip || defaultTooltip}
      role="status"
      aria-live="polite"
    >
      {connected ? activeLabel : inactiveLabel}
    </Chip>
  );
}
