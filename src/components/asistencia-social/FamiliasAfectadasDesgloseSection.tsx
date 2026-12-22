'use client';

import React, { useState } from 'react';
import { Home, Plus, Trash2, Users, RotateCcw, AlertCircle, Info, Phone, UserPlus } from 'lucide-react';
import { formatearRut } from '@/lib/validations/rut';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { validarCoherenciaFamiliaSocial } from '@/lib/utils/asistenciaSocialIncidenteUtils';
import {
  NIVELES_COMPROMISO_VIVIENDA,
  OPCIONES_CLASIFICACION_SENAPRED,
  crearIntegranteSocialPorDefecto,
  resumirIntegrantesSocial,
  sincronizarIntegrantesSocialPorEtario,
  sincronizarIntegrantesSocialPorTotal,
  type ClasificacionAfectacionPersonaSenapred,
  type FamiliaAfectadaSocialDTO,
  type IntegranteFamiliaSocialDTO,
  type SexoPersonaSocial,
} from '@/types/asistenciaSocial';

export interface FamiliasAfectadasDesgloseSectionProps {
  familias: FamiliaAfectadaSocialDTO[];
  onChangeFamilias: (familias: FamiliaAfectadaSocialDTO[]) => void;
  disabled?: boolean;
  errorGeneral?: string;
}

function parseNonNegInt(raw: string): number {
  if (raw === '') return 0;
  const parsed = Number(raw);
  if (Number.isNaN(parsed) || parsed < 0) return 0;
  return Math.trunc(parsed);
}

export default function FamiliasAfectadasDesgloseSection({
  familias,
  onChangeFamilias,
  disabled = false,
  errorGeneral,
}: FamiliasAfectadasDesgloseSectionProps) {
  const [borradoresTotal, setBorradoresTotal] = useState<Record<string, string>>({});
  const [borradoresEdad, setBorradoresEdad] = useState<Record<string, string>>({});

  const handleAgregarFamilia = () => {
    const nuevaFamilia: FamiliaAfectadaSocialDTO = {
      id: `fam-${Date.now()}-${familias.length + 1}`,
      referencia: '',
      nucleoFamiliarTotal: 1,
      cantidadNinos: 0,
      cantidadAdultosMayores: 0,
      personasDiscapacitadas: 0,
      personasElectrodependientes: 0,
      mascotasAfectadas: 0,
      nivelCompromisoVivienda: null,
      integrantes: [crearIntegranteSocialPorDefecto(30)],
    };
    onChangeFamilias([...familias, nuevaFamilia]);
  };

  const handleQuitarFamilia = (indice: number) => {
    onChangeFamilias(familias.filter((_, idx) => idx !== indice));
  };

  const handleActualizarParcheFamilia = (
    indice: number,
    parche: Partial<FamiliaAfectadaSocialDTO>
  ) => {
    onChangeFamilias(
      familias.map((fam, idx) => (idx === indice ? { ...fam, ...parche } : fam))
    );
  };

  const handleActualizarCampo = (
    indice: number,
    campo: keyof FamiliaAfectadaSocialDTO,
    valor: string | number | null
  ) => {
    handleActualizarParcheFamilia(indice, { [campo]: valor });
  };

  const handleAplicarIntegrantes = (
    indice: number,
    nuevos: IntegranteFamiliaSocialDTO[]
  ) => {
    if (nuevos.length === 0) {
      return;
    }
    const actualizadas = familias.map((fam, idx) => {
      if (idx !== indice) return fam;
      const res = resumirIntegrantesSocial(nuevos);
      return {
        ...fam,
        integrantes: nuevos,
        nucleoFamiliarTotal: res.total,
        cantidadNinos: res.ninos,
        cantidadAdultosMayores: res.adultosMayores,
      };
    });
    onChangeFamilias(actualizadas);
  };

  const totales = familias.reduce(
    (acc, fam) => ({
      integrantes: acc.integrantes + (Number(fam.nucleoFamiliarTotal) || 0),
      ninos: acc.ninos + (Number(fam.cantidadNinos) || 0),
      adultosMayores: acc.adultosMayores + (Number(fam.cantidadAdultosMayores) || 0),
      discapacidad: acc.discapacidad + (Number(fam.personasDiscapacitadas) || 0),
      electrodependientes:
        acc.electrodependientes + (Number(fam.personasElectrodependientes) || 0),
      mascotas: acc.mascotas + (Number(fam.mascotasAfectadas) || 0),
    }),
    {
      integrantes: 0,
      ninos: 0,
      adultosMayores: 0,
      discapacidad: 0,
      electrodependientes: 0,
      mascotas: 0,
    }
  );

  return (
    <div
      style={{
        marginTop: 'var(--space-4, 16px)',
        border: '1px solid var(--border-color-neutral, #DFE3E8)',
        backgroundColor: 'var(--color-bg-light, #ECEFF3)',
        padding: 'var(--space-4, 16px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3, 12px)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 700,
              fontSize: '13px',
              color: 'var(--color-primary-teal-dark, #14505A)',
            }}
          >
            <Home size={16} color="var(--color-primary-teal, #1B6F7D)" />
            <span>Desglose por Familia / Hogar (Opcional)</span>
          </div>
          <p
            style={{
              margin: '3px 0 0 0',
              fontSize: '12px',
              color: 'var(--color-text-muted, #5F676E)',
            }}
          >
            Opcional: registre el detalle por grupo familiar homologado con el informe de terreno (niños, adultos mayores, discapacidad, electrodependientes y mascotas). Si desconoce el detalle, use solo los aproximados superiores.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAgregarFamilia}
          disabled={disabled}
        >
          <Plus size={14} style={{ marginRight: '5px' }} />
          <span>Añadir Familia / Hogar</span>
        </Button>
      </div>

      {errorGeneral && (
        <div
          role="alert"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 12px',
            backgroundColor: 'var(--color-danger-bg, #FFEBEE)',
            border: '1px solid var(--color-danger, #D32F2F)',
            color: 'var(--color-danger, #D32F2F)',
            fontSize: '12px',
            fontWeight: 600,
          }}
        >
          <AlertCircle size={15} style={{ flexShrink: 0 }} />
          <span>{errorGeneral}</span>
        </div>
      )}

      {familias.length === 0 ? (
        <div
          data-testid="nota-descarte-aproximacion"
          style={{
            padding: '10px 12px',
            backgroundColor: '#FFFFFF',
            border: '1px dashed var(--border-color-neutral-dark, #CCD2D9)',
            fontSize: '12px',
            color: 'var(--color-text-muted, #5F676E)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            lineHeight: 1.45,
          }}
        >
          <Info
            size={15}
            color="var(--color-primary-teal, #1B6F7D)"
            style={{ flexShrink: 0, marginTop: '1px' }}
          />
          <span>
            <strong>Modo aproximado activo: sin desglose por familia.</strong> Importante: si ingresa una o más familias en este desglose, cualquier valor aproximado colocado previamente en Personas Afectadas o Familias / Hogares quedará totalmente descartado y será reemplazado por el conteo exacto de las familias registradas.
          </span>
        </div>
      ) : (
        <>
          <div
            data-testid="nota-aproximacion-descartada"
            style={{
              padding: '10px 12px',
              backgroundColor: 'var(--color-info-bg, #E0F2F1)',
              border: '1px solid var(--color-primary-teal, #1B6F7D)',
              borderLeft: '3px solid var(--color-primary-teal, #1B6F7D)',
              fontSize: '12px',
              color: 'var(--color-text-dark, #2B2B2B)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              lineHeight: 1.45,
            }}
          >
            <Info
              size={15}
              color="var(--color-primary-teal-dark, #14505A)"
              style={{ flexShrink: 0, marginTop: '1px' }}
            />
            <span>
              <strong>Desglose por familia activo:</strong> cualquier estimación aproximada ingresada previamente ha sido totalmente descartada. Los totales finales de personas y familias se calculan exclusivamente a partir de las familias registradas.
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {familias.map((fam, idx) => {
              const erroresFam = validarCoherenciaFamiliaSocial(fam);
              const mensajesCoherencia = [
                erroresFam.nucleoFamiliarTotal,
                erroresFam.cantidadNinos,
                erroresFam.personasDiscapacitadas,
                erroresFam.personasElectrodependientes,
              ].filter(Boolean);

              return (
              <div
                key={fam.id || idx}
                data-testid={`familia-card-${idx}`}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--border-color-neutral, #DFE3E8)',
                  borderLeft: '3px solid var(--color-primary-teal, #1B6F7D)',
                  padding: 'var(--space-4, 16px)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    flexWrap: 'wrap',
                    borderBottom: '1px solid var(--border-color-neutral, #DFE3E8)',
                    paddingBottom: '8px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontWeight: 700,
                      fontSize: '13px',
                      color: 'var(--color-charcoal-dark, #24272B)',
                    }}
                  >
                    <Users size={15} color="var(--color-primary-teal, #1B6F7D)" />
                    <span>
                      Familia #{idx + 1}
                      {fam.referencia?.trim() ? ` — ${fam.referencia.trim()}` : ''}
                    </span>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleQuitarFamilia(idx)}
                    disabled={disabled}
                    aria-label={`Quitar familia ${idx + 1}`}
                    style={{ color: 'var(--color-danger, #D32F2F)' }}
                  >
                    <Trash2 size={14} style={{ marginRight: '4px' }} />
                    <span>Quitar</span>
                  </Button>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '12px',
                  }}
                >
                  <Input
                    id={`fam-ref-${idx}`}
                    label="Referencia del Hogar"
                    placeholder="Ej. Familia González / Casa interior"
                    value={fam.referencia || ''}
                    disabled={disabled}
                    onChange={(e) => handleActualizarCampo(idx, 'referencia', e.target.value)}
                  />

                  <Select
                    id={`fam-comp-${idx}`}
                    label="Compromiso Habitacional"
                    value={fam.nivelCompromisoVivienda || ''}
                    disabled={disabled}
                    onChange={(e) =>
                      handleActualizarCampo(
                        idx,
                        'nivelCompromisoVivienda',
                        e.target.value ? e.target.value : null
                      )
                    }
                    options={[
                      { value: '', label: 'Sin especificar' },
                      ...NIVELES_COMPROMISO_VIVIENDA.map((op) => ({
                        value: op.value,
                        label: op.label,
                      })),
                    ]}
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))',
                    gap: '12px',
                  }}
                >
                  <Input
                    id={`fam-total-${idx}`}
                    type="number"
                    label="Total Integrantes *"
                    min={1}
                    max={500}
                    value={borradoresTotal[fam.id || `fam-${idx}`] ?? String(fam.nucleoFamiliarTotal)}
                    disabled={disabled}
                    error={erroresFam.nucleoFamiliarTotal}
                    onChange={(e) => {
                      const clave = fam.id || `fam-${idx}`;
                      const raw = e.target.value;
                      setBorradoresTotal((prev) => ({ ...prev, [clave]: raw }));
                      if (raw.trim() === '') return;
                      const parsed = Number(raw);
                      if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 500) {
                        handleActualizarParcheFamilia(
                          idx,
                          sincronizarIntegrantesSocialPorTotal(fam, parsed)
                        );
                      }
                    }}
                    onBlur={(e) => {
                      const clave = fam.id || `fam-${idx}`;
                      const raw = e.target.value.trim();
                      setBorradoresTotal((prev) => {
                        const next = { ...prev };
                        delete next[clave];
                        return next;
                      });
                      if (raw === '') return;
                      const parsed = Math.max(1, Math.min(500, Math.trunc(Number(raw) || 1)));
                      handleActualizarParcheFamilia(
                        idx,
                        sincronizarIntegrantesSocialPorTotal(fam, parsed)
                      );
                    }}
                  />

                  <Input
                    id={`fam-ninos-${idx}`}
                    type="number"
                    label="Niños / Adolescentes"
                    min={0}
                    value={fam.cantidadNinos ?? 0}
                    disabled={disabled}
                    error={erroresFam.cantidadNinos}
                    onChange={(e) =>
                      handleActualizarParcheFamilia(
                        idx,
                        sincronizarIntegrantesSocialPorEtario(
                          fam,
                          'cantidadNinos',
                          parseNonNegInt(e.target.value)
                        )
                      )
                    }
                  />

                  <Input
                    id={`fam-mayores-${idx}`}
                    type="number"
                    label="Adultos Mayores"
                    min={0}
                    value={fam.cantidadAdultosMayores ?? 0}
                    disabled={disabled}
                    onChange={(e) =>
                      handleActualizarParcheFamilia(
                        idx,
                        sincronizarIntegrantesSocialPorEtario(
                          fam,
                          'cantidadAdultosMayores',
                          parseNonNegInt(e.target.value)
                        )
                      )
                    }
                  />

                  <Input
                    id={`fam-discap-${idx}`}
                    type="number"
                    label="Personas con Discapacidad"
                    min={0}
                    value={fam.personasDiscapacitadas ?? 0}
                    disabled={disabled}
                    error={erroresFam.personasDiscapacitadas}
                    onChange={(e) =>
                      handleActualizarCampo(
                        idx,
                        'personasDiscapacitadas',
                        parseNonNegInt(e.target.value)
                      )
                    }
                  />

                  <Input
                    id={`fam-electro-${idx}`}
                    type="number"
                    label="Electrodependientes"
                    min={0}
                    value={fam.personasElectrodependientes ?? 0}
                    disabled={disabled}
                    error={erroresFam.personasElectrodependientes}
                    onChange={(e) =>
                      handleActualizarCampo(
                        idx,
                        'personasElectrodependientes',
                        parseNonNegInt(e.target.value)
                      )
                    }
                  />

                  <Input
                    id={`fam-mascotas-${idx}`}
                    type="number"
                    label="Mascotas Afectadas"
                    min={0}
                    value={fam.mascotasAfectadas ?? 0}
                    disabled={disabled}
                    onChange={(e) =>
                      handleActualizarCampo(
                        idx,
                        'mascotasAfectadas',
                        parseNonNegInt(e.target.value)
                      )
                    }
                  />
                </div>

                {mensajesCoherencia.length > 0 && (
                  <div
                    role="alert"
                    data-testid={`familia-coherencia-error-${idx}`}
                    style={{
                      backgroundColor: 'var(--color-danger-bg, #FFEBEE)',
                      border: '1px solid var(--color-danger, #D32F2F)',
                      color: 'var(--color-danger, #D32F2F)',
                      padding: '8px 12px',
                      fontSize: '12px',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <AlertCircle size={14} style={{ flexShrink: 0 }} />
                    <span>{mensajesCoherencia[0]}</span>
                  </div>
                )}

                <div
                  style={{
                    padding: '10px',
                    backgroundColor: 'var(--color-bg-light, #ECEFF3)',
                    border: '1px solid var(--border-color-neutral, #DFE3E8)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: 'var(--color-primary-teal-dark, #14505A)',
                      }}
                    >
                      Integrantes del hogar (Sexo y Edad — SENAPRED)
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={disabled}
                      onClick={() => {
                        const objetivo =
                          Math.max(
                            fam.nucleoFamiliarTotal,
                            fam.integrantes?.length ?? 0
                          ) + 1;
                        handleActualizarParcheFamilia(
                          idx,
                          sincronizarIntegrantesSocialPorTotal(fam, objetivo)
                        );
                      }}
                    >
                      <UserPlus size={13} style={{ marginRight: '4px' }} />
                      <span>Agregar integrante</span>
                    </Button>
                  </div>

                  {(fam.integrantes?.length ?? 0) > 0 && (
                    <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {(() => {
                        const res = resumirIntegrantesSocial(fam.integrantes);
                        return (
                          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary-teal-dark, #14505A)' }}>
                            Adultas: {res.adultasH} H / {res.adultasM} M · NNA (&lt;18): {res.nnaH} H / {res.nnaM} M
                          </div>
                        );
                      })()}
                      {(fam.integrantes ?? []).map((intg, iIdx) => (
                        <div
                          key={intg.id || `int-${iIdx}`}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'auto 1fr 90px 1fr auto',
                            gap: '6px',
                            alignItems: 'center',
                            backgroundColor: '#FFFFFF',
                            padding: '6px',
                            border: '1px solid var(--border-color-neutral, #DFE3E8)',
                          }}
                        >
                          <span style={{ fontSize: '11px', fontWeight: 700 }}>#{iIdx + 1}</span>
                          <select
                            aria-label={`Sexo integrante #${iIdx + 1} Familia #${idx + 1}`}
                            value={intg.sexo}
                            disabled={disabled}
                            onChange={(e) => {
                              const actuales = fam.integrantes ?? [];
                              handleAplicarIntegrantes(
                                idx,
                                actuales.map((item, k) =>
                                  k === iIdx ? { ...item, sexo: e.target.value as SexoPersonaSocial } : item
                                )
                              );
                            }}
                            style={{ padding: '4px 6px', border: '1px solid #CCD2D9', fontSize: '12px' }}
                          >
                            <option value="H">Hombre (H)</option>
                            <option value="M">Mujer (M)</option>
                          </select>
                          <input
                            type="number"
                            min={0}
                            max={120}
                            step={1}
                            aria-label={`Edad integrante #${iIdx + 1} Familia #${idx + 1}`}
                            value={
                              borradoresEdad[`${fam.id || idx}:${intg.id || iIdx}`] ??
                              String(intg.edad)
                            }
                            disabled={disabled}
                            onChange={(e) => {
                              const claveEdad = `${fam.id || idx}:${intg.id || iIdx}`;
                              const raw = e.target.value;
                              setBorradoresEdad((prev) => ({ ...prev, [claveEdad]: raw }));
                              if (raw.trim() === '') return;
                              if (/^\d+$/.test(raw.trim())) {
                                const edad = Math.max(0, Math.min(120, Math.trunc(Number(raw.trim()))));
                                const actuales = fam.integrantes ?? [];
                                handleAplicarIntegrantes(
                                  idx,
                                  actuales.map((item, k) => (k === iIdx ? { ...item, edad } : item))
                                );
                              }
                            }}
                            onBlur={(e) => {
                              const claveEdad = `${fam.id || idx}:${intg.id || iIdx}`;
                              const raw = e.target.value.trim();
                              setBorradoresEdad((prev) => {
                                const next = { ...prev };
                                delete next[claveEdad];
                                return next;
                              });
                              if (raw === '') return;
                              const edad = Math.max(0, Math.min(120, Math.trunc(Number(raw) || 0)));
                              const actuales = fam.integrantes ?? [];
                              handleAplicarIntegrantes(
                                idx,
                                actuales.map((item, k) => (k === iIdx ? { ...item, edad } : item))
                              );
                            }}
                            style={{ padding: '4px 6px', border: '1px solid #CCD2D9', fontSize: '12px' }}
                          />
                          <select
                            aria-label={`Condición SENAPRED integrante #${iIdx + 1} Familia #${idx + 1}`}
                            value={intg.clasificacionSenapred ?? ''}
                            disabled={disabled}
                            onChange={(e) => {
                              const val = e.target.value as ClasificacionAfectacionPersonaSenapred | '';
                              const actuales = fam.integrantes ?? [];
                              handleAplicarIntegrantes(
                                idx,
                                actuales.map((item, k) =>
                                  k === iIdx
                                    ? { ...item, clasificacionSenapred: val || undefined }
                                    : item
                                )
                              );
                            }}
                            style={{ padding: '4px 6px', border: '1px solid #CCD2D9', fontSize: '12px' }}
                          >
                            <option value="">Auto (según vivienda)</option>
                            {OPCIONES_CLASIFICACION_SENAPRED.map((op) => (
                              <option key={op.value} value={op.value}>
                                {op.label}
                              </option>
                            ))}
                          </select>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={disabled || (fam.integrantes?.length ?? 0) <= 1}
                            aria-label={`Quitar integrante #${iIdx + 1} Familia #${idx + 1}`}
                            onClick={() => {
                              const actuales = fam.integrantes ?? [];
                              if (actuales.length <= 1) return;
                              handleAplicarIntegrantes(
                                idx,
                                actuales.filter((_, k) => k !== iIdx)
                              );
                            }}
                          >
                            <Trash2 size={12} />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    backgroundColor: 'var(--color-bg-light, #ECEFF3)',
                    border: '1px solid var(--border-color-neutral, #DFE3E8)',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: 'var(--color-primary-teal-dark, #14505A)',
                      textTransform: 'uppercase',
                    }}
                  >
                    <Phone size={14} />
                    <span>Datos Preliminares de Contacto de la Familia (Opcional)</span>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                      gap: '10px',
                    }}
                  >
                    <Input
                      id={`fam-contacto-nombre-${idx}`}
                      label="Nombre de Contacto"
                      placeholder="Ej. Ana Veas"
                      value={fam.contactoNombre || ''}
                      disabled={disabled}
                      onChange={(e) =>
                        handleActualizarCampo(idx, 'contactoNombre', e.target.value)
                      }
                    />
                    <Input
                      id={`fam-contacto-telefono-${idx}`}
                      label="Teléfono de Contacto"
                      placeholder="Ej. +56 9 1234 5678"
                      value={fam.contactoTelefono || ''}
                      disabled={disabled}
                      error={erroresFam.contactoTelefono}
                      onChange={(e) =>
                        handleActualizarCampo(idx, 'contactoTelefono', e.target.value)
                      }
                    />
                    <Input
                      id={`fam-contacto-rut-${idx}`}
                      label="RUT Preliminar (si se conoce)"
                      placeholder="Ej. 12.345.678-5"
                      value={fam.contactoRut || ''}
                      disabled={disabled}
                      error={erroresFam.contactoRut}
                      onChange={(e) =>
                        handleActualizarCampo(idx, 'contactoRut', formatearRut(e.target.value, true))
                      }
                    />
                  </div>
                </div>
              </div>
              );
            })}
          </div>

          <div
            data-testid="resumen-desglose-familias"
            style={{
              backgroundColor: 'var(--color-info-bg, #E0F2F1)',
              border: '1px solid var(--color-primary-teal, #1B6F7D)',
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              fontSize: '12px',
              color: 'var(--color-text-dark, #2B2B2B)',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px' }}>
              <span>
                <strong>Hogares:</strong> {familias.length}
              </span>
              <span>
                <strong>Integrantes:</strong> {totales.integrantes}
              </span>
              <span>
                <strong>Niños:</strong> {totales.ninos}
              </span>
              <span>
                <strong>Adultos mayores:</strong> {totales.adultosMayores}
              </span>
              <span>
                <strong>Discapacidad:</strong> {totales.discapacidad}
              </span>
              <span>
                <strong>Electrodependientes:</strong> {totales.electrodependientes}
              </span>
              <span>
                <strong>Mascotas:</strong> {totales.mascotas}
              </span>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChangeFamilias([])}
              disabled={disabled}
            >
              <RotateCcw size={13} style={{ marginRight: '5px' }} />
              <span>Volver a modo aproximado</span>
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
