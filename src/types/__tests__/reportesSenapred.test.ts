import { describe, it, expect } from 'vitest';
import {
  calcularRangoPresetReporteSenapred,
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

  it('resuelve rango inicial consistente cuando llega solo fechaHasta o solo fechaDesde (BUG-H46-WEB-03)', () => {
    // Solo fechaHasta de un mes pasado -> fechaDesde = primer día de ese mes
    expect(
      resolverRangoInicialReporteSenapred({
        fechaHastaUrl: '2026-11-15',
        ahora: ahoraFija,
      })
    ).toEqual({
      fechaDesde: '2026-11-01',
      fechaHasta: '2026-11-15',
    });

    // Solo fechaDesde pasada -> fechaHasta = hoy
    expect(
      resolverRangoInicialReporteSenapred({
        fechaDesdeUrl: '2026-11-05',
        ahora: ahoraFija,
      })
    ).toEqual({
      fechaDesde: '2026-11-05',
      fechaHasta: '2026-12-14',
    });

    // Solo fechaDesde futura -> fechaHasta = fechaDesde
    expect(
      resolverRangoInicialReporteSenapred({
        fechaDesdeUrl: '2027-01-10',
        ahora: ahoraFija,
      })
    ).toEqual({
      fechaDesde: '2027-01-10',
      fechaHasta: '2027-01-10',
    });

    // Sin parámetros -> mes actual
    expect(resolverRangoInicialReporteSenapred({ ahora: ahoraFija })).toEqual({
      fechaDesde: '2026-12-01',
      fechaHasta: '2026-12-14',
    });
  });
});
