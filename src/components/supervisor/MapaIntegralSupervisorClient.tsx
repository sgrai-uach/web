'use client';

import React, { useState } from 'react';
import { Eye } from 'lucide-react';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import PageTitleCard from '@/components/common/PageTitleCard';
import ConnectionStatusBadge from '@/components/common/ConnectionStatusBadge';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import Chip from '@/components/ui/Chip';
import MapaOperativoMando from '@/components/mando/MapaOperativoMando';
import { usePermisoMapaIntegral } from '@/hooks/usePermisoMapaIntegral';
import { useMapaIntegralSupervisor } from '@/hooks/useMapaIntegralSupervisor';
import { RUTA_INICIO_GESTION } from '@/lib/constants/routes';
import { formatearTiempoRelativo } from '@/lib/utils/timeUtils';
import styles from './MapaIntegralSupervisor.module.css';

export default function MapaIntegralSupervisorClient() {
  const { cargandoSesion, tienePermiso, rolUsuario } = usePermisoMapaIntegral();
  const [delegacionIdFiltro, setDelegacionIdFiltro] = useState<string>('');

  const {
    incidentes,
    puntosCriticos,
    recursos,
    unidadesTerreno,
    limitesDelegaciones,
    delegacionesCatalogo,
    cargandoInicial,
    recargando,
    esForbidden,
    erroresPorCapa,
    truncadoPorCapa,
    estadoConexion,
    ultimaActualizacion,
    refrescarTodo,
  } = useMapaIntegralSupervisor({
    enabled: !cargandoSesion && tienePermiso,
    delegacionId: delegacionIdFiltro || undefined,
  });

  if (cargandoSesion) {
    return (
      <div className={styles.pageContainer}>
        <Breadcrumbs
          items={[
            { label: 'Inicio', href: RUTA_INICIO_GESTION },
            { label: 'Estratégico' },
            { label: 'Mapa Integral' },
          ]}
        />
        <div className={styles.loadingSessionCard} role="status" aria-live="polite">
          Validando privilegios de acceso cartográfico...
        </div>
      </div>
    );
  }

  if (!tienePermiso || esForbidden) {
    return (
      <div className={styles.pageContainer}>
        <Breadcrumbs
          items={[
            { label: 'Inicio', href: RUTA_INICIO_GESTION },
            { label: 'Estratégico' },
            { label: 'Mapa Integral' },
          ]}
        />
        <AccesoDenegadoState
          rolUsuario={rolUsuario}
          modulo="el Mapa Integral Comunal"
          permisoRequerido="geolocalizacion:mapa:leer"
          botonVolverHref={RUTA_INICIO_GESTION}
          botonVolverTexto="Volver al Portal de Gestión"
        />
      </div>
    );
  }

  const totalElementos =
    incidentes.length +
    puntosCriticos.length +
    recursos.length +
    unidadesTerreno.length;

  return (
    <div className={styles.pageContainer}>
      <Breadcrumbs
        items={[
          { label: 'Inicio', href: RUTA_INICIO_GESTION },
          { label: 'Estratégico' },
          { label: 'Mapa Integral' },
        ]}
      />

      <PageTitleCard
        title="Mapa Integral Comunal"
        badge={
          <div className={styles.headerBadges}>
            <Chip variant="info" size="md" icon={<Eye size={13} />}>
              Solo lectura
            </Chip>
            <Chip variant="neutral" size="md">
              {totalElementos} {totalElementos === 1 ? 'elemento geolocalizado' : 'elementos geolocalizados'}
            </Chip>
            <ConnectionStatusBadge connected={estadoConexion === 'en_vivo'} />
          </div>
        }
        description="Visión geoespacial consolidada de incidentes activos, puntos críticos comunales, recursos individuales disponibles, unidades en terreno y límites de las cuatro Delegaciones Municipales."
        actionSlot={
          ultimaActualizacion ? (
            <div className={styles.actionMeta}>
              <span className={styles.lastSyncText}>
                Última sincronización: {formatearTiempoRelativo(ultimaActualizacion)}
              </span>
            </div>
          ) : undefined
        }
      />

      <MapaOperativoMando
        readOnly
        modoIntegral
        telemetriaHabilitada={true}
        incidentes={incidentes}
        puntosCriticos={puntosCriticos}
        recursos={recursos}
        limitesDelegaciones={limitesDelegaciones}
        unidadesTerrenoExternas={unidadesTerreno}
        estadoConexionExterna={estadoConexion}
        cargandoCapas={cargandoInicial}
        recargandoCapas={recargando}
        truncadoPorCapa={truncadoPorCapa}
        erroresPorCapa={erroresPorCapa}
        delegacionesCatalogo={delegacionesCatalogo}
        delegacionIdFiltro={delegacionIdFiltro}
        onCambiarDelegacionFiltro={setDelegacionIdFiltro}
        onRefrescar={() => {
          void refrescarTodo();
        }}
        height="620px"
      />
    </div>
  );
}

