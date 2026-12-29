'use client';

import React from 'react';
import { MapPin } from 'lucide-react';
import styles from '@/styles/chatbot.module.css';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import type { DatosReporte } from '@/hooks/useChatbot';
import { formatearRutVisual } from '@/lib/validations/rut';
import { formatearTelefonoVisual } from '@/lib/validations/telefono';

interface ReportSummaryCardProps {
  datos: DatosReporte;
  onConfirmar: () => void;
  onModificar: () => void;
  deshabilitado?: boolean;
}

export const ReportSummaryCard: React.FC<ReportSummaryCardProps> = ({
  datos,
  onConfirmar,
  onModificar,
  deshabilitado = false,
}) => {
  return (
    <div className={styles.summaryCard} aria-label="Resumen de datos del incidente">
      <Heading as="h3" variant="h3" color="charcoal" className={styles.summaryTitle} noMargin>
        Resumen del Reporte
      </Heading>
      <div className={styles.summaryGrid}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Tipo de Afectación</span>
          <span className={styles.summaryValue}>{datos.tipoAfectacion || 'No especificado'}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Ubicación / Dirección</span>
          <span className={styles.summaryValue}>{datos.direccion || 'No especificado'}</span>
          {datos.latitud != null && datos.longitud != null && (
            <div style={{ marginTop: '4px' }}>
              <Chip
                size="sm"
                variant="info"
                icon={<MapPin size={12} />}
                title={`Coordenadas: ${datos.latitud.toFixed(5)}, ${datos.longitud.toFixed(5)}`}
              >
                Ubicación confirmada en mapa
              </Chip>
            </div>
          )}
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Detalle Adicional</span>
          <span className={styles.summaryValue}>{datos.descripcion || 'Sin detalle adicional'}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Informante</span>
          <span className={styles.summaryValue}>{datos.informanteNombre || 'No especificado'}</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>RUT</span>
          <span className={styles.summaryValue}>
            {datos.informanteRut ? formatearRutVisual(datos.informanteRut) : 'No especificado'}
          </span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Teléfono de Contacto (Obligatorio)</span>
          <span className={styles.summaryValue}>
            {datos.informanteTelefono
              ? formatearTelefonoVisual(datos.informanteTelefono)
              : 'No especificado'}
          </span>
        </div>
      </div>

      <div className={styles.summaryActions}>
        <Button
          type="button"
          variant="primary"
          onClick={onConfirmar}
          disabled={deshabilitado}
        >
          {deshabilitado ? 'Enviando reporte...' : 'Confirmar y Enviar Reporte'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={onModificar}
          disabled={deshabilitado}
        >
          Modificar datos
        </Button>
      </div>
    </div>
  );
};
