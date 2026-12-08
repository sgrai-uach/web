'use client';

import React, { useState } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useMisiones } from '@/hooks/useMisiones';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import PageTitleCard from '@/components/common/PageTitleCard';
import Pagination from '@/components/common/Pagination';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import Heading from '@/components/ui/Heading';
import { SupervisorMisionesFiltros } from '@/components/supervisor/misiones/SupervisorMisionesFiltros';
import { SupervisorMisionesTabla } from '@/components/supervisor/misiones/SupervisorMisionesTabla';
import { SupervisorMisionDetalleDrawer } from '@/components/supervisor/misiones/SupervisorMisionDetalleDrawer';
import styles from '@/components/supervisor/misiones/SupervisorMisiones.module.css';

export default function SupervisorMisionesPage() {
  const { usuario, cargando: cargandoAuth, tienePermiso } = useAuth();
  const puedeLeerMisiones = !cargandoAuth && tienePermiso('misiones:leer');

  const {
    misiones,
    meta,
    cargando,
    error,
    codigoError,
    filtros,
    setFiltros,
    cambiarPagina,
    cambiarLimite,
    limpiarFiltros,
    recargar,
    hayFiltrosActivos,
  } = useMisiones(usuario?.id, puedeLeerMisiones, {
    initialLimit: 20,
    rooms: ['supervisor'],
  });

  const [misionSeleccionadaId, setMisionSeleccionadaId] = useState<string | null>(null);

  if (cargandoAuth) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.loadingAuthState} role="status">
          Verificando permisos de supervisión...
        </div>
      </div>
    );
  }

  if (!tienePermiso('misiones:leer') || codigoError === 403) {
    return (
      <div className={styles.pageContainer}>
        <AccesoDenegadoState
          rolUsuario={usuario?.rolNombre}
          modulo="la Supervisión de Misiones Tácticas"
          permisoRequerido="misiones:leer"
          botonVolverHref="/gestion"
          botonVolverTexto="Volver al Portal de Gestión"
        />
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <Breadcrumbs
        items={[
          { label: 'Gestión', href: '/gestion' },
          { label: 'Supervisión', href: '/gestion' },
          { label: 'Misiones Tácticas' },
        ]}
      />

      <PageTitleCard
        title="Supervisión de Misiones Tácticas"
        badge={
          <Chip variant="solid-teal" size="md">
            Solo lectura
          </Chip>
        }
        description="Consulta consolidada de misiones desplegadas en la comuna, su unidad asignada, hitos de bitácora e informes técnicos de terreno."
      />

      <SupervisorMisionesFiltros
        filtros={filtros}
        onFiltrosChange={setFiltros}
        onLimpiarFiltros={limpiarFiltros}
        onRefrescar={() => void recargar()}
        cargando={cargando}
      />

      {error && codigoError !== 403 ? (
        <div className={styles.errorStateBox} role="alert" data-testid="supervisor-misiones-error">
          <AlertTriangle size={32} color="var(--color-danger, #D32F2F)" aria-hidden="true" />
          <Heading as="h3" variant="h4" color="charcoal-dark" noMargin>
            No fue posible cargar las misiones
          </Heading>
          <p className={styles.errorStateText}>{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void recargar()}
          >
            <RotateCw size={14} aria-hidden="true" />
            <span>Reintentar</span>
          </Button>
        </div>
      ) : (
        <>
          <SupervisorMisionesTabla
            misiones={misiones}
            cargando={cargando}
            hayFiltrosActivos={hayFiltrosActivos}
            onLimpiarFiltros={limpiarFiltros}
            onSeleccionarMision={(id) => setMisionSeleccionadaId(id)}
          />

          <Pagination
            pagina={meta.page}
            totalPaginas={meta.totalPages}
            total={meta.total}
            limite={meta.limit}
            onCambiarPagina={cambiarPagina}
            onCambiarLimite={cambiarLimite}
            opcionesLimite={[10, 20, 50]}
            nombreEntidad="misiones"
          />
        </>
      )}

      <SupervisorMisionDetalleDrawer
        key={misionSeleccionadaId ?? 'closed'}
        misionId={misionSeleccionadaId}
        userId={usuario?.id}
        onCerrar={() => setMisionSeleccionadaId(null)}
      />
    </div>
  );
}
