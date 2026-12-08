'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { BarChart3 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCatalogos } from '@/hooks/useCatalogos';
import { listarEventosAtp } from '@/services/eventosAtpService';
import type { EventoAtpResumen } from '@/types/eventoAtp';
import { parsearFiltrosSupervisorDesdeSearchParams } from '@/types/supervisorFiltros';
import { calcularRangoPresetReporteSenapred } from '@/types/reportesSenapred';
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
  const puedeExportarSenapred =
    !cargandoAuth && tienePermiso('reportes:senapred:exportar');

  const { delegaciones, cargando: cargandoDelegaciones } = useCatalogos();
  const [eventosAtp, setEventosAtp] = useState<EventoAtpResumen[]>([]);
  const [cargandoAtp, setCargandoAtp] = useState(false);

  const filtrosInicialesUrl = useMemo(
    () => parsearFiltrosSupervisorDesdeSearchParams(searchParams),
    [searchParams]
  );

  const rangoDefecto = useMemo(
    () => calcularRangoPresetReporteSenapred('mes_actual'),
    []
  );

  useEffect(() => {
    if (!puedeExportarSenapred) return;
    let montado = true;

    Promise.resolve()
      .then(() => {
        if (montado) setCargandoAtp(true);
        return listarEventosAtp({ limit: 100 });
      })
      .then((res) => {
        if (montado) {
          setEventosAtp(res.exito ? res.eventos : []);
        }
      })
      .catch(() => {
        if (montado) {
          setEventosAtp([]);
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
  }, [puedeExportarSenapred]);

  if (cargandoAuth) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.loadingAuthState} role="status">
          Verificando permisos de exportación oficial SENAPRED...
        </div>
      </div>
    );
  }

  if (!tienePermiso('reportes:senapred:exportar')) {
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

  const fechaDesdeInicial =
    filtrosInicialesUrl.fechaDesde || rangoDefecto.fechaDesde;
  const fechaHastaInicial =
    filtrosInicialesUrl.fechaHasta || rangoDefecto.fechaHasta;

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
          tienePermiso('dashboard:estadisticas:leer') ? (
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
        usuarioId={usuario?.id}
        delegaciones={delegaciones}
        eventosAtp={eventosAtp}
        cargandoCatalogos={cargandoDelegaciones || cargandoAtp}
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
