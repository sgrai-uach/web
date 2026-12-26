'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ClipboardList,
  Clock,
  Download,
  Eye,
  FilterX,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  ActiveFilterChips,
  FilterBar,
  FilterSearchInput,
  FilterSelect,
  type ActiveChipItem,
} from '@/components/common/filters';
import EmptyState from '@/components/common/EmptyState';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import Pagination from '@/components/common/Pagination';
import SortableTableHeader, {
  type SortDirection,
} from '@/components/common/SortableTableHeader';
import tableStyles from '@/components/common/StandardTable.module.css';
import TableRowActions from '@/components/common/TableRowActions';
import Button from '@/components/ui/Button';
import Chip, { type ChipVariant } from '@/components/ui/Chip';
import Heading from '@/components/ui/Heading';
import InlineNotice from '@/components/ui/InlineNotice';
import { useToast } from '@/components/ui/Toast';
import { getErrorMessage } from '@/lib/utils/errorUtils';
import { toggleSortDirection } from '@/lib/utils/tableSortUtils';
import {
  exportarAuditoriaCsv,
  listarAuditoriaSistema,
  obtenerOpcionesFiltrosAuditoria,
} from '@/services/sistemaService';
import type {
  AuditoriaEventoItem,
  AuditoriaFiltrosQuery,
  AuditoriaOpcionesFiltros,
  AuditoriaPaginationMeta,
  AuditoriaResumen,
} from '@/types/sistema';
import styles from './ConfiguracionSistema.module.css';

type CampoOrdenAuditoria = 'creadoEn' | 'severidad' | 'modulo' | 'evento';

const ETIQUETAS_MODULO: Record<string, string> = {
  AUTENTICACION: 'Autenticación',
  ROLES_PERMISOS: 'Roles y Permisos',
  CONFIGURACION: 'Configuración',
  PERSONAL: 'Personal',
  RECURSOS: 'Recursos',
  UNIDADES: 'Unidades',
  OPERACIONES: 'Operaciones',
  REPORTES: 'Reportes',
  SEGURIDAD: 'Seguridad',
};

const ETIQUETAS_ACCION: Record<string, string> = {
  LOGIN: 'Inicio de sesión',
  LOGOUT: 'Cierre de sesión',
  CREAR: 'Creación',
  ACTUALIZAR: 'Actualización',
  ELIMINAR: 'Eliminación',
  DESACTIVAR: 'Desactivación',
  CAMBIAR_PERMISOS: 'Cambio de permisos',
  BLOQUEO: 'Bloqueo',
  DENEGADO: 'Acceso denegado',
  RESTABLECER_PASSWORD: 'Restablecer clave',
  EXPORTAR: 'Exportación',
  ALERTA: 'Alerta',
  EVENTO: 'Evento',
};

function obtenerVarianteSeveridad(severidad: string): {
  variant: ChipVariant;
  etiqueta: string;
} {
  switch (severidad.toUpperCase()) {
    case 'CRITICAL':
      return { variant: 'danger', etiqueta: 'Crítica' };
    case 'HIGH':
      return { variant: 'danger', etiqueta: 'Alta' };
    case 'WARN':
      return { variant: 'warning', etiqueta: 'Advertencia' };
    default:
      return { variant: 'info', etiqueta: 'Informativo' };
  }
}

const ETIQUETAS_EVENTO_AUDITORIA: Record<string, string> = {
  LOGIN_EXITOSO: 'Inicio de sesión exitoso',
  LOGIN_FALLIDO: 'Inicio de sesión fallido',
  LOGOUT: 'Cierre de sesión',
  PERMISOS_ROL_ACTUALIZADOS: 'Permisos de rol actualizados',
  ROL_CREADO: 'Rol creado',
  ROL_ACTUALIZADO: 'Rol actualizado',
  ROL_ELIMINADO: 'Rol eliminado',
  EMPLEADO_CREADO: 'Funcionario registrado',
  EMPLEADO_ACTUALIZADO: 'Funcionario actualizado',
  EMPLEADO_DESACTIVADO: 'Funcionario dado de baja',
};

function formatearEventoAuditoria(evento?: string | null): string {
  if (!evento) return 'Evento del sistema';
  const limpio = evento.trim().toUpperCase();
  return ETIQUETAS_EVENTO_AUDITORIA[limpio] || formatearEstado(evento, evento);
}

function formatearEntidadAuditoria(entidadTipo?: string | null): string {
  if (!entidadTipo) return '';
  return formatearEstado(entidadTipo, entidadTipo);
}

function formatearFechaChile(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  return new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(fecha);
}

export default function AuditoriaSistemaPanel() {
  const { showError, showSuccess } = useToast();

  const [eventos, setEventos] = useState<AuditoriaEventoItem[]>([]);
  const [meta, setMeta] = useState<AuditoriaPaginationMeta>({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  });
  const [resumen, setResumen] = useState<AuditoriaResumen>({
    totalEventos: 0,
    eventosCriticosOAltos: 0,
    eventosAdvertencia: 0,
    eventosUltimas24h: 0,
  });
  const [opcionesFiltros, setOpcionesFiltros] = useState<AuditoriaOpcionesFiltros | null>(null);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [busqueda, setBusqueda] = useState('');
  const [modulo, setModulo] = useState('');
  const [accion, setAccion] = useState('');
  const [severidad, setSeveridad] = useState('');
  const [usuarioId, setUsuarioId] = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [ordenarPor, setOrdenarPor] = useState<CampoOrdenAuditoria>('creadoEn');
  const [orden, setOrden] = useState<SortDirection>('desc');

  const [cargando, setCargando] = useState(true);
  const [exportando, setExportando] = useState(false);
  const [eventoDetalle, setEventoDetalle] = useState<AuditoriaEventoItem | null>(null);

  const errorRangoFechas =
    fechaDesde && fechaHasta && fechaDesde > fechaHasta
      ? 'La fecha inicial no puede ser posterior a la fecha final.'
      : null;

  const handleSort = (campo: CampoOrdenAuditoria) => {
    const next = toggleSortDirection(ordenarPor, orden, campo, ['creadoEn', 'severidad']);
    setOrdenarPor(next.field);
    setOrden(next.direction);
    setPage(1);
  };

  const construirQuery = useCallback((): AuditoriaFiltrosQuery => {
    return {
      page,
      limit,
      ordenarPor,
      orden,
      ...(modulo ? { modulo } : {}),
      ...(accion ? { accion } : {}),
      ...(severidad ? { severidad } : {}),
      ...(usuarioId ? { usuarioId } : {}),
      ...(fechaDesde ? { fechaDesde } : {}),
      ...(fechaHasta ? { fechaHasta } : {}),
      ...(busqueda.trim() ? { busqueda: busqueda.trim() } : {}),
    };
  }, [accion, busqueda, fechaDesde, fechaHasta, limit, modulo, orden, ordenarPor, page, severidad, usuarioId]);

  const cargarEventos = useCallback(async () => {
    if (errorRangoFechas) return;
    setCargando(true);
    try {
      const respuesta = await listarAuditoriaSistema(construirQuery());
      setEventos(respuesta.data);
      setMeta(respuesta.meta);
      setResumen(respuesta.resumen);
    } catch (err: unknown) {
      showError(getErrorMessage(err), 'Error al cargar auditoría');
    } finally {
      setCargando(false);
    }
  }, [construirQuery, errorRangoFechas, showError]);

  useEffect(() => {
    let activo = true;
    obtenerOpcionesFiltrosAuditoria()
      .then((opciones) => {
        if (activo) setOpcionesFiltros(opciones);
      })
      .catch(() => {
        // No bloquear la vista si falla la carga de catálogos auxiliares
      });
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (errorRangoFechas) return;
    let activo = true;

    listarAuditoriaSistema(construirQuery())
      .then((respuesta) => {
        if (!activo) return;
        setEventos(respuesta.data);
        setMeta(respuesta.meta);
        setResumen(respuesta.resumen);
      })
      .catch((err: unknown) => {
        if (!activo) return;
        showError(getErrorMessage(err), 'Error al cargar auditoría');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [construirQuery, errorRangoFechas, showError]);

  const limpiarFiltros = () => {
    setBusqueda('');
    setModulo('');
    setAccion('');
    setSeveridad('');
    setUsuarioId('');
    setFechaDesde('');
    setFechaHasta('');
    setPage(1);
  };

  const chipsActivos = useMemo<ActiveChipItem[]>(() => {
    const chips: ActiveChipItem[] = [];
    if (busqueda.trim()) {
      chips.push({
        id: 'busqueda',
        etiqueta: 'Búsqueda',
        valorVisible: `"${busqueda.trim()}"`,
        onRemove: () => {
          setBusqueda('');
          setPage(1);
        },
      });
    }
    if (modulo) {
      const label =
        opcionesFiltros?.modulos.find((m) => m.valor === modulo)?.etiqueta ||
        ETIQUETAS_MODULO[modulo] ||
        modulo;
      chips.push({
        id: 'modulo',
        etiqueta: 'Módulo',
        valorVisible: label,
        onRemove: () => {
          setModulo('');
          setPage(1);
        },
      });
    }
    if (accion) {
      const label =
        opcionesFiltros?.acciones.find((a) => a.valor === accion)?.etiqueta ||
        ETIQUETAS_ACCION[accion] ||
        accion;
      chips.push({
        id: 'accion',
        etiqueta: 'Acción',
        valorVisible: label,
        onRemove: () => {
          setAccion('');
          setPage(1);
        },
      });
    }
    if (severidad) {
      const label =
        opcionesFiltros?.severidades.find((s) => s.valor === severidad)?.etiqueta || severidad;
      chips.push({
        id: 'severidad',
        etiqueta: 'Severidad',
        valorVisible: label,
        onRemove: () => {
          setSeveridad('');
          setPage(1);
        },
      });
    }
    if (usuarioId) {
      const usr = opcionesFiltros?.usuarios.find((u) => u.id === usuarioId);
      chips.push({
        id: 'usuario',
        etiqueta: 'Responsable',
        valorVisible: usr ? usr.nombre : usuarioId,
        onRemove: () => {
          setUsuarioId('');
          setPage(1);
        },
      });
    }
    if (fechaDesde) {
      chips.push({
        id: 'fechaDesde',
        etiqueta: 'Desde',
        valorVisible: fechaDesde,
        onRemove: () => {
          setFechaDesde('');
          setPage(1);
        },
      });
    }
    if (fechaHasta) {
      chips.push({
        id: 'fechaHasta',
        etiqueta: 'Hasta',
        valorVisible: fechaHasta,
        onRemove: () => {
          setFechaHasta('');
          setPage(1);
        },
      });
    }
    return chips;
  }, [accion, busqueda, fechaDesde, fechaHasta, modulo, opcionesFiltros, severidad, usuarioId]);

  const handleExportarCsv = async () => {
    if (errorRangoFechas) {
      showError(errorRangoFechas, 'Rango de fechas inválido');
      return;
    }
    setExportando(true);
    try {
      const { blob, filename } = await exportarAuditoriaCsv({
        ...(modulo ? { modulo } : {}),
        ...(accion ? { accion } : {}),
        ...(severidad ? { severidad } : {}),
        ...(usuarioId ? { usuarioId } : {}),
        ...(fechaDesde ? { fechaDesde } : {}),
        ...(fechaHasta ? { fechaHasta } : {}),
        ...(busqueda.trim() ? { busqueda: busqueda.trim() } : {}),
      });
      const url = window.URL.createObjectURL(blob);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = filename;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      window.URL.revokeObjectURL(url);
      showSuccess(`Archivo '${filename}' descargado correctamente.`, 'Exportación completada');
      await cargarEventos();
    } catch (err: unknown) {
      showError(getErrorMessage(err), 'Error al exportar auditoría');
    } finally {
      setExportando(false);
    }
  };

  const permisosAgregados = Array.isArray(eventoDetalle?.detalle?.permisosAgregados)
    ? (eventoDetalle.detalle.permisosAgregados as string[])
    : [];
  const permisosRevocados = Array.isArray(eventoDetalle?.detalle?.permisosRevocados)
    ? (eventoDetalle.detalle.permisosRevocados as string[])
    : [];

  return (
    <div className={styles.panelContainer}>
      {/* Tarjetas KPI */}
      <div className={styles.kpiGrid}>
        <div className={`${styles.kpiCard} ${styles.kpiTeal}`}>
          <div className={styles.kpiLabel}>
            <Activity size={15} color="var(--color-primary-teal, #2D5E6E)" aria-hidden="true" />
            <span>Eventos Coincidentes</span>
          </div>
          <div className={styles.kpiValue}>{resumen.totalEventos}</div>
        </div>

        <div className={`${styles.kpiCard} ${styles.kpiMint}`}>
          <div className={styles.kpiLabel}>
            <Clock size={15} color="var(--color-accent-mint, #2E7D6B)" aria-hidden="true" />
            <span>Últimas 24 Horas</span>
          </div>
          <div className={styles.kpiValue}>{resumen.eventosUltimas24h}</div>
        </div>

        <div className={`${styles.kpiCard} ${styles.kpiWarning}`}>
          <div className={styles.kpiLabel}>
            <AlertTriangle size={15} color="#E65100" aria-hidden="true" />
            <span>Advertencias</span>
          </div>
          <div className={styles.kpiValue}>{resumen.eventosAdvertencia}</div>
        </div>

        <div className={`${styles.kpiCard} ${styles.kpiDanger}`}>
          <div className={styles.kpiLabel}>
            <ShieldAlert size={15} color="#D32F2F" aria-hidden="true" />
            <span>Alertas Altas / Críticas</span>
          </div>
          <div className={styles.kpiValue}>{resumen.eventosCriticosOAltos}</div>
        </div>
      </div>

      {/* Filtros estandarizados */}
      <FilterBar
        titulo="Filtros de Auditoría"
        totalFiltrosActivos={chipsActivos.length}
        pinnedContent={
          chipsActivos.length > 0 || errorRangoFechas ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {chipsActivos.length > 0 && (
                <ActiveFilterChips chips={chipsActivos} onClearAll={limpiarFiltros} />
              )}
              {errorRangoFechas && <InlineNotice variant="error">{errorRangoFechas}</InlineNotice>}
            </div>
          ) : undefined
        }
        headerActions={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {chipsActivos.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                icon={<FilterX size={14} aria-hidden="true" />}
                onClick={limpiarFiltros}
              >
                Limpiar Filtros
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={
                <RefreshCw
                  size={14}
                  className={cargando ? styles.spinIcon : undefined}
                  aria-hidden="true"
                />
              }
              onClick={() => void cargarEventos()}
              disabled={cargando}
            >
              Actualizar
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              icon={<Download size={14} aria-hidden="true" />}
              onClick={() => void handleExportarCsv()}
              disabled={exportando || Boolean(errorRangoFechas)}
            >
              {exportando ? 'Exportando...' : 'Exportar CSV'}
            </Button>
          </div>
        }
      >
        <div className={styles.filtersGrid}>
          <FilterSearchInput
            id="auditoria-busqueda"
            label="Búsqueda libre:"
            value={busqueda}
            onChange={(val) => {
              setBusqueda(val);
              setPage(1);
            }}
            placeholder="Resumen, entidad, IP o usuario..."
            debounceMs={300}
          />

          <FilterSelect
            id="auditoria-modulo"
            label="Módulo"
            value={modulo}
            options={[
              { valor: '', etiqueta: 'Todos los módulos' },
              ...(opcionesFiltros?.modulos ?? []).map((m) => ({
                valor: m.valor,
                etiqueta: m.etiqueta,
              })),
            ]}
            onChange={(val) => {
              setModulo(val);
              setPage(1);
            }}
          />

          <FilterSelect
            id="auditoria-accion"
            label="Acción"
            value={accion}
            options={[
              { valor: '', etiqueta: 'Todas las acciones' },
              ...(opcionesFiltros?.acciones ?? []).map((a) => ({
                valor: a.valor,
                etiqueta: a.etiqueta,
              })),
            ]}
            onChange={(val) => {
              setAccion(val);
              setPage(1);
            }}
          />

          <FilterSelect
            id="auditoria-severidad"
            label="Severidad"
            value={severidad}
            options={[
              { valor: '', etiqueta: 'Todas las severidades' },
              ...(opcionesFiltros?.severidades ?? []).map((s) => ({
                valor: s.valor,
                etiqueta: s.etiqueta,
              })),
            ]}
            onChange={(val) => {
              setSeveridad(val);
              setPage(1);
            }}
          />

          <FilterSelect
            id="auditoria-usuario"
            label="Responsable"
            value={usuarioId}
            options={[
              { valor: '', etiqueta: 'Todos los usuarios' },
              ...(opcionesFiltros?.usuarios ?? []).map((u) => ({
                valor: u.id,
                etiqueta: `${u.nombre} (${u.rolNombre || 'Sin rol'})`,
              })),
            ]}
            onChange={(val) => {
              setUsuarioId(val);
              setPage(1);
            }}
          />

          <div className={styles.dateFieldGroup}>
            <label htmlFor="auditoria-fecha-desde" className={styles.dateLabel}>
              Desde
            </label>
            <input
              id="auditoria-fecha-desde"
              type="date"
              className={styles.dateInput}
              value={fechaDesde}
              max={fechaHasta || undefined}
              onChange={(e) => {
                setFechaDesde(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className={styles.dateFieldGroup}>
            <label htmlFor="auditoria-fecha-hasta" className={styles.dateLabel}>
              Hasta
            </label>
            <input
              id="auditoria-fecha-hasta"
              type="date"
              className={styles.dateInput}
              value={fechaHasta}
              min={fechaDesde || undefined}
              onChange={(e) => {
                setFechaHasta(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
      </FilterBar>

      {/* Tabla estándar */}
      {cargando && eventos.length === 0 ? (
        <div className={styles.loadingBox} role="status" aria-live="polite">
          Cargando registro de auditoría...
        </div>
      ) : eventos.length === 0 ? (
        <EmptyState
          icon={<ClipboardList size={32} />}
          title="No se encontraron eventos de auditoría"
          description="No se encontraron eventos de auditoría con los criterios seleccionados."
          action={
            chipsActivos.length > 0 ? (
              <Button type="button" variant="outline" size="sm" onClick={limpiarFiltros}>
                Limpiar Filtros
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className={tableStyles.tableWrapper}>
          <table className={tableStyles.table} aria-label="Registro de auditoría del sistema">
            <thead>
              <tr>
                <SortableTableHeader
                  label="Fecha / Hora"
                  field="creadoEn"
                  activeField={ordenarPor}
                  direction={orden}
                  onSort={handleSort}
                />
                <SortableTableHeader
                  label="Severidad"
                  field="severidad"
                  activeField={ordenarPor}
                  direction={orden}
                  onSort={handleSort}
                />
                <SortableTableHeader
                  label="Módulo y Evento"
                  field="modulo"
                  activeField={ordenarPor}
                  direction={orden}
                  onSort={handleSort}
                />
                <th scope="col">Responsable</th>
                <th scope="col">Resumen / Entidad</th>
                <th scope="col">Origen</th>
                <th scope="col" className={tableStyles.thRight}>
                  Detalle
                </th>
              </tr>
            </thead>
            <tbody>
              {eventos.map((item) => {
                const sev = obtenerVarianteSeveridad(item.severidad);
                return (
                  <tr
                    key={item.id}
                    tabIndex={0}
                    className={tableStyles.rowInteractive}
                    aria-label={`Ver detalle de auditoría ${item.evento}`}
                    onClick={() => setEventoDetalle(item)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setEventoDetalle(item);
                      }
                    }}
                  >
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className={tableStyles.cellMetaMuted}>
                        {formatearFechaChile(item.creadoEn)}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <Chip variant={sev.variant} size="md" dot>
                        {sev.etiqueta}
                      </Chip>
                    </td>
                    <td>
                      <div className={tableStyles.cellStack}>
                        <Chip variant="teal" size="sm">
                          {ETIQUETAS_MODULO[item.modulo] || item.modulo}
                        </Chip>
                        <span className={tableStyles.cellPrimaryDark}>
                          {formatearEventoAuditoria(item.evento)}
                        </span>
                      </div>
                    </td>
                    <td>
                      {item.usuario ? (
                        <div className={tableStyles.cellStack}>
                          <span className={tableStyles.cellPrimaryDark}>
                            {item.usuario.nombre}
                          </span>
                          <span className={tableStyles.cellSecondary}>
                            {item.usuario.rolNombre || 'Sin rol'}
                          </span>
                        </div>
                      ) : (
                        <span className={tableStyles.cellEmpty}>Sistema / Anónimo</span>
                      )}
                    </td>
                    <td style={{ maxWidth: '320px' }}>
                      <div className={tableStyles.cellStack}>
                        <span className={tableStyles.cellPrimaryDark}>
                          {item.resumen || formatearEventoAuditoria(item.evento)}
                        </span>
                        {item.entidadNombre && (
                          <span className={tableStyles.cellSecondary}>
                            {item.entidadTipo ? `${formatearEntidadAuditoria(item.entidadTipo)}: ` : ''}
                            {item.entidadNombre}
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div className={tableStyles.cellStack}>
                        <span className={tableStyles.cellSecondary}>{item.ip || '—'}</span>
                        {item.metodo && (
                          <span className={tableStyles.cellSecondary}>
                            {item.metodo}
                            {item.codigoHttp ? ` · ${item.codigoHttp}` : ''}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className={tableStyles.actionsCell}>
                      <TableRowActions
                        mode="labeled"
                        actions={[
                          {
                            id: 'detalle',
                            label: 'Ver detalle',
                            ariaLabel: `Ver detalle de ${item.evento}`,
                            icon: <Eye size={14} />,
                            tone: 'neutral',
                            onClick: () => setEventoDetalle(item),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        paginaActual={meta.page}
        totalPaginas={meta.totalPages}
        totalItems={meta.total}
        limite={meta.limit}
        onCambiarPagina={(nuevaPagina) => setPage(nuevaPagina)}
        onCambiarLimite={(nuevoLimite) => {
          setLimit(nuevoLimite);
          setPage(1);
        }}
        nombreEntidad="eventos"
      />

      {/* Modal de detalle */}
      {eventoDetalle && (
        <div
          className={styles.modalOverlay}
          onClick={(e) => {
            if (e.target === e.currentTarget) setEventoDetalle(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Detalle de evento de auditoría"
        >
          <div className={styles.modalBoxWide}>
            <div className={styles.modalHeader}>
              <Heading as="h3" variant="h4" color="white" noMargin>
                Detalle de Auditoría · {formatearEventoAuditoria(eventoDetalle.evento)}
              </Heading>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setEventoDetalle(null)}
                aria-label="Cerrar detalle"
                style={{ color: '#FFFFFF' }}
              >
                <X size={18} aria-hidden="true" />
              </Button>
            </div>

            <div className={styles.modalBody}>
              <dl className={styles.detailGrid}>
                <div>
                  <dt className={styles.detailTerm}>Fecha / Hora</dt>
                  <dd className={styles.detailValue}>
                    {formatearFechaChile(eventoDetalle.creadoEn)}
                  </dd>
                </div>
                <div>
                  <dt className={styles.detailTerm}>Módulo / Acción</dt>
                  <dd className={styles.detailValue}>
                    {ETIQUETAS_MODULO[eventoDetalle.modulo] || eventoDetalle.modulo} ·{' '}
                    {ETIQUETAS_ACCION[eventoDetalle.accion] || eventoDetalle.accion}
                  </dd>
                </div>
                <div>
                  <dt className={styles.detailTerm}>Responsable</dt>
                  <dd className={styles.detailValue}>
                    {eventoDetalle.usuario
                      ? `${eventoDetalle.usuario.nombre} (${eventoDetalle.usuario.rolNombre || 'Sin rol'})`
                      : 'Sistema / Anónimo'}
                  </dd>
                </div>
                <div>
                  <dt className={styles.detailTerm}>Entidad Afectada</dt>
                  <dd className={styles.detailValue}>
                    {eventoDetalle.entidadNombre
                      ? `${eventoDetalle.entidadTipo ? `${eventoDetalle.entidadTipo}: ` : ''}${eventoDetalle.entidadNombre}`
                      : eventoDetalle.entidadId || '—'}
                  </dd>
                </div>
                <div>
                  <dt className={styles.detailTerm}>Dirección IP</dt>
                  <dd className={styles.detailValue}>{eventoDetalle.ip || '—'}</dd>
                </div>
                <div>
                  <dt className={styles.detailTerm}>Endpoint / HTTP</dt>
                  <dd className={styles.detailValue} style={{ wordBreak: 'break-all' }}>
                    {eventoDetalle.metodo || '—'} {eventoDetalle.ruta || ''}{' '}
                    {eventoDetalle.codigoHttp ? `(${eventoDetalle.codigoHttp})` : ''}
                  </dd>
                </div>
              </dl>

              {eventoDetalle.evento === 'PERMISOS_ROL_ACTUALIZADOS' &&
                (permisosAgregados.length > 0 || permisosRevocados.length > 0) && (
                  <div style={{ display: 'grid', gap: '12px' }}>
                    {permisosAgregados.length > 0 && (
                      <div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '6px', color: '#2E7D32' }}>
                          Permisos Agregados ({permisosAgregados.length})
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {permisosAgregados.map((perm) => (
                            <Chip key={perm} variant="success" size="sm">
                              +{perm}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    )}

                    {permisosRevocados.length > 0 && (
                      <div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '6px', color: '#D32F2F' }}>
                          Permisos Revocados ({permisosRevocados.length})
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {permisosRevocados.map((perm) => (
                            <Chip key={perm} variant="danger" size="sm">
                              -{perm}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

              {eventoDetalle.detalle && (
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '6px', color: '#3B3F45' }}>
                    Payload Técnico Sanitizado
                  </div>
                  <pre className={styles.payloadPre}>
                    {JSON.stringify(eventoDetalle.detalle, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className={styles.modalFooter}>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setEventoDetalle(null)}
              >
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
