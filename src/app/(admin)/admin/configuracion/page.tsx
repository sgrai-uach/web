'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Server, Tags } from 'lucide-react';
import AccesoDenegadoState from '@/components/admin/roles-permisos/AccesoDenegadoState';
import SistemaInfoPanel from '@/components/admin/configuracion/SistemaInfoPanel';
import TiposAfectacionPanel from '@/components/admin/configuracion/TiposAfectacionPanel';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import PageTitleCard from '@/components/common/PageTitleCard';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { getErrorMessage } from '@/lib/utils/errorUtils';
import {
  actualizarTipoAfectacion,
  crearTipoAfectacion,
  eliminarTipoAfectacion,
  listarTiposAfectacionConfig,
  obtenerInfoSistema,
} from '@/services/sistemaService';
import type {
  ActualizarTipoAfectacionPayload,
  CrearTipoAfectacionPayload,
  SistemaInfo,
  TipoAfectacionConfigItem,
} from '@/types/sistema';

type TabConfiguracion = 'INFO' | 'TIPOS_AFECTACION';

export default function ConfiguracionSistemaPage() {
  const { usuario, tienePermiso } = useAuth();
  const { showError, showSuccess } = useToast();

  const [tabActiva, setTabActiva] = useState<TabConfiguracion>('INFO');
  const [infoSistema, setInfoSistema] = useState<SistemaInfo | null>(null);
  const [tiposAfectacion, setTiposAfectacion] = useState<TipoAfectacionConfigItem[]>([]);
  const [cargando, setCargando] = useState(true);

  const esAdmin = usuario?.rolNombre?.trim().toLowerCase() === 'administrador';
  const puedeLeer =
    esAdmin ||
    tienePermiso('sistema:configuracion:leer') ||
    tienePermiso('sistema:configuracion:editar');
  const puedeEditar = esAdmin || tienePermiso('sistema:configuracion:editar');

  const cargarDatos = useCallback(async () => {
    if (!puedeLeer) {
      setCargando(false);
      return;
    }
    setCargando(true);
    try {
      const [info, tipos] = await Promise.all([
        obtenerInfoSistema(),
        listarTiposAfectacionConfig(),
      ]);
      setInfoSistema(info);
      setTiposAfectacion(tipos);
    } catch (err: unknown) {
      showError(getErrorMessage(err), 'Error al cargar configuración');
    } finally {
      setCargando(false);
    }
  }, [puedeLeer, showError]);

  useEffect(() => {
    if (!puedeLeer) {
      return;
    }
    let activo = true;
    Promise.all([obtenerInfoSistema(), listarTiposAfectacionConfig()])
      .then(([info, tipos]) => {
        if (!activo) return;
        setInfoSistema(info);
        setTiposAfectacion(tipos);
      })
      .catch((err: unknown) => {
        if (!activo) return;
        showError(getErrorMessage(err), 'Error al cargar configuración');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [puedeLeer, showError]);

  const handleCrearTipo = async (payload: CrearTipoAfectacionPayload): Promise<boolean> => {
    try {
      const res = await crearTipoAfectacion(payload);
      showSuccess(res.message, 'Tipo Creado');
      await cargarDatos();
      return true;
    } catch (err: unknown) {
      showError(getErrorMessage(err), 'No se pudo crear el tipo');
      return false;
    }
  };

  const handleActualizarTipo = async (
    id: string,
    payload: ActualizarTipoAfectacionPayload
  ): Promise<boolean> => {
    try {
      const res = await actualizarTipoAfectacion(id, payload);
      showSuccess(res.message, 'Tipo Actualizado');
      await cargarDatos();
      return true;
    } catch (err: unknown) {
      showError(getErrorMessage(err), 'No se pudo actualizar el tipo');
      return false;
    }
  };

  const handleEliminarTipo = async (id: string): Promise<boolean> => {
    try {
      const res = await eliminarTipoAfectacion(id);
      showSuccess(res.message, 'Tipo Eliminado');
      await cargarDatos();
      return true;
    } catch (err: unknown) {
      showError(getErrorMessage(err), 'No se pudo eliminar el tipo');
      return false;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6, 24px)' }}>
      <Breadcrumbs
        items={[
          { label: 'Inicio', href: '/gestion' },
          { label: 'Configuración del Sistema' },
        ]}
      />

      <PageTitleCard
        title="Configuración del Sistema"
        description="Información técnica operativa, estado de servicios y administración del catálogo de tipos de afectación."
      />

      {!puedeLeer ? (
        <AccesoDenegadoState
          rolUsuario={usuario?.rolNombre ?? 'Sin acceso'}
          onCambiarAAdmin={() => {}}
        />
      ) : (
        <>
          <div
            style={{
              display: 'flex',
              gap: '0.5rem',
              borderBottom: '2px solid #DFE3E8',
              paddingBottom: '0.5rem',
            }}
            role="tablist"
          >
            <Button
              type="button"
              role="tab"
              aria-selected={tabActiva === 'INFO'}
              variant={tabActiva === 'INFO' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTabActiva('INFO')}
            >
              <Server size={15} aria-hidden="true" />
              Información del Sistema
            </Button>
            <Button
              type="button"
              role="tab"
              aria-selected={tabActiva === 'TIPOS_AFECTACION'}
              variant={tabActiva === 'TIPOS_AFECTACION' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTabActiva('TIPOS_AFECTACION')}
            >
              <Tags size={15} aria-hidden="true" />
              Tipos de Afectación
            </Button>
          </div>

          {tabActiva === 'INFO' ? (
            <SistemaInfoPanel
              info={infoSistema}
              cargando={cargando}
              onRefrescar={cargarDatos}
            />
          ) : (
            <TiposAfectacionPanel
              tipos={tiposAfectacion}
              cargando={cargando}
              puedeEditar={puedeEditar}
              onCrear={handleCrearTipo}
              onActualizar={handleActualizarTipo}
              onEliminar={handleEliminarTipo}
            />
          )}
        </>
      )}
    </div>
  );
}
