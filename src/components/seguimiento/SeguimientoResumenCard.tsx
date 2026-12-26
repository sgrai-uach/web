'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import styles from '@/styles/seguimiento.module.css';
import Button from '@/components/ui/Button';
import { Chip, type ChipVariant } from '@/components/ui/Chip';
import { formatearEstado, formatearTipologia } from '@/lib/utils/estadoUtils';
import type { DatosSeguimiento, EstadoIncidente } from '@/services/seguimientoService';

interface SeguimientoResumenCardProps {
  datos: DatosSeguimiento;
  actualizadoEnVivo?: boolean;
}

export const SeguimientoResumenCard: React.FC<SeguimientoResumenCardProps> = ({
  datos,
  actualizadoEnVivo = false,
}) => {
  const [copiado, setCopiado] = useState(false);

  const copiarCodigo = () => {
    if (datos.codigoSeguimiento) {
      navigator.clipboard.writeText(datos.codigoSeguimiento);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
  };

  const formatearFecha = (fechaIso: string): string => {
    try {
      const fecha = new Date(fechaIso);
      return new Intl.DateTimeFormat('es-CL', {
        dateStyle: 'medium',
        timeStyle: 'short',
        hour12: false,
        hourCycle: 'h23',
      }).format(fecha);
    } catch {
      return fechaIso;
    }
  };

  const getChipVariant = (estado: EstadoIncidente): ChipVariant => {
    switch (estado) {
      case 'REPORTADO':
        return 'info';
      case 'VERIFICANDO':
        return 'warning';
      case 'EN_ATENCION':
        return 'teal';
      case 'RESUELTO':
        return 'success';
      case 'NO_ABORDABLE':
        return 'danger';
      default:
        return 'neutral';
    }
  };

  return (
    <div
      className={styles.resultCard}
      role="status"
      aria-live="polite"
      aria-label={`Detalle del reporte ${datos.codigoSeguimiento}`}
    >
      {/* Encabezado: Código y Estado */}
      <div className={styles.cardHeader}>
        <div className={styles.codeBlock}>
          <span className={styles.codeLabel}>Código de Seguimiento</span>
          <div className={styles.codeNumberRow}>
            <span className={styles.codeNumber}>{datos.codigoSeguimiento}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copiarCodigo}
              aria-label="Copiar código de seguimiento al portapapeles"
              style={{ minHeight: 'auto', padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
            >
              {copiado ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Check size={12} aria-hidden="true" /> Copiado
                </span>
              ) : (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Copy size={12} aria-hidden="true" /> Copiar
                </span>
              )}
            </Button>
          </div>
        </div>

        <div className={styles.statusBadgeGroup}>
          <Chip
            variant={getChipVariant(datos.estado)}
            size="md"
            className={actualizadoEnVivo ? styles.pulseAnimated : undefined}
          >
            {formatearEstado(datos.estado, datos.estadoEtiqueta || 'Reportado')}
          </Chip>
          {actualizadoEnVivo && (
            <div className={styles.liveIndicator}>
              <span className={styles.liveDot} />
              <span>Actualizado en vivo</span>
            </div>
          )}
        </div>
      </div>

      {/* Descripción oficial entregada por la API en lenguaje ciudadano */}
      <div className={styles.statusDescriptionBox}>
        <p className={styles.statusDescriptionText}>
          {datos.estadoDescripcion}
        </p>
      </div>

      {/* Aviso institucional si el reporte reforzó un caso duplicado en el sector */}
      {datos.esDuplicado && (
        <div className={styles.duplicateNoticeBox}>
          <strong>Nota institucional:</strong> Este requerimiento fue asociado a un incidente ya registrado en tu sector dentro de las últimas 24 horas. Tu aviso sumó prioridad a la coordinación de los equipos municipales en terreno.
        </div>
      )}

      {/* Resumen operativo sin datos personales sensibles */}
      <div className={styles.detailsGrid}>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Tipo de Afectación</span>
          <p className={styles.detailValue}>{formatearTipologia(datos.tipoAfectacion)}</p>
        </div>

        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Ubicación Referencial</span>
          <p className={styles.detailValue}>{datos.direccionAproximada}</p>
        </div>

        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Fecha y Hora de Ingreso</span>
          <p className={styles.detailValue}>{formatearFecha(datos.creadoEn)}</p>
        </div>

        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Última Actualización</span>
          <p className={styles.detailValue}>{formatearFecha(datos.actualizadoEn)}</p>
        </div>

        {datos.descripcion && (
          <div className={`${styles.detailItem} ${styles.detailFullRow}`}>
            <span className={styles.detailLabel}>Detalle Ingresado por el Informante</span>
            <p className={styles.detailValue}>{datos.descripcion}</p>
          </div>
        )}
      </div>
    </div>
  );
};
