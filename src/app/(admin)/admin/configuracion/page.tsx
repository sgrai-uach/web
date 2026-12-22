'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Map, Server, Tags } from 'lucide-react';
import AccesoDenegadoState from '@/components/admin/roles-permisos/AccesoDenegadoState';
import CuadrantesPanel from '@/components/admin/configuracion/CuadrantesPanel';
import SistemaInfoPanel from '@/components/admin/configuracion/SistemaInfoPanel';
import TiposAfectacionPanel from '@/components/admin/configuracion/TiposAfectacionPanel';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import PageTitleCard from '@/components/common/PageTitleCard';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { getErrorMessage } from '@/lib/utils/errorUtils';
import {
  actualizarCuadrante,
  actualizarTipoAfectacion,
  crearCuadrante,
  crearTipoAfectacion,
  eliminarCuadrante,
  eliminarTipoAfectacion,
  listarCuadrantesConfig,
  listarTiposAfectacionConfig,
  obtenerInfoSistema,
} from '@/services/sistemaService';
import type {
  ActualizarCuadrantePayload,
  ActualizarTipoAfectacionPayload,
  CrearCuadrantePayload,
  CrearTipoAfectacionPayload,
  CuadranteConfigItem,
  SistemaInfo,
  TipoAfectacionConfigItem,
} from '@/types/sistema';

type TabConfiguracion = 'INFO' | 'TIPOS_AFECTACION' | 'CUADRANTES';

export default function ConfiguracionSistemaPage() {
  const { usuario, tienePermiso } = useAuth();
  const { showError, showSuccess } = useToast();

  const [tabActiva, setTabActiva] = useState<TabConfiguracion>('INFO');
  const [infoSistema, setInfoSistema] = useState<SistemaInfo | null>(null);
  const [tiposAfectacion, setTiposAfectacion] = useState<TipoAfectacionConfigItem[]>([]);
  const [cuadrantes, setCuadrantes] = useState<CuadranteConfigItem[]>([]);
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
      const [info, tipos, listaCuadrantes] = await Promise.all([
        obtenerInfoSistema(),
        listarTiposAfectacionConfig(),
        listarCuadrantesConfig(),
      ]);
      setInfoSistema(info);
      setTiposAfectacion(tipos);
      setCuadrantes(listaCuadrantes);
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
    Promise.all([
      obtenerInfoSistema(),
      listarTiposAfectacionConfig(),
      listarCuadrantesConfig(),
    ])
      .then(([info, tipos, listaCuadrantes]) => {
        if (!activo) return;
        setInfoSistema(info);
        setTiposAfectacion(tipos);
        setCuadrantes(listaCuadrantes);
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

  const handleCrearCuadrante = async (payload: CrearCuadrantePayload): Promise<boolean> => {
    try {
      const res = await crearCuadrante(payload);
      showSuccess(res.message, 'Cuadrante Creado');
      await cargarDatos();
      return true;
    } catch (err: unknown) {
      showError(getErrorMessage(err), 'No se pudo crear el cuadrante');
      return false;
    }
  };

  const handleActualizarCuadrante = async (
    id: string,
    payload: ActualizarCuadrantePayload
  ): Promise<boolean> => {
    try {
      const res = await actualizarCuadrante(id, payload);
      showSuccess(res.message, 'Cuadrante Actualizado');
      await cargarDatos();
      return true;
    } catch (err: unknown) {
      showError(getErrorMessage(err), 'No se pudo actualizar el cuadrante');
      return false;
    }
  };

  const handleEliminarCuadrante = async (id: string): Promise<boolean> => {
    try {
      const res = await eliminarCuadrante(id);
      showSuccess(res.message, 'Cuadrante Eliminado');
      await cargarDatos();
      return true;
    } catch (err: unknown) {
      showError(getErrorMessage(err), 'No se pudo eliminar el cuadrante');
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
        description="Información técnica operativa, administración del catálogo de tipos de afectación y delimitación territorial de cuadrantes."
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
              flexWrap: 'wrap',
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
            <Button
              type="button"
              role="tab"
              aria-selected={tabActiva === 'CUADRANTES'}
              variant={tabActiva === 'CUADRANTES' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTabActiva('CUADRANTES')}
            >
              <Map size={15} aria-hidden="true" />
              Cuadrantes ({cuadrantes.length})
            </Button>
          </div>

          {tabActiva === 'INFO' ? (
            <SistemaInfoPanel
              info={infoSistema}
              cargando={cargando}
              onRefrescar={cargarDatos}
            />
          ) : tabActiva === 'TIPOS_AFECTACION' ? (
            <TiposAfectacionPanel
              tipos={tiposAfectacion}
              cargando={cargando}
              puedeEditar={puedeEditar}
              onCrear={handleCrearTipo}
              onActualizar={handleActualizarTipo}
              onEliminar={handleEliminarTipo}
            />
          ) : (
            <CuadrantesPanel
              cuadrantes={cuadrantes}
              cargando={cargando}
              puedeEditar={puedeEditar}
              onCrear={handleCrearCuadrante}
              onActualizar={handleActualizarCuadrante}
              onEliminar={handleEliminarCuadrante}
            />
          )}
        </>
      )}
    </div>
  );
}
