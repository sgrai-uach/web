import Chip, { type ChipVariant } from '@/components/ui/Chip';
import type { EstadoRecurso } from '@/types/recurso';

const ESTADOS_CONFIG: Record<
  EstadoRecurso,
  { label: string; variante: ChipVariant }
> = {
  DISPONIBLE: {
    label: 'Disponible',
    variante: 'success',
  },
  ASIGNADO: {
    label: 'En Terreno / Asignado',
    variante: 'info',
  },
  EN_MANTENCION: {
    label: 'En Mantención',
    variante: 'warning',
  },
  BAJO_STOCK: {
    label: 'Bajo Stock (Alerta)',
    variante: 'warning',
  },
  NO_DISPONIBLE: {
    label: 'No Disponible',
    variante: 'danger',
  },
};

interface BadgeEstadoProps {
  estado: EstadoRecurso;
  className?: string;
}

export default function BadgeEstado({ estado, className }: BadgeEstadoProps) {
  const config = ESTADOS_CONFIG[estado] || ESTADOS_CONFIG.NO_DISPONIBLE;

  return (
    <Chip
      variant={config.variante}
      size="md"
      dot
      className={className}
    >
      {config.label}
    </Chip>
  );
}
