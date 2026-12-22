'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import CuadrantePolygonEditorMap from './CuadrantePolygonEditorMap';
import {
  COLORES_CUADRANTE_PRESETS,
  crearSwatchTexturaSvgHtml,
  TEXTURAS_CUADRANTE,
  TEXTURAS_CUADRANTE_CONFIG,
  tieneAutoInterseccion,
  type TexturaCuadrante,
} from '@/lib/maps/cuadrantePatterns';
import type {
  ActualizarCuadrantePayload,
  CoordenadaPinCuadrante,
  CrearCuadrantePayload,
  CuadranteConfigItem,
} from '@/types/sistema';
import type { CuadranteLimiteItem } from '@/types/mapaIntegral';

interface CuadranteFormModalProps {
  editando: CuadranteConfigItem | null;
  otrosCuadrantes: CuadranteConfigItem[];
  onClose: () => void;
  onCrear: (payload: CrearCuadrantePayload) => Promise<boolean>;
  onActualizar: (id: string, payload: ActualizarCuadrantePayload) => Promise<boolean>;
}

function sugerirCodigoDesdeNombre(nombre: string): string {
  const limpio = nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/^CUADRANTE\s+/i, '')
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!limpio) return '';
  return limpio.startsWith('CUA_') ? limpio.slice(0, 50) : `CUA_${limpio}`.slice(0, 50);
}

export default function CuadranteFormModal({
  editando,
  otrosCuadrantes,
  onClose,
  onCrear,
  onActualizar,
}: CuadranteFormModalProps) {
  const [nombre, setNombre] = useState(editando?.nombre ?? '');
  const [codigo, setCodigo] = useState(editando?.codigo ?? '');
  const [codigoEditadoManual, setCodigoEditadoManual] = useState(Boolean(editando));
  const [direccion, setDireccion] = useState(editando?.direccion ?? '');
  const [descripcion, setDescripcion] = useState(editando?.descripcion ?? '');
  const [color, setColor] = useState(editando?.color ?? '#1B6F7D');
  const [textura, setTextura] = useState<TexturaCuadrante>(
    editando?.textura ?? 'DIAGONAL_DER'
  );
  const [coordenadas, setCoordenadas] = useState<CoordenadaPinCuadrante[]>(
    editando?.coordenadas ? [...editando.coordenadas] : []
  );
  const [mostrarReferencia, setMostrarReferencia] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const cuadrantesReferencia: CuadranteLimiteItem[] = useMemo(
    () =>
      otrosCuadrantes
        .filter((c) => c.id !== editando?.id && c.activo && c.geometry)
        .map((c) => ({
          id: c.id,
          codigo: c.codigo,
          nombre: c.nombre,
          direccion: c.direccion,
          descripcion: c.descripcion,
          color: c.color,
          textura: c.textura,
          incidentesActivosCount: null,
          geometry: c.geometry,
        })),
    [otrosCuadrantes, editando?.id]
  );

  const autoInterseccion = useMemo(
    () => tieneAutoInterseccion(coordenadas),
    [coordenadas]
  );

  const coincidenciaVisual = useMemo(
    () =>
      otrosCuadrantes.find(
        (c) =>
          c.id !== editando?.id &&
          c.activo &&
          c.color.toUpperCase() === color.toUpperCase() &&
          c.textura === textura
      ),
    [otrosCuadrantes, editando?.id, color, textura]
  );

  const handleNombreChange = (val: string) => {
    setNombre(val);
    if (!codigoEditadoManual) {
      setCodigo(sugerirCodigoDesdeNombre(val));
    }
  };

  const handleAgregarManual = () => {
    const base =
      coordenadas.length > 0
        ? coordenadas[coordenadas.length - 1]
        : { latitud: -39.81422, longitud: -73.24589 };
    setCoordenadas([
      ...coordenadas,
      {
        latitud: Number((base.latitud + 0.002).toFixed(6)),
        longitud: Number((base.longitud + 0.002).toFixed(6)),
      },
    ]);
  };

  const handleEditarCoord = (
    idx: number,
    campo: 'latitud' | 'longitud',
    rawVal: string
  ) => {
    const num = Number(rawVal);
    if (!Number.isFinite(num)) return;
    setCoordenadas((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [campo]: num } : item))
    );
  };

  const handleMoverCoord = (idx: number, dir: -1 | 1) => {
    const dest = idx + dir;
    if (dest < 0 || dest >= coordenadas.length) return;
    const copia = [...coordenadas];
    const tmp = copia[idx];
    copia[idx] = copia[dest];
    copia[dest] = tmp;
    setCoordenadas(copia);
  };

  const handleEliminarCoord = (idx: number) => {
    setCoordenadas((prev) => prev.filter((_, i) => i !== idx));
  };

  const colorValido = /^#[0-9A-Fa-f]{6}$/.test(color);
  const formularioValido =
    nombre.trim().length >= 2 &&
    /^[A-Za-z0-9_-]{2,50}$/.test(codigo.trim()) &&
    colorValido &&
    coordenadas.length >= 4 &&
    !autoInterseccion;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formularioValido) return;
    setGuardando(true);

    let ok = false;
    if (editando) {
      ok = await onActualizar(editando.id, {
        nombre: nombre.trim(),
        codigo: codigo.trim().toUpperCase(),
        direccion: direccion.trim() || null,
        descripcion: descripcion.trim() || null,
        color: color.toUpperCase(),
        textura,
        coordenadas,
      });
    } else {
      ok = await onCrear({
        nombre: nombre.trim(),
        codigo: codigo.trim().toUpperCase(),
        direccion: direccion.trim() || null,
        descripcion: descripcion.trim() || null,
        color: color.toUpperCase(),
        textura,
        activo: true,
        coordenadas,
      });
    }

    setGuardando(false);
    if (ok) {
      onClose();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(20, 80, 90, 0.48)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: '1.5rem 1rem',
        overflowY: 'auto',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !guardando) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-cuadrante-titulo"
    >
      <div
        style={{
          width: '100%',
          maxWidth: '1080px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #3B3F45',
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
          <Heading id="modal-cuadrante-titulo" as="h3" variant="h4" color="white" noMargin>
            {editando ? `Editar Cuadrante: ${editando.nombre}` : 'Nuevo Cuadrante'}
          </Heading>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={guardando}
            aria-label="Cerrar"
            style={{ color: '#FFFFFF' }}
          >
            <X size={18} aria-hidden="true" />
          </Button>
        </div>

        <form onSubmit={handleSubmit}>
          <div
            style={{
              padding: '1.25rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {/* Columna Izquierda: Metadatos, Color, Textura y Tabla de Coordenadas */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label
                    htmlFor="cuadrante-nombre"
                    style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, marginBottom: '0.3rem' }}
                  >
                    Nombre *
                  </label>
                  <input
                    id="cuadrante-nombre"
                    type="text"
                    required
                    minLength={2}
                    maxLength={150}
                    value={nombre}
                    onChange={(e) => handleNombreChange(e.target.value)}
                    placeholder="Ej: Cuadrante Isla Teja"
                    style={{ width: '100%', padding: '0.5rem 0.65rem', border: '1px solid #CCD2D9', fontSize: '0.875rem' }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="cuadrante-codigo"
                    style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, marginBottom: '0.3rem' }}
                  >
                    Código *
                  </label>
                  <input
                    id="cuadrante-codigo"
                    type="text"
                    required
                    minLength={2}
                    maxLength={50}
                    pattern="^[A-Za-z0-9_-]+$"
                    value={codigo}
                    onChange={(e) => {
                      setCodigoEditadoManual(true);
                      setCodigo(e.target.value.toUpperCase());
                    }}
                    placeholder="Ej: CUA_ISLA_TEJA"
                    style={{ width: '100%', padding: '0.5rem 0.65rem', border: '1px solid #CCD2D9', fontSize: '0.875rem', fontFamily: 'monospace' }}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cuadrante-direccion"
                  style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, marginBottom: '0.3rem' }}
                >
                  Sede / Referencia territorial
                </label>
                <input
                  id="cuadrante-direccion"
                  type="text"
                  maxLength={255}
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  placeholder="Ej: Isla Teja, Valdivia"
                  style={{ width: '100%', padding: '0.5rem 0.65rem', border: '1px solid #CCD2D9', fontSize: '0.875rem' }}
                />
              </div>

              <div>
                <label
                  htmlFor="cuadrante-descripcion"
                  style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, marginBottom: '0.3rem' }}
                >
                  Descripción
                </label>
                <textarea
                  id="cuadrante-descripcion"
                  rows={2}
                  maxLength={1000}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Jurisdicción y cobertura territorial..."
                  style={{ width: '100%', padding: '0.5rem 0.65rem', border: '1px solid #CCD2D9', fontSize: '0.875rem' }}
                />
              </div>

              {/* Color y Textura (Accesibilidad Daltónica) */}
              <div
                style={{
                  border: '1px solid #DFE3E8',
                  backgroundColor: '#F8FAFC',
                  padding: '0.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 700 }}>
                    Color y Textura (Accesibilidad Daltonismo)
                  </span>
                  <span
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem' }}
                    dangerouslySetInnerHTML={{
                      __html: `${crearSwatchTexturaSvgHtml(color, textura, 20)} <span>${TEXTURAS_CUADRANTE_CONFIG[textura].etiqueta}</span>`,
                    }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {COLORES_CUADRANTE_PRESETS.map((preset) => (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() => setColor(preset.hex)}
                      title={preset.nombre}
                      aria-label={`Color ${preset.nombre}`}
                      style={{
                        width: '24px',
                        height: '24px',
                        backgroundColor: preset.hex,
                        border:
                          color.toUpperCase() === preset.hex
                            ? '3px solid #24272B'
                            : '1px solid #FFFFFF',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Selector libre de color"
                    value={colorValido ? color : '#1B6F7D'}
                    onChange={(e) => setColor(e.target.value.toUpperCase())}
                    style={{ width: '32px', height: '24px', border: '1px solid #CCD2D9', padding: 0, cursor: 'pointer' }}
                  />
                  <input
                    type="text"
                    aria-label="Código hexadecimal de color"
                    value={color}
                    onChange={(e) => setColor(e.target.value.toUpperCase())}
                    maxLength={7}
                    style={{ width: '82px', padding: '0.25rem 0.4rem', border: '1px solid #CCD2D9', fontSize: '0.75rem', fontFamily: 'monospace' }}
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '0.35rem',
                  }}
                >
                  {TEXTURAS_CUADRANTE.map((tex) => {
                    const activo = textura === tex;
                    return (
                      <button
                        key={tex}
                        type="button"
                        onClick={() => setTextura(tex)}
                        aria-pressed={activo}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.35rem 0.4rem',
                          border: activo ? '2px solid #14505A' : '1px solid #CCD2D9',
                          backgroundColor: activo ? '#E0F2F1' : '#FFFFFF',
                          fontSize: '0.7rem',
                          fontWeight: activo ? 700 : 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <span
                          dangerouslySetInnerHTML={{
                            __html: crearSwatchTexturaSvgHtml(color, tex, 14),
                          }}
                        />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {TEXTURAS_CUADRANTE_CONFIG[tex].etiqueta.replace('Rayas ', '')}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {coincidenciaVisual && (
                  <div style={{ fontSize: '0.75rem', color: '#E65100', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <AlertTriangle size={13} aria-hidden="true" />
                    <span>
                      Aviso: <strong>{coincidenciaVisual.nombre}</strong> usa la misma combinación de color y textura.
                    </span>
                  </div>
                )}
              </div>

              {/* Lista editable de coordenadas */}
              <div
                style={{
                  border: '1px solid #DFE3E8',
                  padding: '0.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700 }}>
                      Coordenadas del Cuadrante
                    </span>
                    <Chip variant={coordenadas.length >= 4 ? 'success' : 'warning'} size="sm">
                      {coordenadas.length} / mín. 4
                    </Chip>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={handleAgregarManual}>
                    <Plus size={13} aria-hidden="true" />
                    Agregar coordenada
                  </Button>
                </div>

                {autoInterseccion && (
                  <div style={{ fontSize: '0.75rem', color: '#D32F2F', display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
                    <AlertTriangle size={14} aria-hidden="true" />
                    <span>Los segmentos del cuadrante se cruzan entre sí. Reordena o mueve los pines.</span>
                  </div>
                )}

                <div style={{ maxHeight: '185px', overflowY: 'auto', border: '1px solid #ECEFF3' }}>
                  {coordenadas.length === 0 ? (
                    <div style={{ padding: '0.75rem', fontSize: '0.78rem', color: '#5F676E' }}>
                      Haz clic en el mapa o presiona &quot;Agregar coordenada&quot; para comenzar a delimitar el cuadrante.
                    </div>
                  ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#ECEFF3', textAlign: 'left' }}>
                          <th style={{ padding: '0.35rem 0.45rem' }}>#</th>
                          <th style={{ padding: '0.35rem 0.45rem' }}>Latitud</th>
                          <th style={{ padding: '0.35rem 0.45rem' }}>Longitud</th>
                          <th style={{ padding: '0.35rem 0.45rem', textAlign: 'right' }}>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {coordenadas.map((c, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid #ECEFF3' }}>
                            <td style={{ padding: '0.3rem 0.45rem', fontWeight: 700 }}>{idx + 1}</td>
                            <td style={{ padding: '0.3rem 0.45rem' }}>
                              <input
                                type="number"
                                step="0.000001"
                                min={-90}
                                max={90}
                                aria-label={`Latitud punto ${idx + 1}`}
                                value={c.latitud}
                                onChange={(e) => handleEditarCoord(idx, 'latitud', e.target.value)}
                                style={{ width: '100%', padding: '0.25rem 0.35rem', border: '1px solid #CCD2D9', fontSize: '0.75rem', fontFamily: 'monospace' }}
                              />
                            </td>
                            <td style={{ padding: '0.3rem 0.45rem' }}>
                              <input
                                type="number"
                                step="0.000001"
                                min={-180}
                                max={180}
                                aria-label={`Longitud punto ${idx + 1}`}
                                value={c.longitud}
                                onChange={(e) => handleEditarCoord(idx, 'longitud', e.target.value)}
                                style={{ width: '100%', padding: '0.25rem 0.35rem', border: '1px solid #CCD2D9', fontSize: '0.75rem', fontFamily: 'monospace' }}
                              />
                            </td>
                            <td style={{ padding: '0.3rem 0.45rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <button
                                type="button"
                                onClick={() => handleMoverCoord(idx, -1)}
                                disabled={idx === 0}
                                aria-label={`Subir punto ${idx + 1}`}
                                style={{ border: '1px solid #CCD2D9', background: '#FFF', padding: '2px 4px', marginRight: '2px', cursor: idx === 0 ? 'not-allowed' : 'pointer' }}
                              >
                                <ArrowUp size={11} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoverCoord(idx, 1)}
                                disabled={idx === coordenadas.length - 1}
                                aria-label={`Bajar punto ${idx + 1}`}
                                style={{ border: '1px solid #CCD2D9', background: '#FFF', padding: '2px 4px', marginRight: '2px', cursor: idx === coordenadas.length - 1 ? 'not-allowed' : 'pointer' }}
                              >
                                <ArrowDown size={11} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEliminarCoord(idx)}
                                aria-label={`Eliminar punto ${idx + 1}`}
                                style={{ border: '1px solid #D32F2F', background: '#FFEBEE', color: '#D32F2F', padding: '2px 4px', cursor: 'pointer' }}
                              >
                                <Trash2 size={11} aria-hidden="true" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>

            {/* Columna Derecha: Mapa Interactivo de Delimitación */}
            <div>
              <CuadrantePolygonEditorMap
                coordenadas={coordenadas}
                onChangeCoordenadas={setCoordenadas}
                color={colorValido ? color : '#1B6F7D'}
                textura={textura}
                cuadrantesReferencia={cuadrantesReferencia}
                mostrarReferencia={mostrarReferencia}
                onToggleReferencia={() => setMostrarReferencia((prev) => !prev)}
              />
            </div>
          </div>

          <div
            style={{
              padding: '0.9rem 1.25rem',
              borderTop: '1px solid #DFE3E8',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <span style={{ fontSize: '0.78rem', color: coordenadas.length < 4 ? '#E65100' : '#5F676E' }}>
              {coordenadas.length < 4
                ? `Faltan ${4 - coordenadas.length} coordenada(s) para completar el mínimo de 4.`
                : 'Cuadrante listo para guardar.'}
            </span>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Button type="button" variant="outline" onClick={onClose} disabled={guardando}>
                Cancelar
              </Button>
              <Button type="submit" variant="primary" disabled={guardando || !formularioValido}>
                {guardando ? 'Guardando...' : editando ? 'Guardar Cambios' : 'Crear Cuadrante'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
