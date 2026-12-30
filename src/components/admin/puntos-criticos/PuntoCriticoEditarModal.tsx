'use client';

import React from 'react';
import {
  AlertCircle,
  RotateCcw,
  Navigation,
  Info,
  Lock,
} from 'lucide-react';
import type { PuntoCriticoItem, PrioridadPuntoCritico } from '@/types/puntoCritico';
import Modal, { ModalAlertBox, ModalFooterActions, ModalSectionCard, ModalSummaryBox } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import LocationPickerMap from '@/components/maps/LocationPickerMap';
import { usePuntoCriticoEditForm } from '@/hooks/usePuntoCriticoEditForm';

export interface PuntoCriticoEditarModalProps {
  isOpen: boolean;
  punto: PuntoCriticoItem | null;
  usuarioActivoId: string;
  onCerrar: () => void;
  onGuardadoExitoso: (puntoActualizado: PuntoCriticoItem) => void;
}

const OPCIONES_PRIORIDAD: { valor: PrioridadPuntoCritico; etiqueta: string; color: string }[] = [
  { valor: 'BAJA', etiqueta: 'Baja', color: 'var(--color-success, #2E7D32)' },
  { valor: 'MEDIA', etiqueta: 'Media', color: '#B45309' },
  { valor: 'ALTA', etiqueta: 'Alta', color: 'var(--color-warning, #E65100)' },
  { valor: 'CRITICA', etiqueta: 'Crítica', color: 'var(--color-danger, #D32F2F)' },
];

export default function PuntoCriticoEditarModal({
  isOpen,
  punto,
  usuarioActivoId,
  onCerrar,
  onGuardadoExitoso,
}: PuntoCriticoEditarModalProps) {
  const {
    formData,
    initialCoords,
    cuadrantes,
    clientErrors,
    serverError,
    isSubmitting,
    cargandoDetalle,
    handleFieldChange,
    handleCoordsChange,
    handleCenterValdivia,
    handleResetCoords,
    handleSubmit,
  } = usePuntoCriticoEditForm({
    puntoInicial: punto,
    usuarioActivoId,
    onGuardadoExitoso,
    onCerrar,
  });


  if (!isOpen || !punto) return null;

  const latNum = typeof formData.latitud === 'number' ? formData.latitud : parseFloat(formData.latitud);
  const lngNum = typeof formData.longitud === 'number' ? formData.longitud : parseFloat(formData.longitud);

  const coordsModificadas =
    Math.abs(latNum - initialCoords.latitud) > 0.0001 ||
    Math.abs(lngNum - initialCoords.longitud) > 0.0001;

  const footerActions = (
    <ModalFooterActions>
      <Button
        type="button"
        variant="outline"
        size="md"
        onClick={onCerrar}
        disabled={isSubmitting}
      >
        Cancelar
      </Button>
      <Button
        type="button"
        variant="primary"
        size="md"
        onClick={handleSubmit}
        disabled={isSubmitting || cargandoDetalle}
      >
        {isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
      </Button>
    </ModalFooterActions>
  );

  return (
    <Modal
      isOpen={isOpen}
      eyebrow={punto.codigo}
      title="Editar Punto Crítico"
      subtitle={punto.nombre}
      bodySurface="light"
      onClose={onCerrar}
      onSubmit={handleSubmit}
      formNoValidate
      busy={isSubmitting}
      footerActions={footerActions}
      size="lg"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Banner de Identificación y Código Inmutable */}
        <ModalSummaryBox
          title={
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <span>{punto.codigo}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 500, color: 'var(--color-text-muted, #5F676E)' }}>
                <Lock size={12} aria-hidden="true" />
                Código institucional inmutable
              </span>
            </span>
          }
          badges={
            <Chip variant={punto.activo ? 'success' : 'neutral'} size="sm" dot>
              {punto.estadoTexto || (punto.activo ? 'Activo' : 'Inactivo')}
            </Chip>
          }
        >
          Modifique las características descriptivas, la prioridad o mueva el marcador interactivo en el mapa para actualizar las coordenadas geoespaciales.
        </ModalSummaryBox>

        {/* Mensaje de Error del Servidor (ej. 409 o 403) */}
        {serverError && (
          <ModalAlertBox
            variant="danger"
            role="alert"
            icon={<AlertCircle size={18} aria-hidden="true" />}
            title="Error al guardar:"
          >
            {serverError}
          </ModalAlertBox>
        )}

        {/* Sección: Datos Descriptivos */}
        <ModalSectionCard title="1. Características Generales" accent="teal">
          <Input
            id="edit-punto-nombre"
            label="Nombre o Sector"
            requiredIndicator
            type="text"
            value={formData.nombre}
            onChange={(e) => handleFieldChange('nombre', e.target.value)}
            placeholder="Ej: Sector Humedal Angachilla - Pasaje Los Robles"
            maxLength={150}
            disabled={isSubmitting}
            error={clientErrors.nombre}
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            <Input
              id="edit-punto-tipoRiesgo"
              label="Tipo de Riesgo"
              type="text"
              value={formData.tipoRiesgo}
              onChange={(e) => handleFieldChange('tipoRiesgo', e.target.value)}
              placeholder="Ej: Inundación, Remoción en masa, Marejadas"
              maxLength={100}
              disabled={isSubmitting}
              error={clientErrors.tipoRiesgo}
            />

            <Select
              id="edit-punto-prioridad"
              label="Nivel de Prioridad"
              requiredIndicator
              value={formData.prioridad}
              onChange={(e) => handleFieldChange('prioridad', e.target.value as PrioridadPuntoCritico)}
              disabled={isSubmitting}
              error={clientErrors.prioridad}
              options={OPCIONES_PRIORIDAD.map((opcion) => ({
                value: opcion.valor,
                label: opcion.etiqueta,
              }))}
            />
          </div>

          <Select
            id="edit-punto-cuadrante"
            label="Cuadrante Territorial"
            searchable
            clearable
            searchPlaceholder="Buscar cuadrante..."
            value={formData.cuadranteId}
            onChange={(e) => handleFieldChange('cuadranteId', e.target.value)}
            disabled={isSubmitting}
            options={[
              { value: '', label: 'Central Comunal (Sin cuadrante asignado)' },
              ...cuadrantes.map((del) => ({ value: del.id, label: del.nombre })),
            ]}
          />

          <Textarea
            id="edit-punto-descripcion"
            label="Descripción y Factores de Vulnerabilidad"
            value={formData.descripcion}
            onChange={(e) => handleFieldChange('descripcion', e.target.value)}
            placeholder="Detalle los factores de riesgo observados, antecedentes históricos de desborde o remoción..."
            maxLength={1000}
            rows={3}
            disabled={isSubmitting}
            error={clientErrors.descripcion}
            helperText={`${formData.descripcion.length} / 1000`}
          />
        </ModalSectionCard>

        {/* Sección: Ubicación Geoespacial y Mapa Leaflet */}
        <ModalSectionCard
          title="2. Ubicación Geográfica en Mapa"
          actions={
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCenterValdivia}
                disabled={isSubmitting}
                icon={<Navigation size={13} aria-hidden="true" />}
              >
                Centrar Valdivia
              </Button>

              {coordsModificadas && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleResetCoords}
                  disabled={isSubmitting}
                  icon={<RotateCcw size={13} aria-hidden="true" />}
                >
                  Restablecer
                </Button>
              )}
            </div>
          }
        >

          <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-text-muted, #5F676E)' }}>
            Arrastre el pin en el mapa o ajuste directamente los valores numéricos de latitud y longitud. Los cambios se sincronizan de forma bidireccional.
          </p>

          {/* Componente de Mapa Leaflet */}
          <LocationPickerMap
            latitud={formData.latitud}
            longitud={formData.longitud}
            onChange={handleCoordsChange}
            height="270px"
            ariaLabel={`Mapa interactivo para editar coordenadas del punto ${punto.codigo}`}
          />

          {/* Inputs Numéricos de Latitud y Longitud */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <Input
              id="edit-punto-latitud"
              label="Latitud"
              requiredIndicator
              type="number"
              step="0.000001"
              value={formData.latitud}
              onChange={(e) => handleFieldChange('latitud', e.target.value)}
              disabled={isSubmitting}
              error={clientErrors.latitud}
              style={{ fontFamily: 'monospace' }}
            />

            <Input
              id="edit-punto-longitud"
              label="Longitud"
              requiredIndicator
              type="number"
              step="0.000001"
              value={formData.longitud}
              onChange={(e) => handleFieldChange('longitud', e.target.value)}
              disabled={isSubmitting}
              error={clientErrors.longitud}
              style={{ fontFamily: 'monospace' }}
            />
          </div>

          {/* Nota Informativa sobre sincronización en tiempo real */}
          <ModalAlertBox variant="info" icon={<Info size={16} aria-hidden="true" />}>
            La actualización espacial se reflejará en tiempo real en los visores del Encargado y Supervisor, así como en las aplicaciones de terreno de las patrullas.
          </ModalAlertBox>
        </ModalSectionCard>
      </div>
    </Modal>
  );
}
