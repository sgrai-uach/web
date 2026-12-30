'use client';

import React from 'react';
import {
  DATOS_GRUPO_FAMILIAR_DEFAULT,
  calcularPrioridadBaseCliente,
  type DatosGrupoFamiliar,
  type PrioridadIncidente,
} from '@/types/incidente-manual';
import Select from '@/components/ui/Select';
import Chip from '@/components/ui/Chip';
import { obtenerVarianteChipPrioridad } from '@/lib/utils/chipVariants';

interface AfectacionPrioridadFieldsProps {
  tipoAfectacion: string;
  setTipoAfectacion: (tipo: string) => void;
  prioridad: PrioridadIncidente;
  setPrioridad: (prioridad: PrioridadIncidente) => void;
  datosGrupoFamiliar?: DatosGrupoFamiliar;
  setDatosGrupoFamiliar?: (datos: DatosGrupoFamiliar) => void;
  tiposAfectacion: string[];
  cargandoTipos: boolean;
  errorTipo?: string;
}

export default function AfectacionPrioridadFields({
  tipoAfectacion,
  setTipoAfectacion,
  prioridad,
  datosGrupoFamiliar = DATOS_GRUPO_FAMILIAR_DEFAULT,
  setDatosGrupoFamiliar,
  tiposAfectacion,
  cargandoTipos,
  errorTipo,
}: AfectacionPrioridadFieldsProps) {
  const calculo = calcularPrioridadBaseCliente(datosGrupoFamiliar);
  const prioridadMostrada = setDatosGrupoFamiliar ? calculo.prioridad : prioridad;

  const actualizarCampo = <K extends keyof DatosGrupoFamiliar>(
    campo: K,
    valor: DatosGrupoFamiliar[K]
  ) => {
    if (!setDatosGrupoFamiliar) return;
    setDatosGrupoFamiliar({
      ...datosGrupoFamiliar,
      [campo]: valor,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', alignItems: 'end' }}>
        <Select
          id="tipoAfectacion"
          label="2. Tipo de Afectación"
          searchable
          searchPlaceholder="Buscar tipo de afectación..."
          requiredIndicator
          value={tipoAfectacion}
          onChange={(e) => setTipoAfectacion(e.target.value)}
          disabled={cargandoTipos}
          error={errorTipo}
        >
          {tiposAfectacion.map((tipo) => (
            <option key={tipo} value={tipo}>
              {tipo}
            </option>
          ))}
        </Select>

        <div style={{ padding: '8px 12px', backgroundColor: '#ECEFF3', border: '1px solid #CCD2D9' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#3B3F45', marginBottom: '4px' }}>
            Prioridad Base (Automática)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Chip variant={obtenerVarianteChipPrioridad(prioridadMostrada)} size="md">
              {prioridadMostrada}
            </Chip>
            {setDatosGrupoFamiliar && (
              <span style={{ fontSize: '12px', color: '#5F676E', fontWeight: 600 }}>
                ({calculo.puntaje} pts)
              </span>
            )}
          </div>
        </div>
      </div>

      {setDatosGrupoFamiliar && (
        <div
          style={{
            padding: '12px',
            backgroundColor: '#F8FAFC',
            border: '1px solid #DFE3E8',
          }}
        >
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#14505A', marginBottom: '8px' }}>
            Cálculo de Prioridad Base — Grupo Familiar
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '10px' }}>
            <label style={{ fontSize: '12px', color: '#3B3F45' }}>
              Integrantes
              <input
                type="number"
                min={0}
                max={50}
                value={datosGrupoFamiliar.tamanoGrupoFamiliar}
                onChange={(e) => actualizarCampo('tamanoGrupoFamiliar', Math.max(0, Number(e.target.value) || 0))}
                style={{ width: '100%', padding: '5px 6px', border: '1px solid #CCD2D9', marginTop: '2px', borderRadius: 0 }}
              />
            </label>
            <label style={{ fontSize: '12px', color: '#3B3F45' }}>
              Adultos mayores
              <input
                type="number"
                min={0}
                max={30}
                value={datosGrupoFamiliar.adultosMayores}
                onChange={(e) => actualizarCampo('adultosMayores', Math.max(0, Number(e.target.value) || 0))}
                style={{ width: '100%', padding: '5px 6px', border: '1px solid #CCD2D9', marginTop: '2px', borderRadius: 0 }}
              />
            </label>
            <label style={{ fontSize: '12px', color: '#3B3F45' }}>
              Niños/as
              <input
                type="number"
                min={0}
                max={30}
                value={datosGrupoFamiliar.ninos}
                onChange={(e) => actualizarCampo('ninos', Math.max(0, Number(e.target.value) || 0))}
                style={{ width: '100%', padding: '5px 6px', border: '1px solid #CCD2D9', marginTop: '2px', borderRadius: 0 }}
              />
            </label>
            <label style={{ fontSize: '12px', color: '#3B3F45' }}>
              Discapacidad
              <input
                type="number"
                min={0}
                max={30}
                value={datosGrupoFamiliar.personasConDiscapacidad}
                onChange={(e) => actualizarCampo('personasConDiscapacidad', Math.max(0, Number(e.target.value) || 0))}
                style={{ width: '100%', padding: '5px 6px', border: '1px solid #CCD2D9', marginTop: '2px', borderRadius: 0 }}
              />
            </label>
          </div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '12px', color: '#2B2B2B' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={datosGrupoFamiliar.personasPostradas}
                onChange={(e) => actualizarCampo('personasPostradas', e.target.checked)}
              />
              Persona postrada / electrodependiente (+4 pts)
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={datosGrupoFamiliar.viviendaAfectada}
                onChange={(e) => actualizarCampo('viviendaAfectada', e.target.checked)}
              />
              Vivienda afectada / inhabitable (+3 pts)
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
