'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Clock,
  Download,
  Eye,
  FilterX,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import Pagination from '@/components/common/Pagination';
import Button from '@/components/ui/Button';
import Chip, { type ChipVariant } from '@/components/ui/Chip';
import Heading from '@/components/ui/Heading';
import InlineNotice from '@/components/ui/InlineNotice';
import { useToast } from '@/components/ui/Toast';
import { getErrorMessage } from '@/lib/utils/errorUtils';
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

  const [cargando, setCargando] = useState(true);
  const [exportando, setExportando] = useState(false);
  const [eventoDetalle, setEventoDetalle] = useState<AuditoriaEventoItem | null>(null);

  const errorRangoFechas =
    fechaDesde && fechaHasta && fechaDesde > fechaHasta
      ? 'La fecha inicial no puede ser posterior a la fecha final.'
      : null;

  const cargarOpcionesFiltros = useCallback(async () => {
    try {
      const opciones = await obtenerOpcionesFiltrosAuditoria();
      setOpcionesFiltros(opciones);
    } catch {
      // No bloquear la vista si falla la carga de catálogos auxiliares
    }
  }, []);

  const cargarEventos = useCallback(async () => {
    if (errorRangoFechas) return;
    setCargando(true);
    try {
      const query: AuditoriaFiltrosQuery = {
        page,
        limit,
        ...(modulo ? { modulo } : {}),
        ...(accion ? { accion } : {}),
        ...(severidad ? { severidad } : {}),
        ...(usuarioId ? { usuarioId } : {}),
        ...(fechaDesde ? { fechaDesde } : {}),
        ...(fechaHasta ? { fechaHasta } : {}),
        ...(busqueda.trim() ? { busqueda: busqueda.trim() } : {}),
      };
      const respuesta = await listarAuditoriaSistema(query);
      setEventos(respuesta.data);
      setMeta(respuesta.meta);
      setResumen(respuesta.resumen);
    } catch (err: unknown) {
      showError(getErrorMessage(err), 'Error al cargar auditoría');
    } finally {
      setCargando(false);
    }
  }, [
    accion,
    busqueda,
    errorRangoFechas,
    fechaDesde,
    fechaHasta,
    limit,
    modulo,
    page,
    severidad,
    showError,
    usuarioId,
  ]);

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
    const query: AuditoriaFiltrosQuery = {
      page,
      limit,
      ...(modulo ? { modulo } : {}),
      ...(accion ? { accion } : {}),
      ...(severidad ? { severidad } : {}),
      ...(usuarioId ? { usuarioId } : {}),
      ...(fechaDesde ? { fechaDesde } : {}),
      ...(fechaHasta ? { fechaHasta } : {}),
      ...(busqueda.trim() ? { busqueda: busqueda.trim() } : {}),
    };

    listarAuditoriaSistema(query)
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
  }, [
    accion,
    busqueda,
    errorRangoFechas,
    fechaDesde,
    fechaHasta,
    limit,
    modulo,
    page,
    severidad,
    showError,
    usuarioId,
  ]);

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <Heading as="h2" variant="h3" color="teal" noMargin>
          Registro de Auditoría y Trazabilidad del Sistema
        </Heading>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void cargarEventos()}
            disabled={cargando}
          >
            <RefreshCw size={14} aria-hidden="true" />
            Actualizar
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => void handleExportarCsv()}
            disabled={exportando || Boolean(errorRangoFechas)}
          >
            <Download size={14} aria-hidden="true" />
            {exportando ? 'Exportando...' : 'Exportar CSV'}
          </Button>
        </div>
      </div>

      {/* Tarjetas KPI */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '0.9rem',
        }}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #DFE3E8',
            borderTop: '4px solid var(--color-primary-teal, #1B6F7D)',
            padding: '1rem 1.15rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#5F676E', fontSize: '0.8rem', fontWeight: 700 }}>
            <Activity size={15} color="#1B6F7D" aria-hidden="true" />
            <span>Eventos Coincidentes</span>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#24272B', marginTop: '0.35rem' }}>
            {resumen.totalEventos}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #DFE3E8',
            borderTop: '4px solid var(--color-accent-mint, #4FAE9B)',
            padding: '1rem 1.15rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#5F676E', fontSize: '0.8rem', fontWeight: 700 }}>
            <Clock size={15} color="#4FAE9B" aria-hidden="true" />
            <span>Últimas 24 Horas</span>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#24272B', marginTop: '0.35rem' }}>
            {resumen.eventosUltimas24h}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #DFE3E8',
            borderTop: '4px solid #E65100',
            padding: '1rem 1.15rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#5F676E', fontSize: '0.8rem', fontWeight: 700 }}>
            <AlertTriangle size={15} color="#E65100" aria-hidden="true" />
            <span>Advertencias</span>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#24272B', marginTop: '0.35rem' }}>
            {resumen.eventosAdvertencia}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #DFE3E8',
            borderTop: '4px solid #D32F2F',
            padding: '1rem 1.15rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#5F676E', fontSize: '0.8rem', fontWeight: 700 }}>
            <ShieldAlert size={15} color="#D32F2F" aria-hidden="true" />
            <span>Alertas Altas / Críticas</span>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#24272B', marginTop: '0.35rem' }}>
            {resumen.eventosCriticosOAltos}
          </div>
        </div>
      </div>

      {/* Panel de filtros */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #DFE3E8',
          padding: '1rem',
          display: 'grid',
          gap: '0.75rem',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '0.75rem',
            alignItems: 'end',
          }}
        >
          <div style={{ gridColumn: 'span 1' }}>
            <label
              htmlFor="auditoria-busqueda"
              style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.3rem', color: '#3B3F45' }}
            >
              Búsqueda libre
            </label>
            <div style={{ position: 'relative' }}>
              <Search
                size={15}
                color="#5F676E"
                style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="auditoria-busqueda"
                type="text"
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setPage(1);
                }}
                placeholder="Resumen, entidad, IP o usuario..."
                style={{
                  width: '100%',
                  padding: '0.48rem 0.65rem 0.48rem 2rem',
                  border: '1px solid #CCD2D9',
                  fontSize: '0.84rem',
                }}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auditoria-modulo"
              style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.3rem', color: '#3B3F45' }}
            >
              Módulo
            </label>
            <select
              id="auditoria-modulo"
              value={modulo}
              onChange={(e) => {
                setModulo(e.target.value);
                setPage(1);
              }}
              style={{ width: '100%', padding: '0.48rem 0.65rem', border: '1px solid #CCD2D9', fontSize: '0.84rem', backgroundColor: '#FFFFFF' }}
            >
              <option value="">Todos los módulos</option>
              {(opcionesFiltros?.modulos ?? []).map((m) => (
                <option key={m.valor} value={m.valor}>
                  {m.etiqueta}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="auditoria-accion"
              style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.3rem', color: '#3B3F45' }}
            >
              Acción
            </label>
            <select
              id="auditoria-accion"
              value={accion}
              onChange={(e) => {
                setAccion(e.target.value);
                setPage(1);
              }}
              style={{ width: '100%', padding: '0.48rem 0.65rem', border: '1px solid #CCD2D9', fontSize: '0.84rem', backgroundColor: '#FFFFFF' }}
            >
              <option value="">Todas las acciones</option>
              {(opcionesFiltros?.acciones ?? []).map((a) => (
                <option key={a.valor} value={a.valor}>
                  {a.etiqueta}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="auditoria-severidad"
              style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.3rem', color: '#3B3F45' }}
            >
              Severidad
            </label>
            <select
              id="auditoria-severidad"
              value={severidad}
              onChange={(e) => {
                setSeveridad(e.target.value);
                setPage(1);
              }}
              style={{ width: '100%', padding: '0.48rem 0.65rem', border: '1px solid #CCD2D9', fontSize: '0.84rem', backgroundColor: '#FFFFFF' }}
            >
              <option value="">Todas las severidades</option>
              {(opcionesFiltros?.severidades ?? []).map((s) => (
                <option key={s.valor} value={s.valor}>
                  {s.etiqueta}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="auditoria-usuario"
              style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.3rem', color: '#3B3F45' }}
            >
              Responsable
            </label>
            <select
              id="auditoria-usuario"
              value={usuarioId}
              onChange={(e) => {
                setUsuarioId(e.target.value);
                setPage(1);
              }}
              style={{ width: '100%', padding: '0.48rem 0.65rem', border: '1px solid #CCD2D9', fontSize: '0.84rem', backgroundColor: '#FFFFFF' }}
            >
              <option value="">Todos los usuarios</option>
              {(opcionesFiltros?.usuarios ?? []).map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nombre} ({u.rolNombre || 'Sin rol'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="auditoria-fecha-desde"
              style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.3rem', color: '#3B3F45' }}
            >
              Desde
            </label>
            <input
              id="auditoria-fecha-desde"
              type="date"
              value={fechaDesde}
              onChange={(e) => {
                setFechaDesde(e.target.value);
                setPage(1);
              }}
              style={{ width: '100%', padding: '0.45rem 0.65rem', border: '1px solid #CCD2D9', fontSize: '0.84rem' }}
            />
          </div>

          <div>
            <label
              htmlFor="auditoria-fecha-hasta"
              style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.3rem', color: '#3B3F45' }}
            >
              Hasta
            </label>
            <input
              id="auditoria-fecha-hasta"
              type="date"
              value={fechaHasta}
              onChange={(e) => {
                setFechaHasta(e.target.value);
                setPage(1);
              }}
              style={{ width: '100%', padding: '0.45rem 0.65rem', border: '1px solid #CCD2D9', fontSize: '0.84rem' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <Button type="button" variant="outline" size="sm" onClick={limpiarFiltros}>
              <FilterX size={14} aria-hidden="true" />
              Limpiar Filtros
            </Button>
          </div>
        </div>

        {errorRangoFechas && (
          <InlineNotice variant="error">{errorRangoFechas}</InlineNotice>
        )}
      </div>

      {/* Tabla */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #DFE3E8',
          overflowX: 'auto',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
          <thead>
            <tr
              style={{
                backgroundColor: 'var(--color-bg-light, #ECEFF3)',
                borderBottom: '1px solid #DFE3E8',
                textAlign: 'left',
              }}
            >
              <th style={{ padding: '0.75rem 0.9rem', fontWeight: 700 }}>Fecha / Hora</th>
              <th style={{ padding: '0.75rem 0.9rem', fontWeight: 700 }}>Severidad</th>
              <th style={{ padding: '0.75rem 0.9rem', fontWeight: 700 }}>Módulo y Evento</th>
              <th style={{ padding: '0.75rem 0.9rem', fontWeight: 700 }}>Responsable</th>
              <th style={{ padding: '0.75rem 0.9rem', fontWeight: 700 }}>Resumen / Entidad</th>
              <th style={{ padding: '0.75rem 0.9rem', fontWeight: 700 }}>Origen</th>
              <th style={{ padding: '0.75rem 0.9rem', fontWeight: 700, textAlign: 'right' }}>
                Detalle
              </th>
            </tr>
          </thead>
          <tbody>
            {cargando && eventos.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '1.5rem', color: '#5F676E' }}>
                  Cargando registro de auditoría...
                </td>
              </tr>
            ) : eventos.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '1.5rem', color: '#5F676E' }}>
                  No se encontraron eventos de auditoría con los criterios seleccionados.
                </td>
              </tr>
            ) : (
              eventos.map((item) => {
                const sev = obtenerVarianteSeveridad(item.severidad);
                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid #ECEFF3' }}>
                    <td style={{ padding: '0.75rem 0.9rem', whiteSpace: 'nowrap', color: '#3B3F45' }}>
                      {formatearFechaChile(item.creadoEn)}
                    </td>
                    <td style={{ padding: '0.75rem 0.9rem' }}>
                      <Chip variant={sev.variant} size="sm">
                        {sev.etiqueta}
                      </Chip>
                    </td>
                    <td style={{ padding: '0.75rem 0.9rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <Chip variant="teal" size="sm">
                          {ETIQUETAS_MODULO[item.modulo] || item.modulo}
                        </Chip>
                        <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#24272B' }}>
                          {item.evento}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '0.75rem 0.9rem' }}>
                      {item.usuario ? (
                        <div>
                          <div style={{ fontWeight: 600, color: '#24272B' }}>{item.usuario.nombre}</div>
                          <div style={{ fontSize: '0.75rem', color: '#5F676E' }}>
                            {item.usuario.rolNombre || 'Sin rol'}
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: '#5F676E' }}>Sistema / Anónimo</span>
                      )}
                    </td>
                    <td style={{ padding: '0.75rem 0.9rem', maxWidth: '320px' }}>
                      <div style={{ color: '#24272B' }}>
                        {item.resumen || item.evento}
                      </div>
                      {item.entidadNombre && (
                        <div style={{ fontSize: '0.75rem', color: '#5F676E', marginTop: '0.15rem' }}>
                          {item.entidadTipo ? `${item.entidadTipo}: ` : ''}
                          {item.entidadNombre}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '0.75rem 0.9rem', whiteSpace: 'nowrap', fontSize: '0.78rem', color: '#5F676E' }}>
                      <div>{item.ip || '—'}</div>
                      {item.metodo && (
                        <div>
                          {item.metodo}
                          {item.codigoHttp ? ` · ${item.codigoHttp}` : ''}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '0.75rem 0.9rem', textAlign: 'right' }}>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setEventoDetalle(item)}
                        aria-label={`Ver detalle de ${item.evento}`}
                      >
                        <Eye size={14} aria-hidden="true" />
                        Ver detalle
                      </Button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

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
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(20, 80, 90, 0.45)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '1rem',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setEventoDetalle(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Detalle de evento de auditoría"
        >
          <div
            style={{
              width: '100%',
              maxWidth: '680px',
              maxHeight: '90vh',
              overflowY: 'auto',
              backgroundColor: '#FFFFFF',
              border: '1px solid #DFE3E8',
            }}
          >
            <div
              style={{
                backgroundColor: 'var(--color-primary-teal-dark, #14505A)',
                color: '#FFFFFF',
                padding: '0.9rem 1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Heading as="h3" variant="h4" color="white" noMargin>
                Detalle de Auditoría · {eventoDetalle.evento}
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

            <div style={{ padding: '1.25rem', display: 'grid', gap: '1rem' }}>
              <InlineNotice variant="info">
                Registro inmutable y sanitizado conforme a PCG-CIB-001. Los valores sensibles se redactan automáticamente.
              </InlineNotice>

              <dl
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '0.75rem',
                  margin: 0,
                  fontSize: '0.84rem',
                  backgroundColor: '#F7F9FB',
                  border: '1px solid #ECEFF3',
                  padding: '0.9rem',
                }}
              >
                <div>
                  <dt style={{ color: '#5F676E', fontSize: '0.75rem', fontWeight: 700 }}>Fecha / Hora</dt>
                  <dd style={{ margin: '0.15rem 0 0', fontWeight: 600 }}>
                    {formatearFechaChile(eventoDetalle.creadoEn)}
                  </dd>
                </div>
                <div>
                  <dt style={{ color: '#5F676E', fontSize: '0.75rem', fontWeight: 700 }}>Módulo / Acción</dt>
                  <dd style={{ margin: '0.15rem 0 0', fontWeight: 600 }}>
                    {ETIQUETAS_MODULO[eventoDetalle.modulo] || eventoDetalle.modulo} ·{' '}
                    {ETIQUETAS_ACCION[eventoDetalle.accion] || eventoDetalle.accion}
                  </dd>
                </div>
                <div>
                  <dt style={{ color: '#5F676E', fontSize: '0.75rem', fontWeight: 700 }}>Responsable</dt>
                  <dd style={{ margin: '0.15rem 0 0', fontWeight: 600 }}>
                    {eventoDetalle.usuario
                      ? `${eventoDetalle.usuario.nombre} (${eventoDetalle.usuario.rolNombre || 'Sin rol'})`
                      : 'Sistema / Anónimo'}
                  </dd>
                </div>
                <div>
                  <dt style={{ color: '#5F676E', fontSize: '0.75rem', fontWeight: 700 }}>Entidad Afectada</dt>
                  <dd style={{ margin: '0.15rem 0 0', fontWeight: 600 }}>
                    {eventoDetalle.entidadNombre
                      ? `${eventoDetalle.entidadTipo ? `${eventoDetalle.entidadTipo}: ` : ''}${eventoDetalle.entidadNombre}`
                      : eventoDetalle.entidadId || '—'}
                  </dd>
                </div>
                <div>
                  <dt style={{ color: '#5F676E', fontSize: '0.75rem', fontWeight: 700 }}>Dirección IP</dt>
                  <dd style={{ margin: '0.15rem 0 0', fontWeight: 600 }}>{eventoDetalle.ip || '—'}</dd>
                </div>
                <div>
                  <dt style={{ color: '#5F676E', fontSize: '0.75rem', fontWeight: 700 }}>Endpoint / HTTP</dt>
                  <dd style={{ margin: '0.15rem 0 0', fontWeight: 600, wordBreak: 'break-all' }}>
                    {eventoDetalle.metodo || '—'} {eventoDetalle.ruta || ''}{' '}
                    {eventoDetalle.codigoHttp ? `(${eventoDetalle.codigoHttp})` : ''}
                  </dd>
                </div>
              </dl>

              {eventoDetalle.evento === 'PERMISOS_ROL_ACTUALIZADOS' &&
                (permisosAgregados.length > 0 || permisosRevocados.length > 0) && (
                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {permisosAgregados.length > 0 && (
                      <div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.4rem', color: '#2E7D32' }}>
                          Permisos Agregados ({permisosAgregados.length})
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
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
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.4rem', color: '#D32F2F' }}>
                          Permisos Revocados ({permisosRevocados.length})
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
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
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.4rem', color: '#3B3F45' }}>
                    Payload Técnico Sanitizado
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      padding: '0.85rem',
                      backgroundColor: '#24272B',
                      color: '#ECEFF3',
                      fontSize: '0.78rem',
                      overflowX: 'auto',
                      border: '1px solid #3B3F45',
                    }}
                  >
                    {JSON.stringify(eventoDetalle.detalle, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div
              style={{
                padding: '0.85rem 1.25rem',
                borderTop: '1px solid #DFE3E8',
                display: 'flex',
                justifyContent: 'flex-end',
              }}
            >
              <Button type="button" variant="primary" size="sm" onClick={() => setEventoDetalle(null)}>
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
