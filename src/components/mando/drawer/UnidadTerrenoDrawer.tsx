'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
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
import Heading from '@/components/ui/Heading';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import type { RecursoTerrenoMapaFeature } from '@/types/mapa';
import type { AsistenteSocialItem } from '@/types/asistenteSocialPersonal';
import { obtenerAsistentesSociales } from '@/services/asistentesSocialesService';
import { obtenerEtiquetaTipoUnidadTerreno } from '../mapaIconHelpers';
import { formatearTiempoRelativo } from '@/lib/utils/timeUtils';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import styles from '@/styles/mando.module.css';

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

  useEffect(() => {
    if (!unidad) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCerrar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [unidad, onCerrar]);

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
    <div
      className={styles.drawerOverlay}
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de ${tipoLabel}: ${props.nombre}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <aside className={styles.drawerContent}>
        <div className={styles.drawerHeader}>
          <div className={styles.drawerHeaderInfo}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <Icon size={18} color="#FFFFFF" />
              <span className={styles.drawerCodigo}>{tipoLabel}</span>
            </div>
            <Heading as="h2" variant="h3" color="white">
              {props.nombre}
            </Heading>
            <div className={styles.drawerBadgesRow}>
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
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCerrar}
            aria-label="Cerrar detalle de unidad"
            className={styles.drawerCloseBtn}
            icon={<X size={18} />}
          />
        </div>

        <div className={styles.drawerBody}>
          <section className={styles.drawerSection}>
            <Heading as="h3" variant="h4" color="teal" className={styles.drawerSectionTitle}>
              Información Operativa y Territorial
            </Heading>
            <div className={styles.drawerDataGrid}>
              <div>
                <div className={styles.drawerDataLabel}>Delegación Territorial</div>
                <div className={styles.drawerDataValue}>
                  {props.delegacionNombre ?? 'Sin delegación asignada'}
                </div>
              </div>
              <div>
                <div className={styles.drawerDataLabel}>Última Ubicación</div>
                <div className={styles.drawerDataValue} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={13} />
                  <span>{ultimaActTexto}</span>
                </div>
              </div>
              <div>
                <div className={styles.drawerDataLabel}>Coordenadas (WGS84)</div>
                <div className={styles.drawerDataValue} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={13} />
                  <span>
                    {typeof lat === 'number' ? lat.toFixed(5) : '—'},{' '}
                    {typeof lng === 'number' ? lng.toFixed(5) : '—'}
                  </span>
                </div>
              </div>
              <div>
                <div className={styles.drawerDataLabel}>Misión Activa</div>
                <div className={styles.drawerDataValue}>
                  {props.misionActivaId ? 'En misión asignada' : 'Sin misión activa'}
                </div>
              </div>
            </div>
          </section>

          <section className={styles.drawerSection}>
            <Heading as="h3" variant="h4" color="teal" className={styles.drawerSectionTitle}>
              Acciones Rápidas
            </Heading>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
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
            </div>
          </section>

          {props.tipoUnidad === 'ASISTENTE_SOCIAL' && fichaAbierta && (
            <section className={styles.drawerSection} aria-label="Ficha del asistente social">
              <Heading as="h3" variant="h4" color="teal" className={styles.drawerSectionTitle}>
                Ficha del Asistente Social
              </Heading>

              {cargandoFicha ? (
                <div className={styles.drawerDataValue}>Cargando ficha del asistente...</div>
              ) : errorFicha ? (
                <div>
                  <div className={styles.drawerDataValue} style={{ color: 'var(--color-danger, #D32F2F)', marginBottom: '10px' }}>
                    {errorFicha}
                  </div>
                  <Button
                    href={`/gestion/asistente-social/personal?busqueda=${encodeURIComponent(props.nombre)}`}
                    variant="outline"
                    size="sm"
                    icon={<ExternalLink size={14} />}
                  >
                    Abrir nómina de Asistentes Sociales
                  </Button>
                </div>
              ) : fichaAsistente ? (
                <>
                  <div className={styles.drawerDataGrid}>
                    <div>
                      <div className={styles.drawerDataLabel}>Nombre Completo</div>
                      <div className={styles.drawerDataValue}>{fichaAsistente.nombreCompleto}</div>
                    </div>
                    <div>
                      <div className={styles.drawerDataLabel}>RUT</div>
                      <div className={styles.drawerDataValue}>{fichaAsistente.rut}</div>
                    </div>
                    <div>
                      <div className={styles.drawerDataLabel}>Correo Institucional</div>
                      <div className={styles.drawerDataValue} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Mail size={13} />
                        <span>{fichaAsistente.email}</span>
                      </div>
                    </div>
                    <div>
                      <div className={styles.drawerDataLabel}>Teléfono</div>
                      <div className={styles.drawerDataValue} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Phone size={13} />
                        <span>{fichaAsistente.telefono ?? 'No registrado'}</span>
                      </div>
                    </div>
                    <div>
                      <div className={styles.drawerDataLabel}>Casos FIBE Asignados</div>
                      <div className={styles.drawerDataValue} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <HeartHandshake size={13} />
                        <span>{fichaAsistente.casosFibeAsignados}</span>
                      </div>
                    </div>
                    <div>
                      <div className={styles.drawerDataLabel}>Estado en Nómina</div>
                      <div className={styles.drawerDataValue}>{formatearEstado(fichaAsistente.estadoOperativo)}</div>
                    </div>
                  </div>
                  <div style={{ marginTop: '12px' }}>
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
            </section>
          )}
        </div>
      </aside>
    </div>
  );
};
