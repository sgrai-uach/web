'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { CheckSquare, Lock, Plus, ShieldCheck, Square, X } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import {
  agruparCatalogoPorModulo,
  obtenerCatalogoPermisos,
} from '@/services/seguridadService';
import {
  aplicarToggleConImplicaciones,
  calcularImplicacionesPermisos,
  tieneAccesoAppTerreno,
} from '@/lib/utils/permisosImplicacion';
import type { CrearRolPayload, PermisoCatalogoItem } from '@/types/seguridad';

interface CrearRolModalProps {
  abierto: boolean;
  guardando: boolean;
  usuarioId: string;
  onCerrar: () => void;
  onConfirmar: (payload: CrearRolPayload) => Promise<boolean>;
}

export default function CrearRolModal({
  abierto,
  guardando,
  usuarioId,
  onCerrar,
  onConfirmar,
}: CrearRolModalProps) {
  const [nombre, setNombre] = useState('');
  const [codigo, setCodigo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [esGlobal, setEsGlobal] = useState(false);
  const [permisoIds, setPermisoIds] = useState<string[]>([]);
  const [catalogo, setCatalogo] = useState<PermisoCatalogoItem[]>([]);
  const [cargandoCatalogo, setCargandoCatalogo] = useState(false);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);

  useEffect(() => {
    if (!abierto) return;
    let activo = true;
    obtenerCatalogoPermisos(usuarioId)
      .then((items) => {
        if (activo) setCatalogo(items);
      })
      .catch(() => {
        if (activo) setCatalogo([]);
      })
      .finally(() => {
        if (activo) setCargandoCatalogo(false);
      });

    return () => {
      activo = false;
    };
  }, [abierto, usuarioId]);

  const modulos = useMemo(() => agruparCatalogoPorModulo(catalogo), [catalogo]);
  const seleccionadosSet = useMemo(() => new Set(permisoIds), [permisoIds]);
  const { implicadoPor } = useMemo(
    () => calcularImplicacionesPermisos(permisoIds, catalogo),
    [permisoIds, catalogo]
  );
  const accesoAppTerreno = useMemo(
    () => tieneAccesoAppTerreno(permisoIds, catalogo),
    [permisoIds, catalogo]
  );

  if (!abierto) return null;

  const togglePermiso = (id: string) => {
    setPermisoIds((prev) =>
      Array.from(aplicarToggleConImplicaciones(new Set(prev), id, catalogo))
    );
  };

  const toggleModulo = (items: PermisoCatalogoItem[]) => {
    const idsModulo = items.map((i) => i.id);
    const todosMarcados = idsModulo.every((id) => seleccionadosSet.has(id));
    if (todosMarcados) {
      setPermisoIds((prev) => {
        let next = new Set(prev);
        for (const id of idsModulo) {
          next = aplicarToggleConImplicaciones(next, id, catalogo);
        }
        return Array.from(next);
      });
    } else {
      setPermisoIds((prev) =>
        Array.from(
          calcularImplicacionesPermisos([...prev, ...idsModulo], catalogo).todosActivos
        )
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nombre.trim().length < 2) {
      setErrorLocal('El nombre del rol debe tener al menos 2 caracteres.');
      return;
    }
    setErrorLocal(null);

    const exito = await onConfirmar({
      nombre: nombre.trim(),
      ...(codigo.trim() ? { codigo: codigo.trim().toUpperCase() } : {}),
      descripcion: descripcion.trim() || null,
      esGlobal,
      permisoIds,
    });

    if (exito) {
      setNombre('');
      setCodigo('');
      setDescripcion('');
      setEsGlobal(false);
      setPermisoIds([]);
      onCerrar();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(20, 80, 90, 0.45)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '1rem',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !guardando) onCerrar();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="crear-rol-title"
    >
      <div
        style={{
          width: '100%',
          maxWidth: '720px',
          maxHeight: '90vh',
          backgroundColor: '#FFFFFF',
          border: '1px solid #DFE3E8',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            backgroundColor: 'var(--color-primary-teal-dark, #14505A)',
            color: '#FFFFFF',
            padding: '1rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShieldCheck size={20} aria-hidden="true" />
            <Heading as="h2" variant="h3" color="white" id="crear-rol-title" noMargin>
              Crear Nuevo Rol
            </Heading>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCerrar}
            disabled={guardando}
            aria-label="Cerrar modal"
            style={{ color: '#FFFFFF' }}
          >
            <X size={18} aria-hidden="true" />
          </Button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '1.25rem',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              backgroundColor: 'var(--color-bg-light, #ECEFF3)',
            }}
          >
            {errorLocal && (
              <div
                style={{
                  backgroundColor: 'var(--color-danger-bg, #FFEBEE)',
                  color: 'var(--color-danger, #D32F2F)',
                  border: '1px solid #EF9A9A',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                }}
              >
                {errorLocal}
              </div>
            )}

            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #DFE3E8',
                padding: '1rem',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1rem',
              }}
            >
              <div>
                <label
                  htmlFor="rol-nombre"
                  style={{
                    display: 'block',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    marginBottom: '0.35rem',
                    color: 'var(--color-text-dark, #2B2B2B)',
                  }}
                >
                  Nombre del Rol *
                </label>
                <input
                  id="rol-nombre"
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej: Coordinador Logístico"
                  style={{
                    width: '100%',
                    padding: '0.55rem 0.75rem',
                    border: '1px solid #CCD2D9',
                    fontSize: '0.875rem',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="rol-codigo"
                  style={{
                    display: 'block',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    marginBottom: '0.35rem',
                    color: 'var(--color-text-dark, #2B2B2B)',
                  }}
                >
                  Código (Opcional)
                </label>
                <input
                  id="rol-codigo"
                  type="text"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  placeholder="Se genera automáticamente si se omite"
                  style={{
                    width: '100%',
                    padding: '0.55rem 0.75rem',
                    border: '1px solid #CCD2D9',
                    fontSize: '0.875rem',
                  }}
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.6rem',
                    cursor: 'pointer',
                    padding: '0.65rem 0.75rem',
                    backgroundColor: '#F8F9FA',
                    border: '1px solid #DFE3E8',
                  }}
                >
                  <input
                    id="rol-es-global"
                    type="checkbox"
                    checked={esGlobal}
                    onChange={(e) => setEsGlobal(e.target.checked)}
                    style={{ marginTop: '0.2rem', accentColor: 'var(--color-primary-teal, #1B6F7D)' }}
                  />
                  <div>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.8125rem',
                        fontWeight: 700,
                        color: 'var(--color-text-dark, #2B2B2B)',
                      }}
                    >
                      Rol global (acceso comunal a todos los cuadrantes)
                    </span>
                    <span style={{ fontSize: '0.75rem', color: '#5F676E' }}>
                      Los funcionarios con este rol no tendrán un cuadrante específico asignado y verán todos los cuadrantes por defecto.
                    </span>
                  </div>
                </label>
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label
                  htmlFor="rol-descripcion"
                  style={{
                    display: 'block',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    marginBottom: '0.35rem',
                    color: 'var(--color-text-dark, #2B2B2B)',
                  }}
                >
                  Descripción
                </label>
                <textarea
                  id="rol-descripcion"
                  rows={2}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Responsabilidades principales de este perfil..."
                  style={{
                    width: '100%',
                    padding: '0.55rem 0.75rem',
                    border: '1px solid #CCD2D9',
                    fontSize: '0.875rem',
                    resize: 'vertical',
                  }}
                />
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #DFE3E8',
                padding: '1rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.75rem',
                }}
              >
                <Heading as="h3" variant="h4" color="teal" noMargin>
                  Permisos Iniciales ({permisoIds.length} seleccionados)
                </Heading>
                <span
                  style={{
                    backgroundColor: accesoAppTerreno ? '#E3F2FD' : '#F5F5F5',
                    color: accesoAppTerreno ? '#1565C0' : '#455A64',
                    border: `1px solid ${accesoAppTerreno ? '#90CAF9' : '#CFD8DC'}`,
                    padding: '0.2rem 0.5rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                  }}
                >
                  {accesoAppTerreno ? 'Acceso App Terreno' : 'Solo Plataforma Web'}
                </span>
              </div>

              {cargandoCatalogo ? (
                <p style={{ fontSize: '0.875rem', color: '#5F676E' }}>
                  Cargando catálogo de permisos...
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {Object.entries(modulos).map(([modulo, items]) => {
                    const todosMarcados = items.every((i) => seleccionadosSet.has(i.id));
                    return (
                      <div
                        key={modulo}
                        style={{
                          border: '1px solid #DFE3E8',
                          padding: '0.75rem',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '0.5rem',
                          }}
                        >
                          <strong
                            style={{
                              fontSize: '0.8125rem',
                              color: 'var(--color-primary-teal-dark, #14505A)',
                              textTransform: 'uppercase',
                            }}
                          >
                            {modulo}
                          </strong>
                          <button
                            type="button"
                            onClick={() => toggleModulo(items)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--color-primary-teal, #1B6F7D)',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {todosMarcados ? 'Desmarcar módulo' : 'Marcar todo'}
                          </button>
                        </div>

                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                            gap: '0.4rem',
                          }}
                        >
                          {items.map((perm) => {
                            const marcado = seleccionadosSet.has(perm.id);
                            const padresImplicantes = implicadoPor.get(perm.id) ?? [];
                            const esImplicado = padresImplicantes.length > 0;
                            return (
                              <label
                                key={perm.id}
                                style={{
                                  display: 'flex',
                                  alignItems: 'flex-start',
                                  gap: '0.45rem',
                                  padding: '0.35rem',
                                  backgroundColor: marcado ? '#E0F2F1' : '#F8FAFC',
                                  border: `1px solid ${marcado ? '#1B6F7D' : '#E2E8F0'}`,
                                  cursor: esImplicado ? 'not-allowed' : 'pointer',
                                  fontSize: '0.8125rem',
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={marcado}
                                  disabled={esImplicado}
                                  onChange={() => togglePermiso(perm.id)}
                                  style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
                                />
                                {marcado ? (
                                  <CheckSquare
                                    size={16}
                                    color="#1B6F7D"
                                    style={{ flexShrink: 0, marginTop: '2px' }}
                                  />
                                ) : (
                                  <Square
                                    size={16}
                                    color="#64748B"
                                    style={{ flexShrink: 0, marginTop: '2px' }}
                                  />
                                )}
                                <span>
                                  <span style={{ display: 'block', fontWeight: 600 }}>
                                    {perm.nombre}
                                  </span>
                                  <span
                                    style={{
                                      display: 'block',
                                      fontSize: '0.7rem',
                                      color: '#5F676E',
                                    }}
                                  >
                                    {perm.codigo}
                                  </span>
                                  {esImplicado && (
                                    <span
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'flex-start',
                                        gap: '4px',
                                        fontSize: '0.6875rem',
                                        color: '#14505A',
                                        fontWeight: 600,
                                        marginTop: '2px',
                                      }}
                                    >
                                      <Lock
                                        size={12}
                                        aria-hidden="true"
                                        style={{ flexShrink: 0, marginTop: '2px' }}
                                      />
                                      <span>Incluido por: {padresImplicantes.join(', ')}</span>
                                    </span>
                                  )}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              padding: '0.9rem 1.25rem',
              borderTop: '1px solid #DFE3E8',
              backgroundColor: '#FFFFFF',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.75rem',
            }}
          >
            <Button type="button" variant="outline" onClick={onCerrar} disabled={guardando}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={guardando}>
              <Plus size={16} aria-hidden="true" />
              {guardando ? 'Creando Rol...' : 'Crear Rol'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
