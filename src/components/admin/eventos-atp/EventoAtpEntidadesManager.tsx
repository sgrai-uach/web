'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  HandHeart,
  Link2,
  ShieldAlert,
  Truck,
  Unlink,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import EmptyState from '@/components/common/EmptyState';
import { PageTabs, type PageTabItem } from '@/components/common/PageTabs';
import { DetailSectionCard } from '@/components/common/drawer';
import {
  FilterSearchInput,
  SegmentedButtonGroup,
  type SegmentedOption,
} from '@/components/common/filters';
import tableStyles from '@/components/common/StandardTable.module.css';
import { formatearEstado, formatearTipologia } from '@/lib/utils/estadoUtils';
import type {
  EventoAtpDetalleCompleto,
  TipoEntidadVinculable,
  VincularEntidadesInputParcial,
} from '@/types/eventoAtp';
import styles from './EventoAtpDetalle.module.css';

export interface CandidatoEntidadAtp {
  id: string;
  codigo: string;
  nombre: string | null;
  estado?: string | null;
  eventoAtpId: string | null;
}

interface GrupoConfig {
  tipo: TipoEntidadVinculable;
  titulo: string;
  clave: keyof VincularEntidadesInputParcial;
  campoVinculos: keyof EventoAtpDetalleCompleto['vinculos'];
  icon: React.ReactNode;
}

const GRUPOS_CONFIG: ReadonlyArray<GrupoConfig> = [
  {
    tipo: 'INCIDENTE',
    titulo: 'Incidentes',
    clave: 'incidenteIds',
    campoVinculos: 'incidentes',
    icon: <AlertTriangle size={14} />,
  },
  {
    tipo: 'EVENTO_PREVENCION',
    titulo: 'Eventos de prevención',
    clave: 'eventoPrevencionIds',
    campoVinculos: 'eventosPrevencion',
    icon: <ShieldAlert size={14} />,
  },
  {
    tipo: 'RECUPERACION',
    titulo: 'Operativos de recuperación',
    clave: 'recuperacionIds',
    campoVinculos: 'recuperaciones',
    icon: <Truck size={14} />,
  },
  {
    tipo: 'EVENTO_ASISTENCIA_SOCIAL',
    titulo: 'Casos de asistencia social',
    clave: 'eventoAsistenciaSocialIds',
    campoVinculos: 'eventosAsistenciaSocial',
    icon: <HandHeart size={14} />,
  },
];

type FiltroOrigen = 'TODAS' | 'SIN_ATP' | 'OTRO_ATP';

export interface EventoAtpEntidadesManagerProps {
  eventoAtpId: string;
  esAtpActivo: boolean;
  puedeVincular: boolean;
  procesando: boolean;
  vinculos: EventoAtpDetalleCompleto['vinculos'];
  candidatos: Record<string, CandidatoEntidadAtp[]>;
  categoriaActiva: TipoEntidadVinculable;
  onCategoriaChange: (tipo: TipoEntidadVinculable) => void;
  onVincularLote: (input: VincularEntidadesInputParcial) => Promise<boolean>;
  onDesvincularLote: (input: VincularEntidadesInputParcial) => Promise<boolean>;
}

function formatearNombreEntidad(
  tipo: TipoEntidadVinculable,
  nombre: string | null | undefined
): string {
  if (!nombre) return 'Sin descripción';
  if (tipo === 'INCIDENTE') {
    return formatearTipologia(nombre, nombre);
  }
  return nombre;
}

function crearMapaVacio(): Record<TipoEntidadVinculable, Set<string>> {
  return {
    INCIDENTE: new Set<string>(),
    EVENTO_PREVENCION: new Set<string>(),
    RECUPERACION: new Set<string>(),
    EVENTO_ASISTENCIA_SOCIAL: new Set<string>(),
  };
}

/**
 * Gestor de entidades vinculadas y disponibles de un Evento ATP.
 * Separa estrictamente las entidades ya vinculadas de las disponibles mediante
 * dos paneles independientes con búsqueda, filtros y acciones individuales/lote.
 */
export default function EventoAtpEntidadesManager({
  eventoAtpId,
  esAtpActivo,
  puedeVincular,
  procesando,
  vinculos,
  candidatos,
  categoriaActiva,
  onCategoriaChange,
  onVincularLote,
  onDesvincularLote,
}: EventoAtpEntidadesManagerProps) {
  const [seleccionVincular, setSeleccionVincular] =
    useState<Record<TipoEntidadVinculable, Set<string>>>(crearMapaVacio);
  const [seleccionDesvincular, setSeleccionDesvincular] =
    useState<Record<TipoEntidadVinculable, Set<string>>>(crearMapaVacio);
  const [busquedaVinculadas, setBusquedaVinculadas] = useState('');
  const [busquedaDisponibles, setBusquedaDisponibles] = useState('');
  const [filtroOrigen, setFiltroOrigen] = useState<FiltroOrigen>('TODAS');

  const grupoActual =
    GRUPOS_CONFIG.find((g) => g.tipo === categoriaActiva) ?? GRUPOS_CONFIG[0];

  const vinculadasActuales = useMemo(
    () => vinculos[grupoActual.campoVinculos] ?? [],
    [vinculos, grupoActual.campoVinculos]
  );

  const disponiblesActuales = useMemo(() => {
    if (!puedeVincular) return [];
    const vinculadasIds = new Set(vinculadasActuales.map((v) => v.id));
    return (candidatos[grupoActual.tipo] ?? []).filter(
      (item) => !vinculadasIds.has(item.id)
    );
  }, [puedeVincular, vinculadasActuales, candidatos, grupoActual.tipo]);

  const vinculadasFiltradas = useMemo(() => {
    const q = busquedaVinculadas.trim().toLowerCase();
    if (!q) return vinculadasActuales;
    return vinculadasActuales.filter((item) => {
      const desc = formatearNombreEntidad(grupoActual.tipo, item.nombre).toLowerCase();
      return item.codigo.toLowerCase().includes(q) || desc.includes(q);
    });
  }, [vinculadasActuales, busquedaVinculadas, grupoActual.tipo]);

  const contadoresOrigen = useMemo(() => {
    let sinAtp = 0;
    let otroAtp = 0;
    for (const item of disponiblesActuales) {
      if (item.eventoAtpId && item.eventoAtpId !== eventoAtpId) otroAtp++;
      else sinAtp++;
    }
    return { total: disponiblesActuales.length, sinAtp, otroAtp };
  }, [disponiblesActuales, eventoAtpId]);

  const disponiblesFiltradas = useMemo(() => {
    const q = busquedaDisponibles.trim().toLowerCase();
    return disponiblesActuales.filter((item) => {
      const esOtroAtp = Boolean(item.eventoAtpId && item.eventoAtpId !== eventoAtpId);
      if (filtroOrigen === 'SIN_ATP' && esOtroAtp) return false;
      if (filtroOrigen === 'OTRO_ATP' && !esOtroAtp) return false;
      if (!q) return true;
      const desc = formatearNombreEntidad(grupoActual.tipo, item.nombre).toLowerCase();
      return item.codigo.toLowerCase().includes(q) || desc.includes(q);
    });
  }, [
    disponiblesActuales,
    busquedaDisponibles,
    filtroOrigen,
    eventoAtpId,
    grupoActual.tipo,
  ]);

  const totalSeleccionVincular = useMemo(
    () =>
      GRUPOS_CONFIG.reduce(
        (acc, g) => acc + (seleccionVincular[g.tipo]?.size ?? 0),
        0
      ),
    [seleccionVincular]
  );

  const totalSeleccionDesvincular = useMemo(
    () =>
      GRUPOS_CONFIG.reduce(
        (acc, g) => acc + (seleccionDesvincular[g.tipo]?.size ?? 0),
        0
      ),
    [seleccionDesvincular]
  );

  const toggleSeleccionVincular = (tipo: TipoEntidadVinculable, id: string) => {
    setSeleccionVincular((prev) => {
      const siguiente = new Set(prev[tipo] ?? []);
      if (siguiente.has(id)) siguiente.delete(id);
      else siguiente.add(id);
      return { ...prev, [tipo]: siguiente };
    });
  };

  const toggleSeleccionDesvincular = (tipo: TipoEntidadVinculable, id: string) => {
    setSeleccionDesvincular((prev) => {
      const siguiente = new Set(prev[tipo] ?? []);
      if (siguiente.has(id)) siguiente.delete(id);
      else siguiente.add(id);
      return { ...prev, [tipo]: siguiente };
    });
  };

  const setVinculadasVisibles = seleccionDesvincular[grupoActual.tipo] ?? new Set<string>();
  const todasVinculadasVisiblesSeleccionadas =
    vinculadasFiltradas.length > 0 &&
    vinculadasFiltradas.every((item) => setVinculadasVisibles.has(item.id));

  const setDisponiblesVisibles = seleccionVincular[grupoActual.tipo] ?? new Set<string>();
  const todasDisponiblesVisiblesSeleccionadas =
    disponiblesFiltradas.length > 0 &&
    disponiblesFiltradas.every((item) => setDisponiblesVisibles.has(item.id));

  const toggleTodasVinculadasVisibles = () => {
    setSeleccionDesvincular((prev) => {
      const siguiente = new Set(prev[grupoActual.tipo] ?? []);
      if (todasVinculadasVisiblesSeleccionadas) {
        for (const item of vinculadasFiltradas) siguiente.delete(item.id);
      } else {
        for (const item of vinculadasFiltradas) siguiente.add(item.id);
      }
      return { ...prev, [grupoActual.tipo]: siguiente };
    });
  };

  const toggleTodasDisponiblesVisibles = () => {
    setSeleccionVincular((prev) => {
      const siguiente = new Set(prev[grupoActual.tipo] ?? []);
      if (todasDisponiblesVisiblesSeleccionadas) {
        for (const item of disponiblesFiltradas) siguiente.delete(item.id);
      } else {
        for (const item of disponiblesFiltradas) siguiente.add(item.id);
      }
      return { ...prev, [grupoActual.tipo]: siguiente };
    });
  };

  const handleEjecutarVincularLote = async () => {
    if (totalSeleccionVincular === 0 || !esAtpActivo || procesando) return;
    const input: VincularEntidadesInputParcial = {};
    for (const g of GRUPOS_CONFIG) {
      const ids = Array.from(seleccionVincular[g.tipo] ?? []);
      if (ids.length > 0) input[g.clave] = ids;
    }
    const ok = await onVincularLote(input);
    if (ok) {
      setSeleccionVincular(crearMapaVacio());
    }
  };

  const handleEjecutarDesvincularLote = async () => {
    if (totalSeleccionDesvincular === 0 || procesando) return;
    const input: VincularEntidadesInputParcial = {};
    for (const g of GRUPOS_CONFIG) {
      const ids = Array.from(seleccionDesvincular[g.tipo] ?? []);
      if (ids.length > 0) input[g.clave] = ids;
    }
    const ok = await onDesvincularLote(input);
    if (ok) {
      setSeleccionDesvincular(crearMapaVacio());
    }
  };

  const handleVincularUno = async (id: string) => {
    if (!esAtpActivo || procesando) return;
    const ok = await onVincularLote({ [grupoActual.clave]: [id] });
    if (ok) {
      setSeleccionVincular((prev) => {
        const next = new Set(prev[grupoActual.tipo] ?? []);
        next.delete(id);
        return { ...prev, [grupoActual.tipo]: next };
      });
    }
  };

  const handleDesvincularUno = async (id: string) => {
    if (procesando) return;
    const ok = await onDesvincularLote({ [grupoActual.clave]: [id] });
    if (ok) {
      setSeleccionDesvincular((prev) => {
        const next = new Set(prev[grupoActual.tipo] ?? []);
        next.delete(id);
        return { ...prev, [grupoActual.tipo]: next };
      });
    }
  };

  const tabs: PageTabItem<TipoEntidadVinculable>[] = GRUPOS_CONFIG.map((g) => ({
    id: g.tipo,
    label: g.titulo,
    icon: g.icon,
    badge: (vinculos[g.campoVinculos] ?? []).length,
  }));

  const opcionesOrigen: SegmentedOption<FiltroOrigen>[] = [
    { valor: 'TODAS', etiqueta: 'Todas', contador: contadoresOrigen.total },
    { valor: 'SIN_ATP', etiqueta: 'Sin evento ATP', contador: contadoresOrigen.sinAtp },
    { valor: 'OTRO_ATP', etiqueta: 'En otro evento ATP', contador: contadoresOrigen.otroAtp },
  ];

  return (
    <div className={styles.managerContainer} data-testid="evento-atp-entidades-manager">
      <PageTabs
        tabs={tabs}
        activeTab={categoriaActiva}
        onChange={(nueva) => {
          onCategoriaChange(nueva);
          setBusquedaVinculadas('');
          setBusquedaDisponibles('');
          setFiltroOrigen('TODAS');
        }}
        ariaLabel="Categorías de entidades vinculables al Evento ATP"
        testId="atp-entidades-tabs"
      />

      <div className={puedeVincular ? styles.splitPanels : styles.singlePanel}>
        {/* Panel 1: Entidades ya vinculadas */}
        <DetailSectionCard
          title="Vinculadas a este Evento ATP"
          accent="teal"
          badge={vinculadasActuales.length}
          testId="panel-entidades-vinculadas"
          footer={
            puedeVincular ? (
              <div
                className={styles.panelFooterRow}
                data-testid="atp-desvincular-lote-footer"
              >
                <div className={styles.batchButtons}>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    icon={<Unlink size={14} />}
                    onClick={() => void handleEjecutarDesvincularLote()}
                    disabled={totalSeleccionDesvincular === 0 || procesando}
                  >
                    Desvincular seleccionados ({totalSeleccionDesvincular})
                  </Button>
                  {totalSeleccionDesvincular > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={procesando}
                      onClick={() => setSeleccionDesvincular(crearMapaVacio())}
                    >
                      Limpiar selección
                    </Button>
                  )}
                </div>
                <span className={styles.batchHint}>
                  Selección acumulable entre pestañas.
                </span>
              </div>
            ) : undefined
          }
        >
          <div className={styles.panelToolbar}>
            {vinculadasActuales.length > 0 && (
              <FilterSearchInput
                id={`buscar-vinculadas-${grupoActual.tipo.toLowerCase()}`}
                label="Filtrar vinculadas"
                value={busquedaVinculadas}
                onChange={setBusquedaVinculadas}
                placeholder="Buscar por código o descripción..."
                debounceMs={100}
              />
            )}

            {vinculadasActuales.length === 0 ? (
              <EmptyState
                icon={grupoActual.icon}
                title="Sin entidades vinculadas"
                description={`No hay ${grupoActual.titulo.toLowerCase()} vinculados a este Evento ATP.`}
              />
            ) : vinculadasFiltradas.length === 0 ? (
              <EmptyState
                icon={grupoActual.icon}
                title="Sin coincidencias"
                description="Ninguna entidad vinculada coincide con el término de búsqueda."
              />
            ) : (
              <div className={`${tableStyles.tableWrapper} ${styles.tableScrollBody}`}>
                <table className={`${tableStyles.table} ${tableStyles.tableCompact}`}>
                  <thead>
                    <tr>
                      {puedeVincular && (
                        <th className={styles.checkboxCol}>
                          <input
                            type="checkbox"
                            className={styles.checkboxInput}
                            checked={todasVinculadasVisiblesSeleccionadas}
                            onChange={toggleTodasVinculadasVisibles}
                            disabled={procesando}
                            aria-label="Seleccionar todas las entidades vinculadas visibles"
                          />
                        </th>
                      )}
                      <th>Código</th>
                      <th>Descripción</th>
                      <th>Estado</th>
                      {puedeVincular && <th className={tableStyles.thRight}>Acción</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {vinculadasFiltradas.map((item) => {
                      const marcado = setVinculadasVisibles.has(item.id);
                      return (
                        <tr key={`v-${item.id}`}>
                          {puedeVincular && (
                            <td className={styles.checkboxCol}>
                              <input
                                type="checkbox"
                                className={styles.checkboxInput}
                                checked={marcado}
                                onChange={() =>
                                  toggleSeleccionDesvincular(grupoActual.tipo, item.id)
                                }
                                disabled={procesando}
                                aria-label={`Seleccionar ${item.codigo} para desvincular`}
                              />
                            </td>
                          )}
                          <td>
                            <span className={tableStyles.cellCode}>{item.codigo}</span>
                          </td>
                          <td>
                            <span className={styles.entityNameCell}>
                              {formatearNombreEntidad(grupoActual.tipo, item.nombre)}
                            </span>
                          </td>
                          <td>
                            {item.estado ? (
                              <Chip variant="neutral" size="sm">
                                {formatearEstado(item.estado)}
                              </Chip>
                            ) : (
                              <span className={tableStyles.cellEmpty}>—</span>
                            )}
                          </td>
                          {puedeVincular && (
                            <td className={tableStyles.actionsCell}>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                icon={<Unlink size={13} />}
                                disabled={procesando}
                                onClick={() => void handleDesvincularUno(item.id)}
                                aria-label={`Desvincular ${item.codigo}`}
                              >
                                Desvincular
                              </Button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </DetailSectionCard>

        {/* Panel 2: Entidades disponibles para vincular */}
        {puedeVincular && (
          <DetailSectionCard
            title="Disponibles para vincular"
            badge={disponiblesActuales.length}
            testId="panel-entidades-disponibles"
            footer={
              <div
                className={styles.panelFooterRow}
                data-testid="atp-vincular-lote-footer"
              >
                <div className={styles.batchButtons}>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    icon={<Link2 size={14} />}
                    onClick={() => void handleEjecutarVincularLote()}
                    disabled={
                      totalSeleccionVincular === 0 || procesando || !esAtpActivo
                    }
                  >
                    Vincular seleccionados ({totalSeleccionVincular})
                  </Button>
                  {totalSeleccionVincular > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={procesando}
                      onClick={() => setSeleccionVincular(crearMapaVacio())}
                    >
                      Limpiar selección
                    </Button>
                  )}
                </div>
                <span className={styles.batchHint}>
                  Selección acumulable entre pestañas.
                </span>
              </div>
            }
          >
            <div className={styles.panelToolbar}>
              <FilterSearchInput
                id={`buscar-disponibles-${grupoActual.tipo.toLowerCase()}`}
                label="Filtrar disponibles"
                value={busquedaDisponibles}
                onChange={setBusquedaDisponibles}
                placeholder="Buscar por código o descripción..."
                debounceMs={100}
              />

              <SegmentedButtonGroup
                id={`filtro-origen-${grupoActual.tipo.toLowerCase()}`}
                ariaLabel="Filtrar por estado de vinculación actual"
                options={opcionesOrigen}
                value={filtroOrigen}
                onChange={setFiltroOrigen}
              />

              {disponiblesActuales.length === 0 ? (
                <EmptyState
                  icon={grupoActual.icon}
                  title="Sin entidades disponibles"
                  description={`Todos los ${grupoActual.titulo.toLowerCase()} visibles ya están vinculados o no existen registros.`}
                />
              ) : disponiblesFiltradas.length === 0 ? (
                <EmptyState
                  icon={grupoActual.icon}
                  title="Sin coincidencias"
                  description="No hay entidades disponibles que coincidan con los filtros aplicados."
                />
              ) : (
                <div className={`${tableStyles.tableWrapper} ${styles.tableScrollBody}`}>
                  <table className={`${tableStyles.table} ${tableStyles.tableCompact}`}>
                    <thead>
                      <tr>
                        <th className={styles.checkboxCol}>
                          <input
                            type="checkbox"
                            className={styles.checkboxInput}
                            checked={todasDisponiblesVisiblesSeleccionadas}
                            onChange={toggleTodasDisponiblesVisibles}
                            disabled={procesando || !esAtpActivo}
                            aria-label="Seleccionar todas las entidades disponibles visibles"
                          />
                        </th>
                        <th>Código</th>
                        <th>Descripción</th>
                        <th>Vínculo actual</th>
                        <th className={tableStyles.thRight}>Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {disponiblesFiltradas.map((item) => {
                        const marcado = setDisponiblesVisibles.has(item.id);
                        const enOtroAtp = Boolean(
                          item.eventoAtpId && item.eventoAtpId !== eventoAtpId
                        );
                        return (
                          <tr key={`d-${item.id}`}>
                            <td className={styles.checkboxCol}>
                              <input
                                type="checkbox"
                                className={styles.checkboxInput}
                                checked={marcado}
                                onChange={() =>
                                  toggleSeleccionVincular(grupoActual.tipo, item.id)
                                }
                                disabled={procesando || !esAtpActivo}
                                aria-label={`Seleccionar ${item.codigo} para vincular`}
                              />
                            </td>
                            <td>
                              <span className={tableStyles.cellCode}>{item.codigo}</span>
                            </td>
                            <td>
                              <span className={styles.entityNameCell}>
                                {formatearNombreEntidad(grupoActual.tipo, item.nombre)}
                              </span>
                            </td>
                            <td>
                              {enOtroAtp ? (
                                <Chip variant="warning" size="sm">
                                  Otro evento ATP
                                </Chip>
                              ) : (
                                <Chip variant="neutral" size="sm">
                                  Sin vincular
                                </Chip>
                              )}
                            </td>
                            <td className={tableStyles.actionsCell}>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                icon={<Link2 size={13} />}
                                disabled={procesando || !esAtpActivo}
                                onClick={() => void handleVincularUno(item.id)}
                                aria-label={`Vincular ${item.codigo}`}
                              >
                                {enOtroAtp ? 'Reasignar' : 'Vincular'}
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </DetailSectionCard>
        )}
      </div>
    </div>
  );
}
