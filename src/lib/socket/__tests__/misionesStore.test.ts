import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  actualizarEstadoMisionTiempoReal,
  clearMisionesRealtimeStore,
  esEstadoMisionTerminal,
  getEstadoTiempoRealMision,
  getFechaInicioTiempoRealMision,
  getHitosTiempoRealMision,
  getSnapshotEstadosMisiones,
  registrarHitoMisionTiempoReal,
  resolverEstadoMisionConCache,
  subscribeMisionesRealtime,
} from '../misionesStore';

describe('misionesStore (HU-42)', () => {
  beforeEach(() => {
    clearMisionesRealtimeStore();
  });

  it('registra hito LLEGADA_TERRENO, actualiza estado, fechaInicio y notifica suscriptores', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeMisionesRealtime(listener);

    registrarHitoMisionTiempoReal({
      misionId: 'mis-store-1',
      codigoMision: 'MIS-2026-0010',
      hitoId: 'hito-1',
      hito: 'LLEGADA_TERRENO',
      descripcion: 'Cuadrilla en terreno',
      latitud: -39.81422,
      longitud: -73.24589,
      registradoPor: { id: 'usr-1', nombre: 'Juan Pérez' },
      registradoEn: '2026-11-17T22:00:00.000Z',
      nuevoEstadoMision: 'EN_CURSO',
    });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(getEstadoTiempoRealMision('mis-store-1')).toBe('EN_CURSO');
    expect(getFechaInicioTiempoRealMision('mis-store-1')).toBe('2026-11-17T22:00:00.000Z');
    expect(getHitosTiempoRealMision('mis-store-1')).toHaveLength(1);
    expect(getSnapshotEstadosMisiones()['mis-store-1']).toBe('EN_CURSO');

    unsubscribe();
  });

  it('protege estados terminales (COMPLETADA, RECHAZADA, CANCELADA) frente a caché EN_CURSO', () => {
    actualizarEstadoMisionTiempoReal({
      misionId: 'mis-term-1',
      estado: 'EN_CURSO',
    });

    expect(getEstadoTiempoRealMision('mis-term-1')).toBe('EN_CURSO');
    expect(esEstadoMisionTerminal('COMPLETADA')).toBe(true);
    expect(esEstadoMisionTerminal('RECHAZADA')).toBe(true);
    expect(esEstadoMisionTerminal('CANCELADA')).toBe(true);
    expect(esEstadoMisionTerminal('EN_CURSO')).toBe(false);

    expect(resolverEstadoMisionConCache('mis-term-1', 'COMPLETADA')).toBe('COMPLETADA');
    expect(resolverEstadoMisionConCache('mis-term-1', 'RECHAZADA')).toBe('RECHAZADA');
    expect(resolverEstadoMisionConCache('mis-term-1', 'CANCELADA')).toBe('CANCELADA');
    expect(resolverEstadoMisionConCache('mis-term-1', 'DESPACHADA')).toBe('EN_CURSO');
  });

  it('extrae hito anidado desde mision:actualizada sin duplicarlo', () => {
    actualizarEstadoMisionTiempoReal({
      misionId: 'mis-nested-1',
      codigo: 'MIS-2026-0099',
      estado: 'EN_CURSO',
      fechaInicio: '2026-11-17T22:10:00.000Z',
      hito: {
        hitoId: 'h-99',
        hito: 'LLEGADA_TERRENO',
        descripcion: 'Arribo desde mision:actualizada',
        latitud: -39.81,
        longitud: -73.24,
        registradoPor: { id: 'usr-9', nombre: 'Delegada Sur' },
        registradoEn: '2026-11-17T22:10:00.000Z',
      },
    });

    expect(getFechaInicioTiempoRealMision('mis-nested-1')).toBe('2026-11-17T22:10:00.000Z');
    const hitos = getHitosTiempoRealMision('mis-nested-1');
    expect(hitos).toHaveLength(1);
    expect(hitos[0].registradoPorNombre).toBe('Delegada Sur');
  });
});
