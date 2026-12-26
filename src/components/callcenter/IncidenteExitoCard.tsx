'use client';

import React from 'react';
import { Check, Plus, Home } from 'lucide-react';
import type { IncidenteCreadoExito } from '@/types/incidente-manual';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { formatearEstado, formatearPrioridad, formatearTipologia } from '@/lib/utils/estadoUtils';
import { obtenerVarianteChipPrioridad } from '@/lib/utils/chipVariants';
import CodigoDestacado from './CodigoDestacado';
import styles from './IncidenteExitoCard.module.css';

interface IncidenteExitoCardProps {
  datos: IncidenteCreadoExito;
  onNuevoReporte: () => void;
}

export default function IncidenteExitoCard({
  datos,
  onNuevoReporte,
}: IncidenteExitoCardProps) {
  const estadoLegible = formatearEstado('REPORTADO');
  const prioridadLegible = formatearPrioridad(datos.prioridad);

  return (
    <div role="status" className={styles.card}>
      {/* Encabezado de éxito */}
      <div className={styles.header}>
        <div className={styles.iconBox}>
          <Check size={22} strokeWidth={3} aria-hidden="true" />
        </div>
        <div>
          <Heading as="h2" variant="h3" color="teal-dark" noMargin>
            Reporte Ingresado y Verificado Exitosamente
          </Heading>
          <p className={styles.subtitle}>
            El incidente fue registrado en estado {estadoLegible} y quedó disponible para gestión operativa.
          </p>
        </div>
      </div>

      {/* Bloque de códigos destacados */}
      <div className={styles.codesGrid}>
        <CodigoDestacado
          titulo="Código de Incidente"
          codigo={datos.codigoIncidente}
          subtitulo={`Estado: ${estadoLegible}`}
          variant="teal"
        />
        <CodigoDestacado
          titulo="Código de Seguimiento del Aviso"
          codigo={datos.codigoAviso}
          subtitulo="Verificado en el ingreso"
          variant="mint"
          copiable
        />
      </div>

      {/* Resumen de los datos del incidente */}
      <div className={styles.summaryBox}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Tipo de afectación:</span>
          <strong>{formatearTipologia(datos.tipoAfectacion)}</strong>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Prioridad:</span>
          <Chip variant={obtenerVarianteChipPrioridad(datos.prioridad)} size="sm">
            {prioridadLegible}
          </Chip>
        </div>
        <div className={`${styles.summaryItem} ${styles.summaryFullRow}`}>
          <span className={styles.summaryLabel}>Dirección:</span>
          <strong>{datos.direccion}</strong>
        </div>
      </div>

      {/* Acciones */}
      <div className={styles.actionsRow}>
        <Button
          type="button"
          variant="primary"
          onClick={onNuevoReporte}
          icon={<Plus size={16} />}
        >
          Ingresar otro reporte
        </Button>

        <Button
          href="/gestion"
          variant="secondary"
          icon={<Home size={16} />}
        >
          Volver a Gestión
        </Button>
      </div>
    </div>
  );
}
