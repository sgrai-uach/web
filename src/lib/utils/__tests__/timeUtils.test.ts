import { describe, it, expect } from 'vitest';
import {
  calcularTiempoTranscurridoIncidente,
  esEstadoIncidenteCerrado,
  formatearFechaHoraChile,
  formatearTiempoEspera,
  formatearTiempoRelativo,
  validarRangoFechasSupervision,
} from '../timeUtils';

describe('formatearTiempoEspera', () => {
  it('debe retornar "Ahora" cuando los minutos son 0 o negativos', () => {
    expect(formatearTiempoEspera(0)).toBe('Ahora');
    expect(formatearTiempoEspera(-5)).toBe('Ahora');
    expect(formatearTiempoEspera(NaN)).toBe('Ahora');
  });

  it('debe retornar minutos directamente cuando es menor a 60 minutos', () => {
    expect(formatearTiempoEspera(1)).toBe('1 min');
    expect(formatearTiempoEspera(15)).toBe('15 min');
    expect(formatearTiempoEspera(30)).toBe('30 min');
    expect(formatearTiempoEspera(59)).toBe('59 min');
  });

  it('debe formatear a horas y minutos cuando es entre 60 y 1439 minutos', () => {
    expect(formatearTiempoEspera(60)).toBe('1 h');
    expect(formatearTiempoEspera(90)).toBe('1 h 30 min');
    expect(formatearTiempoEspera(120)).toBe('2 h');
    expect(formatearTiempoEspera(125)).toBe('2 h 5 min');
    expect(formatearTiempoEspera(1439)).toBe('23 h 59 min');
  });

  it('debe formatear a días y horas cuando es 1440 minutos o más', () => {
    expect(formatearTiempoEspera(1440)).toBe('1 d');
    expect(formatearTiempoEspera(1500)).toBe('1 d 1 h');
    expect(formatearTiempoEspera(2880)).toBe('2 d');
    expect(formatearTiempoEspera(3000)).toBe('2 d 2 h');
  });
});

describe('formatearTiempoRelativo', () => {
  const ahora = Date.parse('2026-11-28T15:00:00.000Z');

  it('retorna "Sin registro" ante fechas vacías o inválidas', () => {
    expect(formatearTiempoRelativo(null, ahora)).toBe('Sin registro');
    expect(formatearTiempoRelativo('', ahora)).toBe('Sin registro');
    expect(formatearTiempoRelativo('fecha-invalida', ahora)).toBe('Sin registro');
  });

  it('retorna "Ahora" cuando han pasado menos de 5 segundos', () => {
    expect(formatearTiempoRelativo('2026-11-28T14:59:58.000Z', ahora)).toBe('Ahora');
    expect(formatearTiempoRelativo('2026-11-28T15:00:05.000Z', ahora)).toBe('Ahora');
  });

  it('formatea segundos, minutos y horas transcurridas', () => {
    expect(formatearTiempoRelativo('2026-11-28T14:59:45.000Z', ahora)).toBe('Hace 15 s');
    expect(formatearTiempoRelativo('2026-11-28T14:57:30.000Z', ahora)).toBe('Hace 2 min');
    expect(formatearTiempoRelativo('2026-11-28T13:00:00.000Z', ahora)).toBe('Hace 2 h');
  });
});

describe('H47 — Utilidades de tiempo y fechas para Supervisión', () => {
  it('identifica correctamente estados cerrados vs activos', () => {
    expect(esEstadoIncidenteCerrado('RESUELTO')).toBe(true);
    expect(esEstadoIncidenteCerrado('NO_ABORDABLE')).toBe(true);
    expect(esEstadoIncidenteCerrado('REPORTADO')).toBe(false);
    expect(esEstadoIncidenteCerrado('VERIFICANDO')).toBe(false);
    expect(esEstadoIncidenteCerrado('EN_ATENCION')).toBe(false);
  });

  it('formatea fecha y hora en zona horaria America/Santiago', () => {
    expect(formatearFechaHoraChile(null)).toBe('Sin registro');
    expect(formatearFechaHoraChile('no-es-fecha')).toBe('Sin registro');
    const resultado = formatearFechaHoraChile('2026-10-15T15:30:00.000Z');
    // En octubre Chile es UTC-3 -> 12:30 del 15-10-2026
    expect(resultado).toMatch(/15[-/]10[-/]2026/);
    expect(resultado).toContain('12:30');
  });

  it('calcula tiempo transcurrido en curso para incidentes activos hasta ahoraMs', () => {
    const ahoraMs = Date.parse('2026-10-15T15:30:00.000Z');
    const res = calcularTiempoTranscurridoIncidente(
      {
        estado: 'EN_ATENCION',
        creadoEn: '2026-10-15T13:00:00.000Z',
        fechaCierre: null,
        actualizadoEn: '2026-10-15T14:00:00.000Z',
      },
      ahoraMs
    );

    expect(res.esCerrado).toBe(false);
    expect(res.minutos).toBe(150);
    expect(res.texto).toBe('2 h 30 min');
  });

  it('calcula tiempo transcurrido al cierre usando fechaCierre para incidentes cerrados', () => {
    const ahoraMs = Date.parse('2026-10-20T15:30:00.000Z');
    const res = calcularTiempoTranscurridoIncidente(
      {
        estado: 'RESUELTO',
        creadoEn: '2026-10-15T10:00:00.000Z',
        fechaCierre: '2026-10-15T11:45:00.000Z',
        actualizadoEn: '2026-10-16T10:00:00.000Z',
      },
      ahoraMs
    );

    expect(res.esCerrado).toBe(true);
    expect(res.minutos).toBe(105);
    expect(res.texto).toBe('1 h 45 min');
  });

  it('usa actualizadoEn como respaldo en incidentes cerrados sin fechaCierre (registros históricos)', () => {
    const ahoraMs = Date.parse('2026-10-25T10:00:00.000Z');
    const res = calcularTiempoTranscurridoIncidente(
      {
        estado: 'NO_ABORDABLE',
        creadoEn: '2026-10-15T08:00:00.000Z',
        fechaCierre: null,
        actualizadoEn: '2026-10-15T08:40:00.000Z',
      },
      ahoraMs
    );

    expect(res.esCerrado).toBe(true);
    expect(res.minutos).toBe(40);
    expect(res.texto).toBe('40 min');
  });

  it('valida rango de fechas (fechaDesde <= fechaHasta y máximo 366 días)', () => {
    expect(validarRangoFechasSupervision('', '')).toBeNull();
    expect(validarRangoFechasSupervision('2026-01-01', '2026-01-31')).toBeNull();
    expect(validarRangoFechasSupervision('2026-01-01', '2027-01-02')).toBeNull(); // 366 días exactos
    expect(validarRangoFechasSupervision('2026-05-10', '2026-05-01')).toContain(
      'no puede ser posterior'
    );
    expect(validarRangoFechasSupervision('2025-01-01', '2026-01-03')).toContain(
      'máximo permitido es de 366 días'
    );
  });
});
