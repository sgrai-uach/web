'use client';

import React, { useState, useRef, useEffect } from 'react';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import { formatearRutVisual } from '@/lib/validations/rut';
import {
  Save,
  HardHat,
  Search,
  UserCheck,
  Users,
  Wrench,
  Trash2,
  Plus,
  AlertTriangle,
  AlertCircle,
} from 'lucide-react';
import type { CuadrillaItem } from '@/types/cuadrilla';
import { useCuadrillaEditForm } from '@/hooks/useCuadrillaEditForm';
import { Modal, ModalAlertBox, ModalFooterActions, ModalSectionCard } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import {
  construirTextoBusquedaRecurso,
  obtenerIdentificadorTecnicoRecurso,
} from '@/lib/utils/recursoSearch';

interface CuadrillaEditarModalProps {
  isOpen: boolean;
  cuadrilla: CuadrillaItem | null;
  onCerrar: () => void;
  onGuardadoExitoso: (cuadrillaActualizada: CuadrillaItem) => void;
}

export default function CuadrillaEditarModal({
  isOpen,
  cuadrilla,
  onCerrar,
  onGuardadoExitoso,
}: CuadrillaEditarModalProps) {
  const {
    nombre,
    setNombre,
    cuadranteId,
    setCuadranteId,
    delegadoSeleccionado,
    setDelegadoSeleccionado,
    recursosSeleccionados,
    trabajadoresSeleccionados,
    cuadrantes,
    candidatosDelegados,
    personalDisponible,
    recursosDisponibles,
    cargandoCatalogos,
    guardando,
    errores,
    errorGeneral,
    estaEnMision,
    agregarTrabajador,
    removerTrabajador,
    agregarRecurso,
    removerRecurso,
    cambiarCantidadRecurso,
    handleSubmit,
  } = useCuadrillaEditForm({
    cuadrilla,
    onGuardadoExitoso,
    onCerrar,
  });

  // Estados locales para los selectores de adición
  const [busquedaDelegado, setBusquedaDelegado] = useState('');
  const [desplegableDelegadoAbierto, setDesplegableDelegadoAbierto] = useState(false);
  const delegadoDropdownRef = useRef<HTMLDivElement>(null);

  const [trabajadorSeleccionadoId, setTrabajadorSeleccionadoId] = useState('');
  const [recursoSeleccionadoId, setRecursoSeleccionadoId] = useState('');
  const [cantidadRecurso, setCantidadRecurso] = useState<number>(1);

  // Cerrar dropdown de delegado al hacer clic afuera
  useEffect(() => {
    function handleClickAfuera(e: MouseEvent) {
      if (
        delegadoDropdownRef.current &&
        !delegadoDropdownRef.current.contains(e.target as Node)
      ) {
        setDesplegableDelegadoAbierto(false);
      }
    }
    document.addEventListener('mousedown', handleClickAfuera);
    return () => document.removeEventListener('mousedown', handleClickAfuera);
  }, []);

  if (!isOpen || !cuadrilla) return null;

  // Filtrar candidatos a delegado según búsqueda
  const candidatosFiltrados = candidatosDelegados.filter((c) => {
    if (!busquedaDelegado.trim()) return true;
    const q = busquedaDelegado.toLowerCase().trim();
    const qSinPuntos = q.replace(/\./g, '');
    return (
      c.nombreCompleto.toLowerCase().includes(q) ||
      c.rut.toLowerCase().includes(q) ||
      c.rut.replace(/\./g, '').toLowerCase().includes(qSinPuntos) ||
      c.rolNombre.toLowerCase().includes(q)
    );
  });

  // Filtrar trabajadores disponibles no seleccionados aún y que no sean el delegado (Norma ICS)
  const idsTrabajadoresAsignados = new Set(trabajadoresSeleccionados.map((t) => t.personalId));
  const personalAptoParaAgregar = personalDisponible.filter(
    (p) => !idsTrabajadoresAsignados.has(p.id) && p.usuarioId !== delegadoSeleccionado?.id
  );

  // Recurso actualmente seleccionado en el dropdown
  const recursoSeleccionadoObj = recursosDisponibles.find((r) => r.id === recursoSeleccionadoId);

  const handleAgregarTrabajadorClick = () => {
    if (!trabajadorSeleccionadoId) return;
    const funcionario = personalDisponible.find((p) => p.id === trabajadorSeleccionadoId);
    if (funcionario) {
      agregarTrabajador(funcionario);
      setTrabajadorSeleccionadoId('');
    }
  };

  const handleAgregarRecursoClick = () => {
    if (!recursoSeleccionadoId || !recursoSeleccionadoObj) return;
    agregarRecurso(recursoSeleccionadoObj, cantidadRecurso);
    setRecursoSeleccionadoId('');
    setCantidadRecurso(1);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCerrar}
      size="lg"
      bodySurface="light"
      icon={<HardHat size={20} />}
      title="Editar Cuadrilla Operativa y Dotación"
      subtitle="Actualización de responsables, maquinaria y funcionarios asignados"
      titleId="modal-title"
      loading={cargandoCatalogos}
      loadingText="Cargando dotación, catálogo de personal y recursos disponibles..."
      busy={guardando}
      closeButtonLabel="Cerrar modal"
      footerActions={
        <ModalFooterActions>
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onCerrar}
            disabled={guardando}
          >
            Cancelar
          </Button>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleSubmit}
            loading={guardando}
            disabled={guardando || estaEnMision || cargandoCatalogos}
            icon={<Save size={16} />}
          >
            {guardando ? 'Guardando Cambios...' : 'Guardar Cambios'}
          </Button>
        </ModalFooterActions>
      }
    >
      {/* Bloqueo si está en misión */}
      {estaEnMision && (
        <ModalAlertBox
          variant="warning"
          icon={<AlertTriangle size={20} aria-hidden="true" />}
          title="Modificación Bloqueada (409 Conflict)"
        >
          La cuadrilla se encuentra actualmente en misión activa en terreno ({formatearEstado(cuadrilla.estado)}). Para preservar la integridad de las faenas operativas, no se permite modificar su dotación hasta que sea liberada.
        </ModalAlertBox>
      )}

      {/* Error general */}
      {errorGeneral && (
        <ModalAlertBox
          variant="danger"
          icon={<AlertCircle size={18} aria-hidden="true" />}
        >
          {errorGeneral}
        </ModalAlertBox>
      )}

          {/* SECCIÓN 1: DATOS GENERALES */}
          <ModalSectionCard title="1. Datos de Identificación y Jurisdicción">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <Input
                id="cuadrilla-nombre"
                label="Nombre de la Cuadrilla"
                requiredIndicator
                type="text"
                value={nombre}
                disabled={estaEnMision || guardando}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Cuadrilla Vías y Despeje Urbano"
                error={errores.nombre}
              />

              <Select
                id="cuadrilla-cuadrante"
                label="Cuadrante Base"
                requiredIndicator
                searchable
                searchPlaceholder="Buscar cuadrante..."
                value={cuadranteId}
                disabled={estaEnMision || guardando}
                onChange={(e) => setCuadranteId(e.target.value)}
                error={errores.cuadranteId}
                options={[
                  { value: '', label: 'Seleccione un cuadrante' },
                  ...cuadrantes.map((d) => ({ value: d.id, label: d.nombre })),
                ]}
              />
            </div>
          </ModalSectionCard>

          {/* SECCIÓN 2: DELEGADO RESPONSABLE */}
          <ModalSectionCard title="2. Delegado Responsable de Cuadrilla">

            {delegadoSeleccionado ? (
              <div
                style={{
                  border: '1px solid var(--border-color-neutral)',
                  padding: '14px 16px',
                  backgroundColor: 'var(--color-bg-light)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      backgroundColor: 'var(--color-primary-teal)',
                      color: 'var(--color-white)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                    }}
                  >
                    <UserCheck size={18} />
                  </div>
                  <div>
                    <span style={{ fontWeight: 700, fontSize: '13px', display: 'block', color: 'var(--color-text-dark)' }}>
                      {delegadoSeleccionado.nombreCompleto}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                      {delegadoSeleccionado.email} {delegadoSeleccionado.rut && `• RUT: ${formatearRutVisual(delegadoSeleccionado.rut)}`}
                    </span>
                  </div>
                </div>

                {!estaEnMision && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setDelegadoSeleccionado(null);
                      setDesplegableDelegadoAbierto(true);
                    }}
                  >
                    Reasignar Delegado
                  </Button>
                )}
              </div>
            ) : (
              <div ref={delegadoDropdownRef} style={{ position: 'relative' }}>
                <Input
                  type="text"
                  placeholder="Buscar brigadista por nombre o RUT..."
                  aria-label="Buscar brigadista por nombre o RUT"
                  value={busquedaDelegado}
                  onFocus={() => setDesplegableDelegadoAbierto(true)}
                  onChange={(e) => {
                    setBusquedaDelegado(e.target.value);
                    setDesplegableDelegadoAbierto(true);
                  }}
                  error={errores.usuarioDelegadoId}
                  leftIcon={<Search size={16} />}
                />

                {/* Dropdown flotante de candidatos */}
                {desplegableDelegadoAbierto && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      maxHeight: '200px',
                      overflowY: 'auto',
                      backgroundColor: 'var(--color-white)',
                      border: '1px solid var(--border-color-neutral-dark)',
                      zIndex: 'var(--z-dropdown, 500)',
                      boxShadow: 'var(--shadow-md)',
                    }}
                  >
                    {candidatosFiltrados.length > 0 ? (
                      candidatosFiltrados.map((c) => (
                        <div
                          key={c.id}
                          onClick={() => {
                            setDelegadoSeleccionado(c);
                            setDesplegableDelegadoAbierto(false);
                            setBusquedaDelegado('');
                          }}
                          style={{
                            padding: '10px 14px',
                            cursor: 'pointer',
                            borderBottom: '1px solid var(--border-color-neutral)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-bg-light)')}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-white)')}
                        >
                          <div>
                            <span style={{ fontWeight: 600, fontSize: '13px', display: 'block' }}>
                              {c.nombreCompleto}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                              RUT: {formatearRutVisual(c.rut)} • {c.cuadranteNombre || 'Sin cuadrante'}
                            </span>
                          </div>
                          <span
                            style={{
                              fontSize: '11px',
                              backgroundColor: '#E8F5E9',
                              color: '#2E7D32',
                              padding: '2px 6px',
                              fontWeight: 600,
                            }}
                          >
                            {c.rolNombre}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: '12px', fontSize: '13px', color: 'var(--color-text-muted)', textAlign: 'center' }}>
                        No se encontraron brigadistas disponibles
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            {errores.usuarioDelegadoId && (
              <span style={{ fontSize: '11px', color: 'var(--color-danger)', marginTop: '-8px', display: 'block' }}>
                {errores.usuarioDelegadoId}
              </span>
            )}
          </ModalSectionCard>

          {/* SECCIÓN 3: TRABAJADORES OPERATIVOS (cuadrilla_personal) */}
          <ModalSectionCard
            title="3. Dotación de Trabajadores"
            icon={<Users size={16} aria-hidden="true" />}
            badge={trabajadoresSeleccionados.length}
          >

            {/* Selector de adición de trabajadores */}
            {!estaEnMision && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Select
                    searchable
                    searchPlaceholder="Buscar funcionario por nombre o RUT..."
                    value={trabajadorSeleccionadoId}
                    onChange={(e) => setTrabajadorSeleccionadoId(e.target.value)}
                    aria-label="Seleccionar personal operativo disponible"
                    options={[
                      { value: '', label: 'Seleccionar funcionario operativo disponible...' },
                      ...personalAptoParaAgregar.map((p) => ({
                        value: p.id,
                        label: p.nombre,
                        description: `${p.cargo || 'Operario'} (${p.especialidad || 'General'})${p.rut ? ` · ${formatearRutVisual(p.rut)}` : ''}`,
                        searchText: [p.rut, p.cargo, p.especialidad].filter(Boolean).join(' '),
                      })),
                    ]}
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleAgregarTrabajadorClick}
                  disabled={!trabajadorSeleccionadoId}
                  icon={<Plus size={14} />}
                >
                  Añadir
                </Button>
              </div>
            )}

            {/* Lista de trabajadores asignados */}
            <div
              style={{
                border: '1px solid var(--border-color-neutral)',
                backgroundColor: 'var(--color-bg-light)',
                maxHeight: '180px',
                overflowY: 'auto',
              }}
            >
              {trabajadoresSeleccionados.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {trabajadoresSeleccionados.map((t) => (
                    <div
                      key={t.personalId}
                      style={{
                        padding: '10px 14px',
                        borderBottom: '1px solid var(--border-color-neutral)',
                        backgroundColor: 'var(--color-white)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <span style={{ fontWeight: 600, fontSize: '13px', display: 'block' }}>
                          {t.nombre}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                          {t.cargo || 'Operario'} {t.especialidad && `• ${t.especialidad}`} {t.rut && `• RUT: ${formatearRutVisual(t.rut)}`}
                        </span>
                      </div>
                      {!estaEnMision && (
                        <button
                          type="button"
                          onClick={() => removerTrabajador(t.personalId)}
                          aria-label={`Remover a ${t.nombre}`}
                          title="Remover de la cuadrilla"
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--color-danger, #D32F2F)',
                            padding: '4px',
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '16px', fontSize: '13px', color: 'var(--color-text-muted)', textAlign: 'center', fontStyle: 'italic' }}>
                  No hay trabajadores asignados a esta cuadrilla. Seleccione funcionarios de la lista superior.
                </div>
              )}
            </div>
            {errores.trabajadores && (
              <span style={{ fontSize: '11px', color: 'var(--color-danger)' }}>
                {errores.trabajadores}
              </span>
            )}
          </ModalSectionCard>

          {/* SECCIÓN 4: RECURSOS Y VEHÍCULOS (cuadrilla_recurso) */}
          <ModalSectionCard
            title="4. Recursos Materiales y Vehículos"
            icon={<Wrench size={16} aria-hidden="true" />}
            badge={recursosSeleccionados.length}
          >

            {/* Selector de adición de recursos */}
            {!estaEnMision && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Select
                    searchable
                    clearable
                    searchPlaceholder="Buscar recurso por nombre, patente, serie o marca..."
                    value={recursoSeleccionadoId}
                    onChange={(e) => {
                      setRecursoSeleccionadoId(e.target.value);
                      setCantidadRecurso(1);
                    }}
                    aria-label="Seleccionar recurso o vehículo disponible"
                    options={[
                      { value: '', label: 'Seleccionar recurso del inventario municipal...' },
                      ...recursosDisponibles.map((r) => {
                        const idTecnico = obtenerIdentificadorTecnicoRecurso(r);
                        const baseDesc = r.esIndividual
                          ? 'Vehículo / Activo 1 unidad'
                          : `Stock Disp: ${r.cantidadDisponible ?? r.cantidadInventario}`;
                        return {
                          value: r.id,
                          label: r.nombre,
                          description: [idTecnico, baseDesc].filter(Boolean).join(' · '),
                          badges: r.esIndividual
                            ? [{ label: 'Individual', tone: 'info' as const }]
                            : [{ label: `Disp: ${r.cantidadDisponible ?? r.cantidadInventario}`, tone: 'neutral' as const }],
                          searchText: construirTextoBusquedaRecurso(r),
                        };
                      }),
                    ]}
                  />
                </div>

                {/* Cantidad si no es individual */}
                {recursoSeleccionadoObj && !recursoSeleccionadoObj.esIndividual && (
                  <Input
                    type="number"
                    min={1}
                    max={recursoSeleccionadoObj.cantidadInventario || 99}
                    value={cantidadRecurso}
                    onChange={(e) => setCantidadRecurso(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    style={{ width: '70px' }}
                    title="Cantidad a asignar"
                    aria-label="Cantidad a asignar"
                  />
                )}

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleAgregarRecursoClick}
                  disabled={!recursoSeleccionadoId}
                  icon={<Plus size={14} />}
                >
                  Añadir
                </Button>
              </div>
            )}

            {/* Lista de recursos asignados */}
            <div
              style={{
                border: '1px solid var(--border-color-neutral)',
                backgroundColor: 'var(--color-bg-light)',
                maxHeight: '180px',
                overflowY: 'auto',
              }}
            >
              {recursosSeleccionados.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {recursosSeleccionados.map((r) => (
                    <div
                      key={r.recursoId}
                      style={{
                        padding: '10px 14px',
                        borderBottom: '1px solid var(--border-color-neutral)',
                        backgroundColor: 'var(--color-white)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <span style={{ fontWeight: 600, fontSize: '13px', display: 'block' }}>
                          {r.nombre}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                          {r.esIndividual ? 'Activo Individual / Vehículo' : 'Insumo Logístico / Herramienta'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {r.esIndividual ? (
                          <Chip variant="neutral" size="sm">
                            1 unidad
                          </Chip>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Cant:</span>
                            <Input
                              type="number"
                              min={1}
                              max={r.maxDisponible || undefined}
                              disabled={estaEnMision}
                              value={r.cantidad}
                              aria-label={`Cantidad para ${r.nombre}`}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10) || 1;
                                const finalVal = r.maxDisponible ? Math.min(val, r.maxDisponible) : val;
                                cambiarCantidadRecurso(
                                  r.recursoId,
                                  Math.max(1, finalVal)
                                );
                              }}
                              style={{ width: '64px' }}
                            />
                            {r.maxDisponible !== undefined && (
                              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                                / {r.maxDisponible}
                              </span>
                            )}
                          </div>
                        )}

                        {!estaEnMision && (
                          <button
                            type="button"
                            onClick={() => removerRecurso(r.recursoId)}
                            aria-label={`Remover recurso ${r.nombre}`}
                            title="Remover de la cuadrilla"
                            style={{
                              background: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              color: 'var(--color-danger, #D32F2F)',
                              padding: '4px',
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '16px', fontSize: '13px', color: 'var(--color-text-muted)', textAlign: 'center', fontStyle: 'italic' }}>
                  No hay recursos ni vehículos asignados a esta cuadrilla.
                </div>
              )}
            </div>
            {errores.recursos && (
              <span style={{ fontSize: '11px', color: 'var(--color-danger)' }}>
                {errores.recursos}
              </span>
            )}
          </ModalSectionCard>
    </Modal>
  );
}
