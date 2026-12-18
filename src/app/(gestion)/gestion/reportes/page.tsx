'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { usePuedeExportarSenapred } from '@/hooks/usePuedeExportarSenapred';
import { useCatalogos } from '@/hooks/useCatalogos';
import { listarEventosAtp, obtenerEventoAtp } from '@/services/eventosAtpService';
import type { EventoAtpResumen } from '@/types/eventoAtp';
import { parsearFiltrosSupervisorDesdeSearchParams } from '@/types/supervisorFiltros';
import { resolverRangoInicialReporteSenapred } from '@/types/reportesSenapred';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import PageTitleCard from '@/components/common/PageTitleCard';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import Chip from '@/components/ui/Chip';
import { FormularioInformeAlfa } from '@/components/supervisor/reportes/FormularioInformeAlfa';
import styles from '@/components/supervisor/reportes/ReportesSenapred.module.css';

function ReportesSenapredContenido() {
  const searchParams = useSearchParams();
  const { usuario, cargando: cargandoAuth } = useAuth();
  const puedeExportarSenapred = usePuedeExportarSenapred();

  const { delegaciones, cargando: cargandoDelegaciones } = useCatalogos();
  const [eventosAtp, setEventosAtp] = useState<EventoAtpResumen[]>([]);
  const [cargandoAtp, setCargandoAtp] = useState(false);
  const [errorCatalogoAtp, setErrorCatalogoAtp] = useState<string | null>(null);

  const filtrosInicialesUrl = useMemo(
    () => parsearFiltrosSupervisorDesdeSearchParams(searchParams),
    [searchParams]
  );

  const montadoRef = useRef(true);
  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
    };
  }, []);

  const cargarCatalogoAtp = useCallback(async () => {
    if (!puedeExportarSenapred) return;
    setCargandoAtp(true);
    setErrorCatalogoAtp(null);

    try {
      const res = await listarEventosAtp({ limit: 100 });
      if (!montadoRef.current) return;
      if (!res.exito) {
        setEventosAtp([]);
        setErrorCatalogoAtp(
          res.mensaje ||
            'No fue posible cargar el catálogo de Eventos ATP. La selección de un Evento ATP es obligatoria para emitir el Informe ALFA; intenta recargar el catálogo.'
        );
        return;
      }

      let lista = res.eventos;
      const atpUrlId = filtrosInicialesUrl.eventoAtpId;
      if (atpUrlId && !lista.some((e) => e.id === atpUrlId)) {
        const detalleAtp = await obtenerEventoAtp(atpUrlId).catch(() => null);
        if (montadoRef.current && detalleAtp?.exito && detalleAtp.datos) {
          lista = [...lista, detalleAtp.datos];
        }
      }

      if (montadoRef.current) {
        setEventosAtp(lista);
      }
    } catch {
      if (montadoRef.current) {
        setEventosAtp([]);
        setErrorCatalogoAtp(
          'No fue posible conectar con el catálogo de Eventos ATP. La selección de un Evento ATP es obligatoria para emitir el Informe ALFA; intenta recargar el catálogo.'
        );
      }
    } finally {
      if (montadoRef.current) {
        setCargandoAtp(false);
      }
    }
  }, [puedeExportarSenapred, filtrosInicialesUrl.eventoAtpId]);

  useEffect(() => {
    if (!puedeExportarSenapred) return;
    const timer = setTimeout(() => {
      void cargarCatalogoAtp();
    }, 0);
    return () => clearTimeout(timer);
  }, [puedeExportarSenapred, cargarCatalogoAtp]);

  if (cargandoAuth) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.loadingAuthState} role="status">
          Verificando permisos de exportación oficial SENAPRED...
        </div>
      </div>
    );
  }

  if (!puedeExportarSenapred) {
    return (
      <div className={styles.pageContainer}>
        <AccesoDenegadoState
          rolUsuario={usuario?.rolNombre}
          modulo="el módulo de Reportes Oficiales SENAPRED"
          permisoRequerido="reportes:senapred:exportar"
          botonVolverHref="/gestion"
          botonVolverTexto="Volver al Portal de Gestión"
        />
      </div>
    );
  }

  const { fechaDesde: fechaDesdeInicial, fechaHasta: fechaHastaInicial } =
    resolverRangoInicialReporteSenapred({
      fechaDesdeUrl: filtrosInicialesUrl.fechaDesde,
      fechaHastaUrl: filtrosInicialesUrl.fechaHasta,
    });
  const formKey = `${fechaDesdeInicial}|${fechaHastaInicial}|${
    filtrosInicialesUrl.delegacionId ?? ''
  }|${filtrosInicialesUrl.eventoAtpId ?? ''}`;

  return (
    <div className={styles.pageContainer}>
      <Breadcrumbs
        items={[
          { label: 'Gestión', href: '/gestion' },
          { label: 'Supervisión', href: '/gestion' },
          { label: 'Reportes SENAPRED' },
        ]}
      />

      <PageTitleCard
        title="Reportes Oficiales SENAPRED"
        badge={
          <Chip variant="solid-teal" size="md">
            Informe ALFA
          </Chip>
        }
        description="Generación y descarga auditada del Informe ALFA oficial (Sistema de Evaluación de Daños y Necesidades) vinculado a un Evento ATP."
      />

      <FormularioInformeAlfa
        key={formKey}
        delegaciones={delegaciones}
        eventosAtp={eventosAtp}
        cargandoCatalogos={cargandoDelegaciones || cargandoAtp}
        errorCatalogoAtp={errorCatalogoAtp}
        onReintentarCatalogoAtp={() => void cargarCatalogoAtp()}
        fechaDesdeInicial={fechaDesdeInicial}
        fechaHastaInicial={fechaHastaInicial}
        delegacionIdInicial={filtrosInicialesUrl.delegacionId}
        eventoAtpIdInicial={filtrosInicialesUrl.eventoAtpId}
      />
    </div>
  );
}

export default function SupervisorReportesPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.pageContainer}>
          <div className={styles.loadingAuthState} role="status">
            Cargando módulo de Reportes Oficiales SENAPRED...
          </div>
        </div>
      }
    >
      <ReportesSenapredContenido />
    </Suspense>
  );
}
