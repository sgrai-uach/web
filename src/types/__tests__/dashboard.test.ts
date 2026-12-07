import { describe, it, expect } from 'vitest';
import {
  calcularRangoPresetDashboard,
  detectarPresetDesdeFechas,
  formatearDuracionMinutos,
} from '../dashboard';

describe('types/dashboard utilidades (H45)', () => {
  it('calcularRangoPresetDashboard calcula mes_actual, trimestre y anio correctamente', () => {
    expect(calcularRangoPresetDashboard('mes_actual', '2026-12-07')).toEqual({
      fechaDesde: '2026-12-01',
      fechaHasta: '2026-12-07',
    });

    expect(calcularRangoPresetDashboard('trimestre', '2026-01-20')).toEqual({
      fechaDesde: '2025-11-01',
      fechaHasta: '2026-01-20',
    });

    expect(calcularRangoPresetDashboard('anio', '2026-12-07')).toEqual({
      fechaDesde: '2026-01-01',
      fechaHasta: '2026-12-07',
    });
  });

  it('detectarPresetDesdeFechas identifica el preset activo desde URLSearchParams', () => {
    expect(detectarPresetDesdeFechas('', '', '2026-12-07')).toBe('mes_actual');
    expect(detectarPresetDesdeFechas('2026-12-01', '2026-12-07', '2026-12-07')).toBe('mes_actual');
    expect(detectarPresetDesdeFechas('2026-10-01', '2026-12-07', '2026-12-07')).toBe('trimestre');
    expect(detectarPresetDesdeFechas('2026-01-01', '2026-12-07', '2026-12-07')).toBe('anio');
    expect(detectarPresetDesdeFechas('2026-09-01', '2026-09-30', '2026-12-07')).toBe('personalizado');
  });

  it('formatearDuracionMinutos formatea minutos, horas y valores nulos', () => {
    expect(formatearDuracionMinutos(null)).toBe('Sin datos');
    expect(formatearDuracionMinutos(24.6)).toBe('25 min');
    expect(formatearDuracionMinutos(186)).toBe('3 h 06 min');
  });
});
