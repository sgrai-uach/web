'use client';

import React, { useContext, useState, useEffect, useMemo } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Plus, Car } from 'lucide-react';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import PageTitleCard from '@/components/common/PageTitleCard';
import ConnectionStatusBadge from '@/components/common/ConnectionStatusBadge';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import EmptyState from '@/components/common/EmptyState';
import Pagination from '@/components/common/Pagination';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import InlineNotice from '@/components/ui/InlineNotice';
import { useToast } from '@/components/ui/Toast';
import { AuthContext } from '@/context/AuthContext';
import { SimulatedSessionContext } from '@/context/SimulatedSessionContext';
import { usePatrullas } from '@/hooks/usePatrullas';
import { toggleSortDirection } from '@/lib/utils/tableSortUtils';
import type { SortDirection } from '@/components/common/SortableTableHeader';
import {
  PatrullasFiltros,
  PatrullasTabla,
  PatrullasSkeleton,
  type CampoOrdenPatrullas,
} from '@/components/mando/patrullas';
import PatrullaCrearModal from './PatrullaCrearModal';
import PatrullaEditarModal from './PatrullaEditarModal';
import PatrullaDesactivarModal from './PatrullaDesactivarModal';
import PatrullaDetalleDrawer from './PatrullaDetalleDrawer';
import type { PatrullaVerificadoraDTO } from '@/types/patrullas';
import styles from './AdminPatrullas.module.css';

export default function AdminPatrullasClient() {
  const searchParams = useSearchParams();
  const [modalCrearAbierto, setModalCrearAbierto] = useState(() => searchParams?.get('nuevo') === '1');
  const [patrullaAEditar, setPatrullaAEditar] = useState<PatrullaVerificadoraDTO | null>(null);
  const [patrullaADesactivarRaw, setPatrullaADesactivar] = useState<PatrullaVerificadoraDTO | null>(null);
  const [patrullaADetalleRaw, setPatrullaADetalle] = useState<PatrullaVerificadoraDTO | null>(null);
  const [ordenarPor, setOrdenarPor] = useState<CampoOrdenPatrullas>('nombre');
  const [orden, setOrden] = useState<SortDirection>('asc');
  const { showSuccess } = useToast();
  const router = useRouter();
  const pathname = usePathname();

  const auth = useContext(AuthContext);
  const session = useContext(SimulatedSessionContext);

  // Control de acceso RBAC con política Fail-Closed (BUG-H85-WEB-02)
  const puedeCrear =
    auth?.usuario
      ? auth.tieneAlgunPermiso(['recursos:crear']) || auth.usuario.rolCodigo === 'ADMIN'
      : session?.usuarioActivo
      ? session.hasAnyPermission(['recursos:crear']) || session.usuarioActivo.esAdmin
      : false;

  const puedeEditar =
    auth?.usuario
      ? auth.tieneAlgunPermiso(['recursos:editar']) || auth.usuario.rolCodigo === 'ADMIN'
      : session?.usuarioActivo
      ? session.hasAnyPermission(['recursos:editar']) || session.usuarioActivo.esAdmin
      : false;

  const puedeDesactivar =
    auth?.usuario
      ? auth.tieneAlgunPermiso(['recursos:eliminar']) || auth.usuario.rolCodigo === 'ADMIN'
      : session?.usuarioActivo
      ? session.hasAnyPermission(['recursos:eliminar']) || session.usuarioActivo.esAdmin
      : false;

  const puedeVer =
    auth?.usuario
      ? auth.tieneAlgunPermiso(['recursos:leer', 'recursos:crear', 'misiones:leer']) || auth.usuario.rolCodigo === 'ADMIN'
      : session?.usuarioActivo
      ? session.hasAnyPermission(['recursos:leer', 'recursos:crear', 'misiones:leer']) || session.usuarioActivo.esAdmin
      : false;

  // Apertura automática si query param ?nuevo=1
  useEffect(() => {
    if (searchParams?.get('nuevo') === '1' && puedeCrear) {
      const timer = setTimeout(() => {
        setModalCrearAbierto(true);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [searchParams, puedeCrear]);
  const userId = auth?.usuario?.id || session?.usuarioActivo?.id;

  const {
    patrullas,
    meta,
    cargando,
    error,
    esForbidden,
    conectado,
    filtros,
    setFiltros,
    cambiarPagina,
    cambiarLimite,
    limpiarFiltros,
    recargar,
    hayFiltrosActivos,
    dotacionResumen,
  } = usePatrullas({ userId, enabled: puedeVer });

  // Sincronización reactiva inmediata sin efectos en cascada (BUG-H85-WEB-01 y BUG-H84-WEB-05)
  const patrullaADesactivar = useMemo(() => {
    if (!patrullaADesactivarRaw) return null;
    const enLista = patrullas.find((p) => p.id === patrullaADesactivarRaw.id);
    if (!enLista) return patrullaADesactivarRaw;
    return {
      ...patrullaADesactivarRaw,
      estado: enLista.estado,
      misionActiva: enLista.misionActiva,
    };
  }, [patrullas, patrullaADesactivarRaw]);

  const patrullaADetalle = useMemo(() => {
    if (!patrullaADetalleRaw) return null;
    const enLista = patrullas.find((p) => p.id === patrullaADetalleRaw.id);
    if (!enLista) return patrullaADetalleRaw;
    return {
      ...patrullaADetalleRaw,
      estado: enLista.estado,
      misionActiva: enLista.misionActiva,
    };
  }, [patrullas, patrullaADetalleRaw]);

  const patrullasOrdenadas = useMemo(() => {
    const copia = [...patrullas];
    copia.sort((a, b) => {
      const valA = ordenarPor === 'estado' ? a.estado : a.nombre;
      const valB = ordenarPor === 'estado' ? b.estado : b.nombre;
      const cmp = valA.localeCompare(valB, 'es', { sensitivity: 'base' });
      return orden === 'asc' ? cmp : -cmp;
    });
    return copia;
  }, [patrullas, ordenarPor, orden]);

  const handleOrdenar = (campo: CampoOrdenPatrullas) => {
    const next = toggleSortDirection(ordenarPor, orden, campo, ['nombre', 'estado']);
    setOrdenarPor(next.field);
    setOrden(next.direction);
  };

  const handlePatrullaCreada = (patrulla: PatrullaVerificadoraDTO) => {
    showSuccess(`Patrulla "${patrulla.nombre}" registrada exitosamente.`);
    recargar();
    setModalCrearAbierto(false);
    if (searchParams?.get('nuevo') === '1') {
      router.replace(pathname);
    }
  };

  const handlePatrullaActualizada = (patrullaActualizada: PatrullaVerificadoraDTO) => {
    showSuccess(`Patrulla "${patrullaActualizada.nombre}" modificada exitosamente.`);
    recargar();
    setPatrullaAEditar(null);
    if (patrullaADetalle?.id === patrullaActualizada.id) {
      setPatrullaADetalle(patrullaActualizada);
    }
  };

  const handlePatrullaDesactivada = (patrullaDesactivada: PatrullaVerificadoraDTO) => {
    showSuccess(`Patrulla "${patrullaDesactivada.nombre}" desactivada exitosamente.`);
    recargar();
    setPatrullaADesactivar(null);
    if (patrullaADetalle?.id === patrullaDesactivada.id) {
      setPatrullaADetalle(null);
    }
  };

  const handleCerrarModal = () => {
    setModalCrearAbierto(false);
    if (searchParams?.get('nuevo') === '1') {
      router.replace(pathname);
    }
  };

  if (!puedeVer) {
    const rolActual = auth?.usuario?.rolNombre || session?.usuarioActivo?.rol || 'Usuario';
    return (
      <div className={styles.pageContainer}>
        <Breadcrumbs
          items={[
            { label: 'Inicio', href: '/gestion' },
            { label: 'Patrullas Verificadoras' },
          ]}
        />
        <AccesoDenegadoState
          rolUsuario={rolActual}
          modulo="Patrullas Verificadoras"
          permisoRequerido="misiones:leer o recursos:leer"
          mensajePersonalizado="No dispone de los privilegios requeridos para consultar el registro de patrullas verificadoras. Solicite a un Administrador la asignación del permiso correspondiente."
        />
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <Breadcrumbs
        items={[
          { label: 'Inicio', href: '/gestion' },
          { label: 'Administración' },
          { label: 'Patrullas Verificadoras' },
        ]}
      />

      <PageTitleCard
        title="Patrullas Verificadoras"
        badge={
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <Chip variant="teal" size="sm">
              {meta.total} {meta.total === 1 ? 'patrulla' : 'patrullas'}
            </Chip>
            <ConnectionStatusBadge connected={conectado} />
          </div>
        }
        description="Unidades móviles de evaluación primaria, triaje rápido y verificación de avisos ciudadanos en terreno de la Municipalidad de Valdivia."
        actionSlot={
          puedeCrear ? (
            <Button
              variant="primary"
              size="md"
              onClick={() => setModalCrearAbierto(true)}
              icon={<Plus size={16} />}
              data-testid="btn-nueva-patrulla"
            >
              Nueva Patrulla
            </Button>
          ) : undefined
        }
      />

      {/* Resumen de Dotación */}
      <div className={styles.dotacionBanner} aria-label="Resumen de dotación de patrullas">
        <div className={styles.dotacionItems}>
          <div className={styles.dotacionStat}>
            <span>Total registradas:</span>
            <span className={styles.dotacionValor}>{dotacionResumen.total}</span>
          </div>
          <div className={styles.dotacionStat}>
            <span>Disponibles:</span>
            <span className={`${styles.dotacionValor} ${styles.dotacionValorDisponible}`}>
              {dotacionResumen.disponibles}
            </span>
          </div>
          <div className={styles.dotacionStat}>
            <span>En Misión / Verificación:</span>
            <span className={`${styles.dotacionValor} ${styles.dotacionValorMision}`}>
              {dotacionResumen.enMision}
            </span>
          </div>
          {dotacionResumen.noDisponibles > 0 && (
            <div className={styles.dotacionStat}>
              <span>No disponibles:</span>
              <span className={`${styles.dotacionValor} ${styles.dotacionValorNoDisponible}`}>
                {dotacionResumen.noDisponibles}
              </span>
            </div>
          )}
        </div>
      </div>


      {/* Contenedor Principal: Filtros + Grid de Patrullas + Paginación */}
      <div className={styles.tableContainer}>
        <PatrullasFiltros
          filtros={filtros}
          onFiltrosChange={setFiltros}
          onLimpiarFiltros={limpiarFiltros}
          onRefrescar={recargar}
          cargando={cargando}
        />

        {error && !esForbidden && (
          <InlineNotice variant="error">{error}</InlineNotice>
        )}

        {cargando ? (
          <PatrullasSkeleton cantidad={6} />
        ) : patrullas.length === 0 ? (
          <EmptyState
            icon={<Car size={36} color="var(--color-primary-teal, #1B6F7D)" />}
            title={hayFiltrosActivos ? 'No se encontraron patrullas' : 'No hay patrullas registradas'}
            description={
              hayFiltrosActivos
                ? 'No existen patrullas verificadoras que coincidan con los filtros seleccionados.'
                : 'Actualmente no se registran patrullas verificadoras activas en el sistema municipal.'
            }
            action={
              hayFiltrosActivos ? (
                <Button type="button" variant="secondary" size="sm" onClick={limpiarFiltros}>
                  Limpiar Filtros
                </Button>
              ) : puedeCrear ? (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => setModalCrearAbierto(true)}
                  icon={<Plus size={14} />}
                >
                  Registrar Primera Patrulla
                </Button>
              ) : undefined
            }
          />
        ) : (
          <PatrullasTabla
            patrullas={patrullasOrdenadas}
            onSelectMision={(misionId) => {
              router.push(`/gestion/centro-incidentes?misionId=${encodeURIComponent(misionId)}`);
            }}
            onSelectIncidente={(incidenteId) => {
              router.push(`/gestion/centro-incidentes?incidenteId=${encodeURIComponent(incidenteId)}`);
            }}
            onVerDetalle={(p) => setPatrullaADetalle(p)}
            onEditar={(p) => setPatrullaAEditar(p)}
            puedeEditar={puedeEditar}
            onDesactivar={(p) => setPatrullaADesactivar(p)}
            puedeDesactivar={puedeDesactivar}
            ordenarPor={ordenarPor}
            orden={orden}
            onOrdenar={handleOrdenar}
          />
        )}

        {/* Paginación */}
        <Pagination
          pagina={meta.page}
          totalPaginas={meta.totalPages}
          total={meta.total}
          limite={meta.limit}
          onCambiarPagina={cambiarPagina}
          onCambiarLimite={cambiarLimite}
          opcionesLimite={[10, 20, 50]}
          nombreEntidad="patrullas"
        />
      </div>

      {/* Modal Institucional de Alta de Patrulla Verificadora */}
      <PatrullaCrearModal
        isOpen={modalCrearAbierto}
        onClose={handleCerrarModal}
        onPatrullaCreada={handlePatrullaCreada}
      />

      {/* Modal Institucional de Edición de Patrulla Verificadora */}
      <PatrullaEditarModal
        isOpen={Boolean(patrullaAEditar)}
        patrulla={patrullaAEditar}
        onClose={() => setPatrullaAEditar(null)}
        onPatrullaActualizada={handlePatrullaActualizada}
      />

      {/* Modal Institucional de Desactivación de Patrulla Verificadora */}
      <PatrullaDesactivarModal
        key={patrullaADesactivar?.id || 'patrulla-desactivar-modal'}
        isOpen={Boolean(patrullaADesactivar)}
        patrulla={patrullaADesactivar}
        usuarioActivoId={userId}
        onClose={() => setPatrullaADesactivar(null)}
        onPatrullaDesactivada={handlePatrullaDesactivada}
      />

      {/* Drawer de Ficha Técnica / Detalle Unitario */}
      <PatrullaDetalleDrawer
        patrulla={patrullaADetalle}
        onClose={() => setPatrullaADetalle(null)}
        onEditar={(p) => {
          setPatrullaAEditar(p);
        }}
        puedeEditar={puedeEditar}
        onDesactivar={(p) => {
          setPatrullaADetalle(null);
          setPatrullaADesactivar(p);
        }}
        puedeDesactivar={puedeDesactivar}
        onSelectMision={(misionId) => {
          router.push(`/gestion/centro-incidentes?misionId=${encodeURIComponent(misionId)}`);
        }}
        onSelectIncidente={(incidenteId) => {
          router.push(`/gestion/centro-incidentes?incidenteId=${encodeURIComponent(incidenteId)}`);
        }}
      />
    </div>
  );
}
