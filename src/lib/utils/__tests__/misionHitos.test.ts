import { describe, it, expect } from 'vitest';
import {
  combinarBitacoraConTiempoReal,
  convertirPayloadABitacoraHito,
  formatearFechaHoraChile,
  normalizarEstadoMision,
  normalizarPayloadHitoMision,
  normalizarPayloadMisionActualizada,
  obtenerBadgeEstadoMision,
  obtenerConfigHito,
} from '../misionHitos';

describe('misionHitos (HU-42)', () => {
  it('formatea fechas ISO en zona horaria Chile Continental (America/Santiago)', () => {
    const { fecha, hora } = formatearFechaHoraChile('2026-11-17T22:00:00.000Z');
    expect(fecha).toBe('17-11-2026');
    expect(hora).toBe('19:00:00');
  });

  it('normaliza estados de misión en terreno y retorna badge institucional', () => {
    expect(normalizarEstadoMision('EN_PROCESO')).toBe('EN_PROCESO');
    expect(normalizarEstadoMision('en_terreno')).toBe('EN_CURSO');
    expect(normalizarEstadoMision('EN_RUTA')).toBe('EN_CURSO');

    const badgeCurso = obtenerBadgeEstadoMision('EN_CURSO');
    const badgeProceso = obtenerBadgeEstadoMision('EN_PROCESO');
    expect(badgeCurso.label).toBe('En Trabajos de Terreno');
    expect(badgeProceso.label).toBe('En Trabajos de Terreno');
  });

  it('resuelve configuración visual consistente para hitos de HU-39, HU-40, HU-41 y HU-42', () => {
    const llegada = obtenerConfigHito('LLEGADA_TERRENO');
    expect(llegada.esLlegadaTerreno).toBe(true);
    expect(llegada.etiqueta).toBe('Llegada a Terreno');

    const aceptacion = obtenerConfigHito('MISION_ACEPTADA');
    expect(aceptacion.esAceptacion).toBe(true);

    const rechazo = obtenerConfigHito('MISION_RECHAZADA');
    expect(rechazo.esRechazo).toBe(true);

    const reporte = obtenerConfigHito('REPORTE_TERRENO');
    expect(reporte.esReporteTerreno).toBe(true);

    const mitigacion = obtenerConfigHito('MITIGACION_CONCLUIDA');
    expect(mitigacion.etiqueta).toBe('Mitigación Concluida');
    expect(mitigacion.categoriaIcono).toBe('cierre');
  });

  it('normaliza payloads planos y anidados de mision:hito_registrado', () => {
    const plano = normalizarPayloadHitoMision({
      misionId: 'mis-1',
      codigoMision: 'MIS-2026-0001',
      hito: 'LLEGADA_TERRENO',
      descripcion: 'Arribo confirmado',
      latitud: -39.81422,
      longitud: -73.24589,
      registradoPor: { id: 'usr-1', nombre: 'Carlos Muñoz' },
      registradoEn: '2026-11-17T22:00:00.000Z',
      nuevoEstadoMision: 'EN_CURSO',
    });

    expect(plano).not.toBeNull();
    expect(plano?.hito).toBe('LLEGADA_TERRENO');
    expect(plano?.registradoPor?.nombre).toBe('Carlos Muñoz');

    const anidado = normalizarPayloadHitoMision({
      misionId: 'mis-2',
      hito: {
        id: 'h-2',
        hito: 'LLEGADA_TERRENO',
        descripcion: 'Arribo anidado',
        latitud: -39.81,
        longitud: -73.24,
        creado_en: '2026-11-17T22:05:00.000Z',
        registrado_por_id: 'usr-2',
      },
      nuevoEstadoMision: 'EN_PROCESO',
    });

    expect(anidado).not.toBeNull();
    expect(anidado?.hitoId).toBe('h-2');
    expect(anidado?.registradoPor?.id).toBe('usr-2');
    expect(anidado?.nuevoEstadoMision).toBe('EN_PROCESO');
  });

  it('normaliza payload mision:actualizada y combina bitácora sin duplicar LLEGADA_TERRENO', () => {
    const actualizada = normalizarPayloadMisionActualizada({
      misionId: 'mis-1',
      codigo: 'MIS-2026-0001',
      estado: 'EN_CURSO',
      hito: {
        hito: 'LLEGADA_TERRENO',
        descripcion: 'Llegada a terreno',
      },
    });
    expect(actualizada?.estado).toBe('EN_CURSO');
    expect(actualizada?.hito?.hito).toBe('LLEGADA_TERRENO');

    const hitoLive = convertirPayloadABitacoraHito({
      misionId: 'mis-1',
      hitoId: 'h-live',
      hito: 'LLEGADA_TERRENO',
      descripcion: 'Arribo vivo',
      registradoEn: '2026-11-17T22:00:00.000Z',
    });

    const combinada = combinarBitacoraConTiempoReal(
      [
        {
          id: 'h-rest',
          hito: 'Llegada a Terreno',
          codigoHito: 'LLEGADA_TERRENO',
          fecha: '17-11-2026',
          hora: '19:00:00',
          timestamp: '2026-11-17T22:00:00.000Z',
          descripcion: 'Arribo desde REST',
        },
      ],
      [hitoLive]
    );

    expect(combinada).toHaveLength(1);
    expect(combinada[0].id).toBe('h-rest');
  });
});
