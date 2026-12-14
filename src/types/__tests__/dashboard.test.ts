import { describe, it, expect } from 'vitest';
import {
  EstadoIncidenteEnum,
  EstadoRecursoEnum,
  PeriodoDashboardEnum,
  abreviarNombreDelegacion,
  calcularRangoPresetDashboard,
  detectarPresetDesdeFechas,
  formatearDuracionMinutos,
  formatearEjeDuracion,
  formatearFechaCortaChile,
  pluralizar,
  validarRangoFechasDashboard,
} from '../dashboard';

describe('types/dashboard utilidades y enums (H45)', () => {
  it('expone enums formales para períodos, estados de incidente y estados de recurso', () => {
    expect(PeriodoDashboardEnum.MES_ACTUAL).toBe('mes_actual');
    expect(EstadoIncidenteEnum.EN_ATENCION).toBe('EN_ATENCION');
    expect(EstadoRecursoEnum.BAJO_STOCK).toBe('BAJO_STOCK');
  });

  it('calcularRangoPresetDashboard calcula mes_actual, trimestre y anio correctamente', () => {
    expect(
      calcularRangoPresetDashboard(PeriodoDashboardEnum.MES_ACTUAL, '2026-12-07')
    ).toEqual({
      fechaDesde: '2026-12-01',
      fechaHasta: '2026-12-07',
    });

    expect(
      calcularRangoPresetDashboard(PeriodoDashboardEnum.TRIMESTRE, '2026-01-20')
    ).toEqual({
      fechaDesde: '2025-11-01',
      fechaHasta: '2026-01-20',
    });

    expect(
      calcularRangoPresetDashboard(PeriodoDashboardEnum.ANIO, '2026-12-07')
    ).toEqual({
      fechaDesde: '2026-01-01',
      fechaHasta: '2026-12-07',
    });
  });

  it('detectarPresetDesdeFechas identifica el preset activo desde URLSearchParams', () => {
    expect(detectarPresetDesdeFechas('', '', '2026-12-07')).toBe(
      PeriodoDashboardEnum.MES_ACTUAL
    );
    expect(detectarPresetDesdeFechas('2026-12-01', '2026-12-07', '2026-12-07')).toBe(
      PeriodoDashboardEnum.MES_ACTUAL
    );
    expect(detectarPresetDesdeFechas('2026-10-01', '2026-12-07', '2026-12-07')).toBe(
      PeriodoDashboardEnum.TRIMESTRE
    );
    expect(detectarPresetDesdeFechas('2026-01-01', '2026-12-07', '2026-12-07')).toBe(
      PeriodoDashboardEnum.ANIO
    );
    expect(detectarPresetDesdeFechas('2026-09-01', '2026-09-30', '2026-12-07')).toBe(
      PeriodoDashboardEnum.PERSONALIZADO
    );
  });

  it('formatea duraciones, fechas cortas, delegaciones y pluralizaciones en lenguaje humano', () => {
    expect(formatearDuracionMinutos(null)).toBe('Sin datos');
    expect(formatearDuracionMinutos(24.6)).toBe('25 min');
    expect(formatearDuracionMinutos(186)).toBe('3 h 06 min');

    expect(formatearEjeDuracion(0)).toBe('0 min');
    expect(formatearEjeDuracion(45)).toBe('45 min');
    expect(formatearEjeDuracion(180)).toBe('3 h');
    expect(formatearEjeDuracion(160)).toBe('2 h 40 m');

    expect(formatearFechaCortaChile('2026-12-01')).toBe('1 dic 2026');
    expect(abreviarNombreDelegacion('Delegación Municipal Calle Calle')).toBe('Calle Calle');
    expect(abreviarNombreDelegacion('Delegación Norte')).toBe('Norte');
    expect(abreviarNombreDelegacion(null)).toBe('Sin delegación');

    expect(pluralizar(1, 'activo', 'activos')).toBe('1 activo');
    expect(pluralizar(4, 'activo', 'activos')).toBe('4 activos');
  });

  it('BUG-H45-WEB-03: valida rango efectivo cuando solo se ingresa fechaDesde sin fechaHasta', () => {
    expect(validarRangoFechasDashboard('2027-01-01', '', '2026-12-14')).toContain('posterior');
    expect(validarRangoFechasDashboard('2020-01-01', '', '2026-12-14')).toContain('366');
    expect(validarRangoFechasDashboard('2025-01-01', '', '2026-12-14')).toContain('366');
    expect(validarRangoFechasDashboard('2026-11-01', '', '2026-12-14')).toBeNull();
  });
});
