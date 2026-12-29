import { describe, it, expect } from 'vitest';
import {
  compararPrioridadDescendente,
  normalizarPrioridadIncidente,
  obtenerRangoPrioridadIncidente,
} from '../prioridadIncidente';

describe('prioridadIncidente utility', () => {
  it('normaliza prioridades canónicas con tildes, minúsculas y espacios', () => {
    expect(normalizarPrioridadIncidente('CRITICA')).toBe('CRITICA');
    expect(normalizarPrioridadIncidente(' crítica ')).toBe('CRITICA');
    expect(normalizarPrioridadIncidente('Alta')).toBe('ALTA');
    expect(normalizarPrioridadIncidente('MEDIA')).toBe('MEDIA');
    expect(normalizarPrioridadIncidente('baja')).toBe('BAJA');
    expect(normalizarPrioridadIncidente(null)).toBe('DESCONOCIDA');
    expect(normalizarPrioridadIncidente('')).toBe('DESCONOCIDA');
  });

  it('asigna rango descendente de crítica a baja y deja las desconocidas al final', () => {
    expect(obtenerRangoPrioridadIncidente('CRITICA')).toBe(4);
    expect(obtenerRangoPrioridadIncidente('ALTA')).toBe(3);
    expect(obtenerRangoPrioridadIncidente('MEDIA')).toBe(2);
    expect(obtenerRangoPrioridadIncidente('BAJA')).toBe(1);
    expect(obtenerRangoPrioridadIncidente(undefined)).toBe(0);
  });

  it('ordena críticas antes que altas, medias y bajas', () => {
    const prioridades = ['BAJA', 'CRITICA', 'MEDIA', 'ALTA'];

    expect([...prioridades].sort(compararPrioridadDescendente)).toEqual([
      'CRITICA',
      'ALTA',
      'MEDIA',
      'BAJA',
    ]);
  });
});
