'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Check, MapPin } from 'lucide-react';
import Modal, { ModalFooterActions } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import styles from '@/styles/chatbot.module.css';

const LocationPickerMap = dynamic(
  () => import('@/components/maps/LocationPickerMap'),
  {
    ssr: false,
    loading: () => <div className={styles.mapLoading}>Cargando mapa...</div>,
  }
);

export interface ChatLocationMapModalProps {
  isOpen: boolean;
  direccion: string;
  coordenadas: { latitud: number; longitud: number } | null;
  buscandoUbicacion: boolean;
  pinAjustadoManualmente: boolean;
  fuenteUbicacion?: 'nominatim' | 'sector' | 'sin_coincidencia' | 'gps' | null;
  onSelectLocation: (coords: { latitud: number; longitud: number }) => void;
  onConfirmar: () => void;
  onEditarDireccion: () => void;
}

export const ChatLocationMapModal: React.FC<ChatLocationMapModalProps> = ({
  isOpen,
  direccion,
  coordenadas,
  buscandoUbicacion,
  pinAjustadoManualmente,
  fuenteUbicacion = null,
  onSelectLocation,
  onConfirmar,
  onEditarDireccion,
}) => {
  const tienePin =
    coordenadas != null &&
    Number.isFinite(coordenadas.latitud) &&
    Number.isFinite(coordenadas.longitud);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onEditarDireccion}
      size="md"
      bodySurface="white"
      icon={<MapPin size={18} />}
      title="Confirma la ubicación"
      subtitle="Si el pin no está en el lugar exacto, toca el mapa o arrástralo."
      busy={buscandoUbicacion}
      footerActions={
        <ModalFooterActions className={styles.confirmMapFooter}>
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onEditarDireccion}
            disabled={buscandoUbicacion}
          >
            Editar dirección
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={onConfirmar}
            loading={buscandoUbicacion}
            disabled={buscandoUbicacion}
            icon={<Check size={16} />}
          >
            Confirmar ubicación
          </Button>
        </ModalFooterActions>
      }
    >
      <div className={styles.confirmMapAddress}>
        <MapPin size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
        <span>{direccion}</span>
      </div>

      <div className={styles.confirmMapCanvas}>
        <LocationPickerMap
          soloMapa
          latitud={coordenadas?.latitud}
          longitud={coordenadas?.longitud}
          onUserSelectLocation={onSelectLocation}
          height="clamp(280px, 48dvh, 380px)"
          ariaLabel="Mapa de Valdivia para confirmar o ajustar la ubicación del incidente"
        />
      </div>

      <div className={styles.confirmMapStatus} aria-live="polite">
        {buscandoUbicacion ? (
          <span role="status">Ubicando dirección en el mapa...</span>
        ) : pinAjustadoManualmente ? (
          <span role="status">Ubicación ajustada manualmente en el mapa</span>
        ) : !tienePin ? (
          <span role="status">
            No encontramos esa dirección exacta en el mapa. Toca el mapa para marcar el punto exacto.
          </span>
        ) : fuenteUbicacion === 'sector' ? (
          <span role="status">
            Ubicación aproximada al sector. Toca el mapa o arrastra el pin para mayor precisión.
          </span>
        ) : null}
      </div>
    </Modal>
  );
};
