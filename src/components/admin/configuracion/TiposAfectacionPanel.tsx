'use client';

import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Power, Search, Trash2, X } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import type {
  ActualizarTipoAfectacionPayload,
  CrearTipoAfectacionPayload,
  TipoAfectacionConfigItem,
} from '@/types/sistema';

interface TiposAfectacionPanelProps {
  tipos: TipoAfectacionConfigItem[];
  cargando: boolean;
  puedeEditar: boolean;
  onCrear: (payload: CrearTipoAfectacionPayload) => Promise<boolean>;
  onActualizar: (id: string, payload: ActualizarTipoAfectacionPayload) => Promise<boolean>;
  onEliminar: (id: string) => Promise<boolean>;
}

export default function TiposAfectacionPanel({
  tipos,
  cargando,
  puedeEditar,
  onCrear,
  onActualizar,
  onEliminar,
}: TiposAfectacionPanelProps) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<'TODOS' | 'ACTIVOS' | 'INACTIVOS'>('TODOS');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<TipoAfectacionConfigItem | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [guardando, setGuardando] = useState(false);

  const tiposFiltrados = useMemo(() => {
    return tipos.filter((t) => {
      if (filtroEstado === 'ACTIVOS' && !t.activo) return false;
      if (filtroEstado === 'INACTIVOS' && t.activo) return false;
      if (busqueda.trim()) {
        const q = busqueda.toLowerCase().trim();
        const matchNombre = t.nombre.toLowerCase().includes(q);
        const matchDesc = t.descripcion?.toLowerCase().includes(q) || false;
        if (!matchNombre && !matchDesc) return false;
      }
      return true;
    });
  }, [tipos, busqueda, filtroEstado]);

  const abrirCrear = () => {
    setEditando(null);
    setNombre('');
    setDescripcion('');
    setModalAbierto(true);
  };

  const abrirEditar = (item: TipoAfectacionConfigItem) => {
    setEditando(item);
    setNombre(item.nombre);
    setDescripcion(item.descripcion ?? '');
    setModalAbierto(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nombre.trim().length < 2) return;
    setGuardando(true);
    let ok = false;
    if (editando) {
      ok = await onActualizar(editando.id, {
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || null,
      });
    } else {
      ok = await onCrear({
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || null,
        activo: true,
      });
    }
    setGuardando(false);
    if (ok) {
      setModalAbierto(false);
      setEditando(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <Heading as="h2" variant="h3" color="teal" noMargin>
          Catálogo de Tipos de Afectación ({tiposFiltrados.length})
        </Heading>

        {puedeEditar && (
          <Button type="button" variant="primary" size="sm" onClick={abrirCrear}>
            <Plus size={16} aria-hidden="true" />
            Nuevo Tipo de Afectación
          </Button>
        )}
      </div>

      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #DFE3E8',
          padding: '0.9rem 1rem',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '400px' }}>
          <Search
            size={16}
            color="#5F676E"
            style={{ position: 'absolute', left: '0.7rem', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar tipo de afectación..."
            aria-label="Buscar tipo de afectación"
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem 0.5rem 2.1rem',
              border: '1px solid #CCD2D9',
              fontSize: '0.875rem',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {(['TODOS', 'ACTIVOS', 'INACTIVOS'] as const).map((est) => (
            <Button
              key={est}
              type="button"
              size="sm"
              variant={filtroEstado === est ? 'primary' : 'outline'}
              onClick={() => setFiltroEstado(est)}
            >
              {est === 'TODOS' ? 'Todos' : est === 'ACTIVOS' ? 'Activos' : 'Inactivos'}
            </Button>
          ))}
        </div>
      </div>

      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #DFE3E8',
          overflowX: 'auto',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
          <thead>
            <tr
              style={{
                backgroundColor: 'var(--color-bg-light, #ECEFF3)',
                borderBottom: '1px solid #DFE3E8',
                textAlign: 'left',
              }}
            >
              <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Nombre</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Descripción</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Estado</th>
              {puedeEditar && (
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, textAlign: 'right' }}>
                  Acciones
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {cargando && tipos.length === 0 ? (
              <tr>
                <td colSpan={puedeEditar ? 4 : 3} style={{ padding: '1.5rem', color: '#5F676E' }}>
                  Cargando tipos de afectación...
                </td>
              </tr>
            ) : tiposFiltrados.length === 0 ? (
              <tr>
                <td colSpan={puedeEditar ? 4 : 3} style={{ padding: '1.5rem', color: '#5F676E' }}>
                  No se encontraron tipos de afectación con los criterios seleccionados.
                </td>
              </tr>
            ) : (
              tiposFiltrados.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #ECEFF3' }}>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{item.nombre}</td>
                  <td style={{ padding: '0.75rem 1rem', color: '#5F676E' }}>
                    {item.descripcion || '—'}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <Chip variant={item.activo ? 'success' : 'neutral'} size="sm">
                      {item.activo ? 'Activo' : 'Inactivo'}
                    </Chip>
                  </td>
                  {puedeEditar && (
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => abrirEditar(item)}
                          aria-label={`Editar ${item.nombre}`}
                        >
                          <Edit3 size={14} aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onActualizar(item.id, { activo: !item.activo })}
                          aria-label={item.activo ? `Desactivar ${item.nombre}` : `Activar ${item.nombre}`}
                          title={item.activo ? 'Desactivar' : 'Activar'}
                        >
                          <Power size={14} aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => onEliminar(item.id)}
                          aria-label={`Eliminar ${item.nombre}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalAbierto && (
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
            if (e.target === e.currentTarget && !guardando) setModalAbierto(false);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div
            style={{
              width: '100%',
              maxWidth: '480px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #DFE3E8',
            }}
          >
            <div
              style={{
                backgroundColor: 'var(--color-primary-teal-dark, #14505A)',
                color: '#FFFFFF',
                padding: '0.9rem 1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Heading as="h3" variant="h4" color="white" noMargin>
                {editando ? 'Editar Tipo de Afectación' : 'Nuevo Tipo de Afectación'}
              </Heading>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setModalAbierto(false)}
                disabled={guardando}
                aria-label="Cerrar"
                style={{ color: '#FFFFFF' }}
              >
                <X size={18} aria-hidden="true" />
              </Button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ padding: '1.25rem', display: 'grid', gap: '1rem' }}>
                <div>
                  <label
                    htmlFor="tipo-afectacion-nombre"
                    style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, marginBottom: '0.35rem' }}
                  >
                    Nombre *
                  </label>
                  <input
                    id="tipo-afectacion-nombre"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej: Marejada"
                    style={{ width: '100%', padding: '0.55rem 0.75rem', border: '1px solid #CCD2D9', fontSize: '0.875rem' }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="tipo-afectacion-desc"
                    style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, marginBottom: '0.35rem' }}
                  >
                    Descripción
                  </label>
                  <textarea
                    id="tipo-afectacion-desc"
                    rows={3}
                    maxLength={500}
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    placeholder="Descripción del tipo de afectación..."
                    style={{ width: '100%', padding: '0.55rem 0.75rem', border: '1px solid #CCD2D9', fontSize: '0.875rem' }}
                  />
                </div>
              </div>

              <div
                style={{
                  padding: '0.9rem 1.25rem',
                  borderTop: '1px solid #DFE3E8',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.75rem',
                }}
              >
                <Button type="button" variant="outline" onClick={() => setModalAbierto(false)} disabled={guardando}>
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" disabled={guardando}>
                  {guardando ? 'Guardando...' : editando ? 'Guardar Cambios' : 'Crear Tipo'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
