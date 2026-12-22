'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Map, Server, Tags } from 'lucide-react';
import AccesoDenegadoState from '@/components/admin/roles-permisos/AccesoDenegadoState';
import AuditoriaSistemaPanel from '@/components/admin/configuracion/AuditoriaSistemaPanel';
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

type TabConfiguracion = 'INFO' | 'TIPOS_AFECTACION' | 'CUADRANTES' | 'AUDITORIA';

export default function ConfiguracionSistemaPage() {
  const { usuario, tienePermiso } = useAuth();
  const { showError, showSuccess } = useToast();

  const esAdmin =
    usuario?.rolNombre?.trim().toLowerCase() === 'administrador' ||
    usuario?.rolCodigo?.trim().toUpperCase() === 'ADMIN';
  const puedeLeerConfig =
    esAdmin ||
    tienePermiso('sistema:configuracion:leer') ||
    tienePermiso('sistema:configuracion:editar');
  const puedeEditar = esAdmin || tienePermiso('sistema:configuracion:editar');
  const puedeLeerAuditoria = esAdmin || tienePermiso('sistema:auditoria:leer');
  const tieneAlgunAcceso = puedeLeerConfig || puedeLeerAuditoria;

  const [tabActiva, setTabActiva] = useState<TabConfiguracion>('INFO');
  const tabEfectiva: TabConfiguracion =
    !puedeLeerConfig && puedeLeerAuditoria ? 'AUDITORIA' : tabActiva;
  const [infoSistema, setInfoSistema] = useState<SistemaInfo | null>(null);
  const [tiposAfectacion, setTiposAfectacion] = useState<TipoAfectacionConfigItem[]>([]);
  const [cuadrantes, setCuadrantes] = useState<CuadranteConfigItem[]>([]);
  const [cargando, setCargando] = useState(puedeLeerConfig);

  const cargarDatos = useCallback(async () => {
    if (!puedeLeerConfig) {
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
  }, [puedeLeerConfig, showError]);

  useEffect(() => {
    if (!puedeLeerConfig) {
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
  }, [puedeLeerConfig, showError]);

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
        description="Información técnica operativa, catálogo de tipos de afectación, delimitación territorial de cuadrantes y auditoría de cambios y accesos del sistema."
      />

      {!tieneAlgunAcceso ? (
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
            {puedeLeerConfig && (
              <>
                <Button
                  type="button"
                  role="tab"
                  aria-selected={tabEfectiva === 'INFO'}
                  variant={tabEfectiva === 'INFO' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setTabActiva('INFO')}
                >
                  <Server size={15} aria-hidden="true" />
                  Información del Sistema
                </Button>
                <Button
                  type="button"
                  role="tab"
                  aria-selected={tabEfectiva === 'TIPOS_AFECTACION'}
                  variant={tabEfectiva === 'TIPOS_AFECTACION' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setTabActiva('TIPOS_AFECTACION')}
                >
                  <Tags size={15} aria-hidden="true" />
                  Tipos de Afectación
                </Button>
                <Button
                  type="button"
                  role="tab"
                  aria-selected={tabEfectiva === 'CUADRANTES'}
                  variant={tabEfectiva === 'CUADRANTES' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setTabActiva('CUADRANTES')}
                >
                  <Map size={15} aria-hidden="true" />
                  Cuadrantes ({cuadrantes.length})
                </Button>
              </>
            )}
            {puedeLeerAuditoria && (
              <Button
                type="button"
                role="tab"
                aria-selected={tabEfectiva === 'AUDITORIA'}
                variant={tabEfectiva === 'AUDITORIA' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setTabActiva('AUDITORIA')}
              >
                <ClipboardList size={15} aria-hidden="true" />
                Auditoría
              </Button>
            )}
          </div>

          {tabEfectiva === 'INFO' && puedeLeerConfig ? (
            <SistemaInfoPanel
              info={infoSistema}
              cargando={cargando}
              onRefrescar={cargarDatos}
            />
          ) : tabEfectiva === 'TIPOS_AFECTACION' && puedeLeerConfig ? (
            <TiposAfectacionPanel
              tipos={tiposAfectacion}
              cargando={cargando}
              puedeEditar={puedeEditar}
              onCrear={handleCrearTipo}
              onActualizar={handleActualizarTipo}
              onEliminar={handleEliminarTipo}
            />
          ) : tabEfectiva === 'CUADRANTES' && puedeLeerConfig ? (
            <CuadrantesPanel
              cuadrantes={cuadrantes}
              cargando={cargando}
              puedeEditar={puedeEditar}
              onCrear={handleCrearCuadrante}
              onActualizar={handleActualizarCuadrante}
              onEliminar={handleEliminarCuadrante}
            />
          ) : puedeLeerAuditoria ? (
            <AuditoriaSistemaPanel />
          ) : null}
        </>
      )}
    </div>
  );
}
