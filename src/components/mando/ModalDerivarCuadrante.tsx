'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { MapPin } from 'lucide-react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import Select, { type SelectOption } from '@/components/ui/Select';
import InlineNotice from '@/components/ui/InlineNotice';
import { useOptionalToast } from '@/components/ui/Toast';
import { useCatalogos } from '@/hooks/useCatalogos';
import { incidentesService } from '@/services/incidentesService';
import styles from './ModalDerivarCuadrante.module.css';

const DynamicPointPreviewMap = dynamic(
  () => import('@/components/maps/PointPreviewMapInner'),
  {
    ssr: false,
    loading: () => (
      <div className={styles.mapaPlaceholder}>
        Cargando mapa de cuadrantes...
      </div>
    ),
  }
);

export interface IncidenteDerivableResumen {
  id: string;
  codigo: string;
  direccion?: string | null;
  cuadranteId?: string | null;
  cuadranteNombre?: string | null;
  latitud?: number | null;
  longitud?: number | null;
  prioridad?: string | null;
}

export interface ModalDerivarCuadranteProps {
  isOpen: boolean;
  onClose: () => void;
  incidente: IncidenteDerivableResumen | null;
  onSuccess: (data: {
    incidenteId: string;
    cuadranteId?: string;
    cuadranteNombre?: string;
  }) => void;
}

export const ModalDerivarCuadrante: React.FC<ModalDerivarCuadranteProps> = ({
  isOpen,
  onClose,
  incidente,
  onSuccess,
}) => {
  const toast = useOptionalToast();
  const { cuadrantes = [], resolverId } = useCatalogos();
  const [cuadranteOverrideId, setCuadranteOverrideId] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cuadranteActualId = useMemo(() => {
    if (!incidente) return '';
    if (incidente.cuadranteId) return incidente.cuadranteId;
    if (incidente.cuadranteNombre && typeof resolverId === 'function') {
      return resolverId(incidente.cuadranteNombre) ?? '';
    }
    if (incidente.cuadranteNombre) {
      const match = cuadrantes.find(
        (c) => c.nombre.toLowerCase() === incidente.cuadranteNombre?.toLowerCase()
      );
      return match?.id ?? '';
    }
    return '';
  }, [incidente, resolverId, cuadrantes]);

  const cuadranteSeleccionadoId = cuadranteOverrideId ?? cuadranteActualId;

  const tieneCoordenadasValidas =
    typeof incidente?.latitud === 'number' &&
    typeof incidente?.longitud === 'number' &&
    Number.isFinite(incidente.latitud) &&
    Number.isFinite(incidente.longitud);

  const opcionesCuadrante = useMemo<SelectOption[]>(() => {
    return [
      { value: '', label: 'Seleccionar cuadrante...' },
      ...cuadrantes.map((c) => ({
        value: c.id,
        label: c.nombre,
        ...(c.id === cuadranteActualId
          ? { badges: [{ label: 'Actual', tone: 'info' as const }] }
          : {}),
      })),
    ];
  }, [cuadrantes, cuadranteActualId]);

  const handleClose = () => {
    if (enviando) return;
    setError(null);
    onClose();
  };

  const handleConfirmar = async () => {
    if (!incidente || !cuadranteSeleccionadoId || enviando) return;

    setEnviando(true);
    setError(null);

    const resultado = await incidentesService.derivarCuadrante(
      incidente.id,
      cuadranteSeleccionadoId
    );
    setEnviando(false);

    if (resultado.exito) {
      const nombreSeleccionado =
        resultado.cuadranteNombre ||
        cuadrantes.find((c) => c.id === cuadranteSeleccionadoId)?.nombre;
      toast?.showSuccess(resultado.mensaje, 'Derivación a Cuadrante');
      onSuccess({
        incidenteId: incidente.id,
        cuadranteId: resultado.cuadranteId || cuadranteSeleccionadoId,
        cuadranteNombre: nombreSeleccionado,
      });
      onClose();
      return;
    }

    setError(
      resultado.mensaje ||
        'No fue posible derivar el incidente al cuadrante seleccionado.'
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Derivar incidente a cuadrante"
      maxWidth="640px"
    >
      <div className={styles.contenedor}>
        {incidente && (
          <div className={styles.encabezado}>
            <span className={styles.codigoIncidente}>{incidente.codigo}</span>
            {incidente.direccion && (
              <p className={styles.direccion}>{incidente.direccion}</p>
            )}
          </div>
        )}

        <p className={styles.descripcion}>
          Selecciona el cuadrante territorial que asumirá la verificación y gestión
          inicial de este incidente.
        </p>

        {tieneCoordenadasValidas ? (
          <div
            className={styles.mapaWrapper}
            data-testid="mapa-derivar-cuadrante"
          >
            <DynamicPointPreviewMap
              latitud={incidente!.latitud!}
              longitud={incidente!.longitud!}
              titulo={incidente!.codigo}
              direccion={incidente!.direccion ?? undefined}
              prioridad={incidente!.prioridad ?? undefined}
              height="260px"
              minHeight="260px"
              zoom={14}
              compactOverlay
              openPopupOnMount={false}
              cuadranteResaltadoId={cuadranteSeleccionadoId || null}
              onCuadranteClick={(id) => {
                setCuadranteOverrideId(id);
                if (error) setError(null);
              }}
              testId="mapa-derivar-cuadrante-leaflet"
            />
            <p className={styles.mapaAyuda}>
              Haz clic sobre un cuadrante en el mapa o elígelo en el selector inferior.
            </p>
          </div>
        ) : (
          <div
            className={styles.mapaSinCoords}
            data-testid="mapa-derivar-cuadrante-sin-coords"
          >
            Sin coordenadas GPS disponibles para previsualizar el mapa.
          </div>
        )}

        <div className={styles.campoCuadrante}>
          <Select
            id="modal-derivar-cuadrante-select"
            label="Cuadrante destino"
            requiredIndicator
            searchable
            searchPlaceholder="Buscar cuadrante..."
            options={opcionesCuadrante}
            value={cuadranteSeleccionadoId}
            onChange={(e) => {
              setCuadranteOverrideId(e.target.value);
              if (error) setError(null);
            }}
          />
        </div>

        {error && (
          <InlineNotice variant="error">
            {error}
          </InlineNotice>
        )}

        <div className={styles.acciones}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClose}
            disabled={enviando}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            icon={<MapPin size={14} style={{ flexShrink: 0 }} aria-hidden="true" />}
            onClick={handleConfirmar}
            disabled={enviando || !cuadranteSeleccionadoId}
          >
            {enviando ? 'Derivando...' : 'Derivar a Cuadrante'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
