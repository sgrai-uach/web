import { describe, it, expect } from 'vitest';
import {
  calcularRangoPresetReporteSenapred,
  calcularTotalFilaAfectacion,
  crearMatrizAfectacionVacia,
  detectarPresetReporteDesdeFechas,
  resolverRangoInicialReporteSenapred,
} from '../reportesSenapred';

describe('reportesSenapred helpers (H46)', () => {
  const ahoraFija = new Date('2026-12-14T15:00:00Z');

  it('calcula correctamente los presets hoy, ultimos_7_dias, mes_actual y trimestre', () => {
    expect(calcularRangoPresetReporteSenapred('hoy', ahoraFija)).toEqual({
      fechaDesde: '2026-12-14',
      fechaHasta: '2026-12-14',
    });

    expect(calcularRangoPresetReporteSenapred('ultimos_7_dias', ahoraFija)).toEqual({
      fechaDesde: '2026-12-08',
      fechaHasta: '2026-12-14',
    });

    expect(calcularRangoPresetReporteSenapred('mes_actual', ahoraFija)).toEqual({
      fechaDesde: '2026-12-01',
      fechaHasta: '2026-12-14',
    });

    expect(calcularRangoPresetReporteSenapred('trimestre', ahoraFija)).toEqual({
      fechaDesde: '2026-10-01',
      fechaHasta: '2026-12-14',
    });
  });

  it('detecta el preset activo o retorna personalizado', () => {
    expect(
      detectarPresetReporteDesdeFechas('2026-12-01', '2026-12-14', ahoraFija)
    ).toBe('mes_actual');
    expect(
      detectarPresetReporteDesdeFechas('2026-12-14', '2026-12-14', ahoraFija)
    ).toBe('hoy');
    expect(
      detectarPresetReporteDesdeFechas('2026-11-01', '2026-11-15', ahoraFija)
    ).toBe('personalizado');
    expect(detectarPresetReporteDesdeFechas('', '2026-12-14', ahoraFija)).toBe(
      'personalizado'
    );
  });

  it('resuelve rango inicial opcional sin forzar fechas cuando no vienen en URL', () => {
    expect(resolverRangoInicialReporteSenapred({})).toEqual({
      fechaDesde: '',
      fechaHasta: '',
    });

    expect(
      resolverRangoInicialReporteSenapred({
        fechaDesdeUrl: '2026-11-01',
        fechaHastaUrl: '2026-11-15',
      })
    ).toEqual({
      fechaDesde: '2026-11-01',
      fechaHasta: '2026-11-15',
    });
  });

  it('calcula totales de fila y crea matriz vacía con las 10 categorías oficiales', () => {
    const matriz = crearMatrizAfectacionVacia();
    expect(Object.keys(matriz)).toHaveLength(10);
    expect(
      calcularTotalFilaAfectacion({
        adultasH: 32,
        adultasM: 43,
        nnaH: 12,
        nnaM: 16,
      })
    ).toBe(103);
  });
});
