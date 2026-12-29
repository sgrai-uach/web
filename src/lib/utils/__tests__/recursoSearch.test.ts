import { describe, expect, it } from 'vitest';
import {
  coincideBusquedaRecurso,
  construirTextoBusquedaRecurso,
  obtenerIdentificadorTecnicoRecurso,
} from '../recursoSearch';

describe('recursoSearch', () => {
  it('busca por patente aunque no esté incluida en el nombre del recurso', () => {
    const camioneta = {
      nombre: 'Camioneta Municipal Alfa',
      tipo: 'Vehículo o Maquinaria',
      detalles: {
        patente: 'ABCD-12',
        marca: 'Toyota',
        modelo: 'Hilux 4x4',
      },
    };

    expect(coincideBusquedaRecurso(camioneta, 'abcd-12')).toBe(true);
    expect(coincideBusquedaRecurso(camioneta, 'hilux toyota')).toBe(true);
    expect(coincideBusquedaRecurso(camioneta, 'vehiculo')).toBe(true);
    expect(coincideBusquedaRecurso(camioneta, 'ZZZ-99')).toBe(false);
    expect(obtenerIdentificadorTecnicoRecurso(camioneta)).toBe('Patente: ABCD-12');
  });

  it('busca por número de serie y lo retorna cuando no hay patente', () => {
    const motobomba = {
      nombre: 'Motobomba Portátil 4"',
      detalles: {
        numeroSerie: 'MB-2026-009',
        marca: 'Honda',
      },
    };

    expect(coincideBusquedaRecurso(motobomba, 'mb-2026-009')).toBe(true);
    expect(coincideBusquedaRecurso(motobomba, 'honda portatil')).toBe(true);
    expect(obtenerIdentificadorTecnicoRecurso(motobomba)).toBe('Serie: MB-2026-009');
  });

  it('evita duplicar la patente o serie si ya está escrita en el nombre', () => {
    const conPatenteEnNombre = {
      nombre: 'Camioneta Cuadrilla (Patente: H41-A1)',
      detalles: {
        patente: 'h41-a1',
      },
    };
    const conPatenteEnNombreYSerie = {
      nombre: 'Camioneta Cuadrilla (Patente: H41-A1)',
      detalles: {
        patente: 'h41-a1',
        numeroSerie: 'SER-99',
      },
    };

    expect(obtenerIdentificadorTecnicoRecurso(conPatenteEnNombre)).toBeNull();
    expect(obtenerIdentificadorTecnicoRecurso(conPatenteEnNombreYSerie)).toBe('Serie: SER-99');
    expect(construirTextoBusquedaRecurso(conPatenteEnNombreYSerie)).toContain('SER-99');
  });
});
