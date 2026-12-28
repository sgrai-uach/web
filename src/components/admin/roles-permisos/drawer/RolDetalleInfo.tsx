'use client';

import React, { useState } from 'react';
import type { RolItem } from '@/types/seguridad';
import Button from '@/components/ui/Button';
import InlineNotice from '@/components/ui/InlineNotice';
import { useToast } from '@/components/ui/Toast';
import { useCatalogos } from '@/hooks/useCatalogos';
import { actualizarAlcanceRol } from '@/services/seguridadService';
import { getErrorMessage } from '@/lib/utils/errorUtils';
import { tieneAccesoAppTerreno } from '@/lib/utils/permisosImplicacion';

interface RolDetalleInfoProps {
  rol: RolItem;
  onRolActualizado?: () => void;
}

function formatearFecha(fechaIso?: string) {
  if (!fechaIso) return 'N/A';
  try {
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
      hour12: false,
      hourCycle: 'h23',
    }).format(new Date(fechaIso));
  } catch {
    return fechaIso;
  }
}

export default function RolDetalleInfo({ rol, onRolActualizado }: RolDetalleInfoProps) {
  const { showSuccess, showError } = useToast();
  const { cuadrantes } = useCatalogos();

  const [guardandoAlcance, setGuardandoAlcance] = useState(false);
  const [confirmandoGlobal, setConfirmandoGlobal] = useState(false);
  const [requiereCuadrantePorDefecto, setRequiereCuadrantePorDefecto] = useState(false);
  const [usuariosSinCuadrante, setUsuariosSinCuadrante] = useState(0);
  const [cuadranteIdPorDefecto, setCuadranteIdPorDefecto] = useState('');
  const [errorAlcance, setErrorAlcance] = useState<string | null>(null);

  const ejecutarCambioAlcance = async (nuevoEsGlobal: boolean, cuadranteDefecto?: string) => {
    setGuardandoAlcance(true);
    setErrorAlcance(null);
    try {
      const res = await actualizarAlcanceRol(rol.id, {
        esGlobal: nuevoEsGlobal,
        ...(cuadranteDefecto ? { cuadranteIdPorDefecto: cuadranteDefecto } : {}),
      });
      setConfirmandoGlobal(false);
      setRequiereCuadrantePorDefecto(false);
      setCuadranteIdPorDefecto('');
      setUsuariosSinCuadrante(0);

      const detalleUsuarios =
        res.usuariosActualizados > 0
          ? ` (${res.usuariosActualizados} funcionario(s) actualizado(s))`
          : '';
      showSuccess(
        `Alcance actualizado a ${nuevoEsGlobal ? 'Global' : 'Por Cuadrante'}${detalleUsuarios}.`,
        'Alcance actualizado'
      );
      onRolActualizado?.();
    } catch (err: unknown) {
      const errConDetalle = err as { status?: number; usuariosSinCuadrante?: number };
      if (errConDetalle.status === 409 && !nuevoEsGlobal) {
        setRequiereCuadrantePorDefecto(true);
        setUsuariosSinCuadrante(errConDetalle.usuariosSinCuadrante ?? 1);
        setErrorAlcance(null);
      } else {
        const msg = getErrorMessage(err, 'No se pudo actualizar el alcance territorial.');
        setErrorAlcance(msg);
        showError(msg, 'Error al actualizar alcance');
      }
    } finally {
      setGuardandoAlcance(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #DFE3E8', padding: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span
            style={{
              backgroundColor: rol.esGlobal ? '#E0F2F1' : '#FFF8E1',
              color: rol.esGlobal ? 'var(--color-primary-teal-dark, #1F4552)' : '#B26A00',
              fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase',
              padding: '0.25rem 0.55rem', border: `1px solid ${rol.esGlobal ? '#80CBC4' : '#FFE082'}`,
            }}
          >
            {rol.esGlobal ? 'Alcance Global' : 'Por Cuadrante'}
          </span>

          <span
            style={{
              backgroundColor: rol.esSistema ? '#ECEFF1' : '#E8F5E9',
              color: rol.esSistema ? 'var(--color-charcoal, #3B3F45)' : '#2E7D32',
              fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase',
              padding: '0.25rem 0.55rem', border: `1px solid ${rol.esSistema ? '#CFD8DC' : '#A5D6A7'}`,
            }}
          >
            {rol.esSistema ? 'Perfil del Sistema' : 'Perfil Personalizado'}
          </span>

          <span
            style={{
              backgroundColor: rol.activo ? '#E8F5E9' : '#FFEBEE',
              color: rol.activo ? '#2E7D32' : '#C62828',
              fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase',
              padding: '0.25rem 0.55rem', border: `1px solid ${rol.activo ? '#A5D6A7' : '#FFCDD2'}`,
            }}
          >
            {rol.activo ? 'Estado Activo' : 'Inactivo'}
          </span>

          {(() => {
            const accesoTerreno = tieneAccesoAppTerreno(rol.permisos ?? []);
            return (
              <span
                style={{
                  backgroundColor: accesoTerreno ? '#E3F2FD' : '#F5F5F5',
                  color: accesoTerreno ? '#1565C0' : '#455A64',
                  fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase',
                  padding: '0.25rem 0.55rem', border: `1px solid ${accesoTerreno ? '#90CAF9' : '#CFD8DC'}`,
                }}
              >
                {accesoTerreno ? 'Acceso App Terreno' : 'Solo Plataforma Web'}
              </span>
            );
          })()}
        </div>

        <span style={{ fontSize: '0.75rem', color: '#777', fontFamily: 'monospace' }}>
          ID: {rol.id.substring(0, 8)}...
        </span>
      </div>

      <p style={{ fontSize: '0.875rem', color: '#444', lineHeight: '1.5', marginBottom: '1rem' }}>
        {rol.descripcion || 'Sin descripción detallada registrada para este perfil.'}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', backgroundColor: '#F8F9FA', padding: '0.75rem', border: '1px solid #EDF1F5', fontSize: '0.75rem' }}>
        <div>
          <span style={{ color: '#777', display: 'block' }}>Permisos asignados:</span>
          <strong style={{ fontSize: '0.875rem', color: 'var(--color-primary-teal, #2D5E6E)' }}>
            {rol.cantidadPermisos} {rol.cantidadPermisos === 1 ? 'permiso' : 'permisos'}
          </strong>
        </div>

        <div>
          <span style={{ color: '#777', display: 'block' }}>Última actualización:</span>
          <strong style={{ fontSize: '0.8125rem', color: '#333' }}>
            {formatearFecha(rol.actualizadoEn)}
          </strong>
        </div>
      </div>

      {!rol.esSistema && (
        <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #EDF1F5' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <strong style={{ display: 'block', fontSize: '0.8125rem', color: '#2B2B2B' }}>
                Alcance Territorial del Rol
              </strong>
              <span style={{ fontSize: '0.75rem', color: '#5F676E' }}>
                {rol.esGlobal
                  ? 'Actualmente es global: los funcionarios ven todos los cuadrantes y no tienen cuadrante asignado.'
                  : 'Actualmente es por cuadrante: exige asignar un cuadrante específico a cada funcionario.'}
              </span>
            </div>

            {!confirmandoGlobal && !requiereCuadrantePorDefecto && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={guardandoAlcance}
                onClick={() => {
                  if (rol.esGlobal) {
                    void ejecutarCambioAlcance(false);
                  } else {
                    setConfirmandoGlobal(true);
                    setErrorAlcance(null);
                  }
                }}
              >
                {rol.esGlobal ? 'Cambiar a Por Cuadrante' : 'Cambiar a Rol Global'}
              </Button>
            )}
          </div>

          {errorAlcance && (
            <div style={{ marginTop: '0.75rem' }}>
              <InlineNotice variant="error">{errorAlcance}</InlineNotice>
            </div>
          )}

          {confirmandoGlobal && (
            <div style={{ marginTop: '0.75rem', padding: '0.75rem', backgroundColor: '#FFF8E1', border: '1px solid #FFE082' }}>
              <p style={{ fontSize: '0.8125rem', color: '#5D4037', marginBottom: '0.75rem' }}>
                Al pasar este rol a <strong>Global</strong>, se desvinculará el cuadrante asignado de todos los funcionarios que actualmente tengan este rol.
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={guardandoAlcance}
                  onClick={() => setConfirmandoGlobal(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={guardandoAlcance}
                  onClick={() => void ejecutarCambioAlcance(true)}
                >
                  {guardandoAlcance ? 'Guardando...' : 'Confirmar cambio a Global'}
                </Button>
              </div>
            </div>
          )}

          {requiereCuadrantePorDefecto && (
            <div style={{ marginTop: '0.75rem', padding: '0.75rem', backgroundColor: '#E0F2F1', border: '1px solid #80CBC4' }}>
              <p style={{ fontSize: '0.8125rem', color: '#1F4552', marginBottom: '0.5rem' }}>
                Existen <strong>{usuariosSinCuadrante}</strong> funcionario(s) con este rol sin cuadrante asignado. Seleccione el cuadrante por defecto que se les asignará al pasar a <strong>Por Cuadrante</strong>:
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <select
                  aria-label="Cuadrante por defecto"
                  value={cuadranteIdPorDefecto}
                  onChange={(e) => setCuadranteIdPorDefecto(e.target.value)}
                  style={{
                    flex: '1 1 200px',
                    padding: '0.45rem 0.65rem',
                    border: '1px solid #CCD2D9',
                    backgroundColor: '#FFFFFF',
                    fontSize: '0.8125rem',
                  }}
                >
                  <option value="">Seleccione un cuadrante...</option>
                  {cuadrantes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={guardandoAlcance}
                  onClick={() => {
                    setRequiereCuadrantePorDefecto(false);
                    setCuadranteIdPorDefecto('');
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={guardandoAlcance || !cuadranteIdPorDefecto}
                  onClick={() => void ejecutarCambioAlcance(false, cuadranteIdPorDefecto)}
                >
                  {guardandoAlcance ? 'Guardando...' : 'Asignar y Cambiar'}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
