'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { BarChart3 } from 'lucide-react';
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
import Button from '@/components/ui/Button';
import { FormularioInformeAlfa } from '@/components/supervisor/reportes/FormularioInformeAlfa';
import styles from '@/components/supervisor/reportes/ReportesSenapred.module.css';

function ReportesSenapredContenido() {
  const searchParams = useSearchParams();
  const { usuario, cargando: cargandoAuth, tienePermiso } = useAuth();
  const puedeExportarSenapred = usePuedeExportarSenapred();

  const { delegaciones, cargando: cargandoDelegaciones } = useCatalogos();
  const [eventosAtp, setEventosAtp] = useState<EventoAtpResumen[]>([]);
  const [cargandoAtp, setCargandoAtp] = useState(false);
  const [errorCatalogoAtp, setErrorCatalogoAtp] = useState<string | null>(null);

  const filtrosInicialesUrl = useMemo(
    () => parsearFiltrosSupervisorDesdeSearchParams(searchParams),
    [searchParams]
  );

  useEffect(() => {
    if (!puedeExportarSenapred) return;
    let montado = true;

    Promise.resolve()
      .then(() => {
        if (montado) {
          setCargandoAtp(true);
          setErrorCatalogoAtp(null);
        }
        return listarEventosAtp({ limit: 100 });
      })
      .then(async (res) => {
        if (!montado) return;
        if (!res.exito) {
          setEventosAtp([]);
          setErrorCatalogoAtp(
            res.mensaje ||
              'No fue posible cargar el catálogo de Eventos ATP. Puedes exportar igualmente el consolidado general.'
          );
          return;
        }

        let lista = res.eventos;
        const atpUrlId = filtrosInicialesUrl.eventoAtpId;
        if (atpUrlId && !lista.some((e) => e.id === atpUrlId)) {
          const detalleAtp = await obtenerEventoAtp(atpUrlId).catch(() => null);
          if (montado && detalleAtp?.exito && detalleAtp.datos) {
            lista = [...lista, detalleAtp.datos];
          }
        }

        if (montado) {
          setEventosAtp(lista);
        }
      })
      .catch(() => {
        if (montado) {
          setEventosAtp([]);
          setErrorCatalogoAtp(
            'No fue posible conectar con el catálogo de Eventos ATP. Puedes exportar igualmente el consolidado general.'
          );
        }
      })
      .finally(() => {
        if (montado) {
          setCargandoAtp(false);
        }
      });

    return () => {
      montado = false;
    };
  }, [puedeExportarSenapred, filtrosInicialesUrl.eventoAtpId]);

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
  const puedeVerDashboard =
    usuario?.rolCodigo === 'ADMIN' ||
    usuario?.rolCodigo === 'ADMINISTRADOR' ||
    tienePermiso('dashboard:estadisticas:leer');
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
            Informe Alfa 37G
          </Chip>
        }
        description="Emisión y descarga auditada del consolidado comunal de emergencias, catastro de damnificados, daños habitacionales y despliegue de recursos para SENAPRED."
        actionSlot={
          puedeVerDashboard ? (
            <Button
              variant="outline"
              size="sm"
              href="/gestion/dashboard"
              icon={<BarChart3 size={14} />}
            >
              Volver al Dashboard
            </Button>
          ) : undefined
        }
      />

      <FormularioInformeAlfa
        key={formKey}
        delegaciones={delegaciones}
        eventosAtp={eventosAtp}
        cargandoCatalogos={cargandoDelegaciones || cargandoAtp}
        errorCatalogoAtp={errorCatalogoAtp}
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
