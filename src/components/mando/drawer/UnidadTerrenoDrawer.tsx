'use client';

import React, { useState } from 'react';
import {
  Shield,
  HardHat,
  HeartHandshake,
  MapPin,
  Clock,
  Crosshair,
  ExternalLink,
  UserCheck,
  Mail,
  Phone,
} from 'lucide-react';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import InlineNotice from '@/components/ui/InlineNotice';
import {
  DetailDrawer,
  DetailSectionCard,
  DetailKeyValueGrid,
} from '@/components/common/drawer';
import type { RecursoTerrenoMapaFeature } from '@/types/mapa';
import type { AsistenteSocialItem } from '@/types/asistenteSocialPersonal';
import { obtenerAsistentesSociales } from '@/services/asistentesSocialesService';
import { obtenerEtiquetaTipoUnidadTerreno } from '../mapaIconHelpers';
import { formatearTiempoRelativo } from '@/lib/utils/timeUtils';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import { formatearRutVisual } from '@/lib/validations/rut';
import {
  formatearTelefonoVisual,
  normalizarTelefonoParaEnvio,
} from '@/lib/validations/telefono';

export interface UnidadTerrenoDrawerProps {
  unidad: RecursoTerrenoMapaFeature | null;
  onCerrar: () => void;
  onCentrarEnMapa?: (unidad: RecursoTerrenoMapaFeature) => void;
  onSelectCuadrilla?: (cuadrillaId: string) => void;
}

export const UnidadTerrenoDrawer: React.FC<UnidadTerrenoDrawerProps> = ({
  unidad,
  onCerrar,
  onCentrarEnMapa,
  onSelectCuadrilla,
}) => {
  const [fichaAsistente, setFichaAsistente] = useState<AsistenteSocialItem | null>(null);
  const [fichaAbierta, setFichaAbierta] = useState(false);
  const [cargandoFicha, setCargandoFicha] = useState(false);
  const [errorFicha, setErrorFicha] = useState<string | null>(null);

  if (!unidad) return null;

  const { properties: props, geometry } = unidad;
  const [lng, lat] = geometry.coordinates;
  const tipoLabel = obtenerEtiquetaTipoUnidadTerreno(props.tipoUnidad);

  const Icon =
    props.tipoUnidad === 'PATRULLA'
      ? Shield
      : props.tipoUnidad === 'ASISTENTE_SOCIAL'
      ? UserCheck
      : HardHat;

  const ultimaActTexto = props.ultimaActualizacionUbicacion
    ? formatearTiempoRelativo(props.ultimaActualizacionUbicacion)
    : 'Sin registro reciente';

  const handleVerFichaAsistente = async () => {
    if (fichaAbierta && fichaAsistente) {
      setFichaAbierta(false);
      return;
    }

    setFichaAbierta(true);
    if (fichaAsistente) return;

    setCargandoFicha(true);
    setErrorFicha(null);
    try {
      const nombreNormalizado = props.nombre.trim().toLowerCase();
      const buscarCoincidencia = (lista: AsistenteSocialItem[]) =>
        lista.find(
          (a) =>
            (props.usuarioId && a.usuarioId === props.usuarioId) ||
            (props.personalId && a.personalId === props.personalId) ||
            a.personalId === props.id ||
            a.usuarioId === props.id ||
            a.nombreCompleto.trim().toLowerCase() === nombreNormalizado
        ) ?? null;

      const resBusqueda = await obtenerAsistentesSociales({
        busqueda: props.nombre,
        pagina: 1,
        limite: 50,
      });
      let match = buscarCoincidencia(resBusqueda.data);

      if (!match) {
        const resCompleta = await obtenerAsistentesSociales({
          pagina: 1,
          limite: 100,
        });
        match = buscarCoincidencia(resCompleta.data);
      }

      if (!match) {
        setErrorFicha('No se encontraron datos adicionales en la nómina de asistentes sociales.');
      } else {
        setFichaAsistente(match);
      }
    } catch (err) {
      setErrorFicha(
        err instanceof Error
          ? err.message
          : 'No fue posible consultar la ficha del asistente social.'
      );
    } finally {
      setCargandoFicha(false);
    }
  };

  return (
    <DetailDrawer
      isOpen
      onClose={onCerrar}
      size="md"
      entityLabel={tipoLabel}
      entityIcon={<Icon size={13} aria-hidden="true" />}
      title={props.nombre}
      ariaLabel={`Detalle de ${tipoLabel}: ${props.nombre}`}
      closeButtonLabel="Cerrar detalle de unidad"
      headerBadges={
        <>
          {props.codigo && (
            <Chip variant="neutral" size="sm">
              {props.codigo}
            </Chip>
          )}
          <Chip variant="info" size="sm">
            {formatearEstado(props.estado)}
          </Chip>
          <Chip variant={props.ubicacionReciente ? 'success' : 'warning'} size="sm">
            {props.ubicacionReciente ? 'Señal reciente' : 'Señal > 30 min'}
          </Chip>
        </>
      }
      footerActions={
        onCentrarEnMapa ||
        (props.tipoUnidad === 'CUADRILLA' && onSelectCuadrilla) ||
        props.tipoUnidad === 'ASISTENTE_SOCIAL' ? (
          <>
            {onCentrarEnMapa && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                icon={<Crosshair size={14} />}
                onClick={() => onCentrarEnMapa(unidad)}
              >
                Centrar en mapa
              </Button>
            )}

            {props.tipoUnidad === 'CUADRILLA' && onSelectCuadrilla && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={<ExternalLink size={14} />}
                onClick={() => {
                  onCerrar();
                  onSelectCuadrilla(props.id);
                }}
              >
                Ver ficha de cuadrilla
              </Button>
            )}

            {props.tipoUnidad === 'ASISTENTE_SOCIAL' && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={<UserCheck size={14} />}
                onClick={() => void handleVerFichaAsistente()}
              >
                {fichaAbierta ? 'Ocultar ficha del asistente' : 'Ver ficha del asistente'}
              </Button>
            )}
          </>
        ) : undefined
      }
    >
      <DetailSectionCard
        title="Información Operativa y Territorial"
        icon={<MapPin size={16} />}
      >
        <DetailKeyValueGrid
          items={[
            {
              label: 'Cuadrante Territorial',
              value: props.cuadranteNombre ?? 'Sin cuadrante asignado',
            },
            {
              label: 'Última Ubicación',
              value: (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={13} aria-hidden="true" />
                  <span>{ultimaActTexto}</span>
                </span>
              ),
            },
            {
              label: 'Coordenadas (WGS84)',
              value: (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={13} aria-hidden="true" />
                  <span>
                    {typeof lat === 'number' ? lat.toFixed(5) : '—'},{' '}
                    {typeof lng === 'number' ? lng.toFixed(5) : '—'}
                  </span>
                </span>
              ),
            },
            {
              label: 'Misión Activa',
              value: props.misionActivaId ? 'En misión asignada' : 'Sin misión activa',
            },
          ]}
        />
      </DetailSectionCard>

      {props.tipoUnidad === 'ASISTENTE_SOCIAL' && fichaAbierta && (
        <DetailSectionCard
          title="Ficha del Asistente Social"
          icon={<UserCheck size={16} />}
          ariaLabel="Ficha del asistente social"
        >
          {cargandoFicha ? (
            <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted, #5F676E)' }}>
              Cargando ficha del asistente...
            </div>
          ) : errorFicha ? (
            <>
              <InlineNotice variant="error">{errorFicha}</InlineNotice>
              <div>
                <Button
                  href={`/gestion/asistente-social/personal?busqueda=${encodeURIComponent(props.nombre)}`}
                  variant="outline"
                  size="sm"
                  icon={<ExternalLink size={14} />}
                >
                  Abrir nómina de Asistentes Sociales
                </Button>
              </div>
            </>
          ) : fichaAsistente ? (
            <>
              <DetailKeyValueGrid
                items={[
                  {
                    label: 'Nombre Completo',
                    value: fichaAsistente.nombreCompleto,
                  },
                  {
                    label: 'RUT',
                    value: formatearRutVisual(fichaAsistente.rut),
                  },
                  {
                    label: 'Correo Institucional',
                    value: (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Mail size={13} aria-hidden="true" />
                        <span>{fichaAsistente.email}</span>
                      </span>
                    ),
                  },
                  {
                    label: 'Teléfono',
                    value: fichaAsistente.telefono ? (
                      <a
                        href={`tel:${normalizarTelefonoParaEnvio(fichaAsistente.telefono)}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          color: 'var(--color-primary-teal, #2D5E6E)',
                          fontWeight: 600,
                          textDecoration: 'none',
                        }}
                      >
                        <Phone size={13} aria-hidden="true" />
                        <span>{formatearTelefonoVisual(fichaAsistente.telefono)}</span>
                      </a>
                    ) : (
                      'No registrado'
                    ),
                  },
                  {
                    label: 'Casos FIBE Asignados',
                    value: (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <HeartHandshake size={13} aria-hidden="true" />
                        <span>{fichaAsistente.casosFibeAsignados}</span>
                      </span>
                    ),
                  },
                  {
                    label: 'Estado en Nómina',
                    value: formatearEstado(fichaAsistente.estadoOperativo),
                  },
                ]}
              />
              <div>
                <Button
                  href={`/gestion/asistente-social/personal?busqueda=${encodeURIComponent(fichaAsistente.nombreCompleto)}`}
                  variant="outline"
                  size="sm"
                  icon={<ExternalLink size={14} />}
                >
                  Abrir nómina de Asistentes Sociales
                </Button>
              </div>
            </>
          ) : null}
        </DetailSectionCard>
      )}
    </DetailDrawer>
  );
};
