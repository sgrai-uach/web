'use client';

import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Power, Search, Trash2 } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import CuadranteFormModal from './CuadranteFormModal';
import {
  crearSwatchTexturaSvgHtml,
  TEXTURAS_CUADRANTE_CONFIG,
} from '@/lib/maps/cuadrantePatterns';
import type {
  ActualizarCuadrantePayload,
  CrearCuadrantePayload,
  CuadranteConfigItem,
} from '@/types/sistema';

interface CuadrantesPanelProps {
  cuadrantes: CuadranteConfigItem[];
  cargando: boolean;
  puedeEditar: boolean;
  onCrear: (payload: CrearCuadrantePayload) => Promise<boolean>;
  onActualizar: (id: string, payload: ActualizarCuadrantePayload) => Promise<boolean>;
  onEliminar: (id: string) => Promise<boolean>;
}

export default function CuadrantesPanel({
  cuadrantes,
  cargando,
  puedeEditar,
  onCrear,
  onActualizar,
  onEliminar,
}: CuadrantesPanelProps) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<'TODOS' | 'ACTIVOS' | 'INACTIVOS'>('TODOS');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<CuadranteConfigItem | null>(null);
  const [confirmarEliminar, setConfirmarEliminar] = useState<CuadranteConfigItem | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cuadrantesFiltrados = useMemo(() => {
    return cuadrantes.filter((c) => {
      if (filtroEstado === 'ACTIVOS' && !c.activo) return false;
      if (filtroEstado === 'INACTIVOS' && c.activo) return false;
      if (busqueda.trim()) {
        const q = busqueda.toLowerCase().trim();
        const matchNombre = c.nombre.toLowerCase().includes(q);
        const matchCodigo = c.codigo.toLowerCase().includes(q);
        const matchDir = c.direccion?.toLowerCase().includes(q) || false;
        if (!matchNombre && !matchCodigo && !matchDir) return false;
      }
      return true;
    });
  }, [cuadrantes, busqueda, filtroEstado]);

  const abrirCrear = () => {
    setEditando(null);
    setModalAbierto(true);
  };

  const abrirEditar = (item: CuadranteConfigItem) => {
    setEditando(item);
    setModalAbierto(true);
  };

  const handleConfirmarEliminar = async () => {
    if (!confirmarEliminar) return;
    setEliminando(true);
    const ok = await onEliminar(confirmarEliminar.id);
    setEliminando(false);
    if (ok) {
      setConfirmarEliminar(null);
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
          Cuadrantes Territoriales ({cuadrantesFiltrados.length})
        </Heading>

        {puedeEditar && (
          <Button type="button" variant="primary" size="sm" onClick={abrirCrear}>
            <Plus size={16} aria-hidden="true" />
            Nuevo Cuadrante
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
            placeholder="Buscar cuadrante por nombre, código o sector..."
            aria-label="Buscar cuadrante"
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
              <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Color / Textura</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Código</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Nombre</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Delimitación</th>
              <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Estado</th>
              {puedeEditar && (
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, textAlign: 'right' }}>
                  Acciones
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {cargando && cuadrantes.length === 0 ? (
              <tr>
                <td colSpan={puedeEditar ? 6 : 5} style={{ padding: '1.5rem', color: '#5F676E' }}>
                  Cargando cuadrantes...
                </td>
              </tr>
            ) : cuadrantesFiltrados.length === 0 ? (
              <tr>
                <td colSpan={puedeEditar ? 6 : 5} style={{ padding: '1.5rem', color: '#5F676E' }}>
                  No se encontraron cuadrantes con los criterios seleccionados.
                </td>
              </tr>
            ) : (
              cuadrantesFiltrados.map((item) => {
                const texturaCfg = TEXTURAS_CUADRANTE_CONFIG[item.textura];
                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid #ECEFF3' }}>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span
                          dangerouslySetInnerHTML={{
                            __html: crearSwatchTexturaSvgHtml(item.color, item.textura, 20),
                          }}
                        />
                        <span style={{ fontSize: '0.75rem', color: '#5F676E' }}>
                          {texturaCfg?.etiqueta ?? item.textura}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: 600 }}>
                      {item.codigo}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <div style={{ fontWeight: 600 }}>{item.nombre}</div>
                      {item.direccion && (
                        <div style={{ fontSize: '0.75rem', color: '#5F676E' }}>{item.direccion}</div>
                      )}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      {item.coordenadas.length >= 4 ? (
                        <Chip variant="info" size="sm">
                          {item.coordenadas.length} coordenadas
                        </Chip>
                      ) : (
                        <Chip variant="warning" size="sm">
                          Sin delimitar
                        </Chip>
                      )}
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
                            onClick={() => setConfirmarEliminar(item)}
                            aria-label={`Eliminar ${item.nombre}`}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {modalAbierto && (
        <CuadranteFormModal
          key={editando?.id ?? 'nuevo-cuadrante'}
          editando={editando}
          otrosCuadrantes={cuadrantes}
          onClose={() => {
            setModalAbierto(false);
            setEditando(null);
          }}
          onCrear={onCrear}
          onActualizar={onActualizar}
        />
      )}

      {confirmarEliminar && (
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
          role="dialog"
          aria-modal="true"
        >
          <div
            style={{
              width: '100%',
              maxWidth: '440px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #3B3F45',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}
          >
            <Heading as="h3" variant="h4" color="charcoal-dark" noMargin>
              Confirmar eliminación
            </Heading>
            <p style={{ margin: 0, fontSize: '0.875rem', color: '#3B3F45' }}>
              ¿Está seguro de eliminar el cuadrante <strong>{confirmarEliminar.nombre}</strong> (
              <code>{confirmarEliminar.codigo}</code>)?
              {confirmarEliminar.totalReferencias > 0 && (
                <>
                  {' '}
                  Este cuadrante tiene <strong>{confirmarEliminar.totalReferencias}</strong>{' '}
                  registro(s) asociado(s), por lo que el sistema bloqueará su eliminación física y
                  deberá desactivarlo en su lugar.
                </>
              )}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmarEliminar(null)}
                disabled={eliminando}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleConfirmarEliminar}
                disabled={eliminando}
              >
                {eliminando ? 'Eliminando...' : 'Eliminar Cuadrante'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
