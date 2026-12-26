import { describe, expect, it } from 'vitest';
import {
  compararBooleano,
  compararFechaIso,
  compararNumero,
  compararPrioridad,
  compararTextoEsCl,
  toggleSortDirection,
} from '../tableSortUtils';

describe('tableSortUtils', () => {
  it('toggleSortDirection alterna dirección cuando el campo ya está activo', () => {
    expect(toggleSortDirection('codigo', 'asc', 'codigo')).toEqual({
      field: 'codigo',
      direction: 'desc',
    });
    expect(toggleSortDirection('codigo', 'desc', 'codigo')).toEqual({
      field: 'codigo',
      direction: 'asc',
    });
  });

  it('toggleSortDirection inicia en asc por defecto o desc para defaultDescFields', () => {
    expect(toggleSortDirection('codigo', 'desc', 'nombre')).toEqual({
      field: 'nombre',
      direction: 'asc',
    });
    expect(toggleSortDirection('codigo', 'asc', 'creadoEn', ['creadoEn'])).toEqual({
      field: 'creadoEn',
      direction: 'desc',
    });
  });

  it('compararTextoEsCl ordena en español y maneja nulos', () => {
    expect(compararTextoEsCl('Árbol', 'Casa', 'asc')).toBeLessThan(0);
    expect(compararTextoEsCl('Casa', 'Árbol', 'desc')).toBeLessThan(0);
    expect(compararTextoEsCl(null, 'Casa', 'asc')).toBeLessThan(0);
    expect(compararTextoEsCl(null, null, 'asc')).toBe(0);
  });

  it('compararNumero ordena números y maneja nulos', () => {
    expect(compararNumero(10, 25, 'asc')).toBeLessThan(0);
    expect(compararNumero(10, 25, 'desc')).toBeGreaterThan(0);
    expect(compararNumero(null, 5, 'asc')).toBeLessThan(0);
  });

  it('compararFechaIso ordena fechas ISO y maneja nulos', () => {
    expect(
      compararFechaIso('2026-12-20T10:00:00Z', '2026-12-25T10:00:00Z', 'asc')
    ).toBeLessThan(0);
    expect(
      compararFechaIso('2026-12-20T10:00:00Z', '2026-12-25T10:00:00Z', 'desc')
    ).toBeGreaterThan(0);
    expect(compararFechaIso(null, '2026-12-25T10:00:00Z', 'asc')).toBeLessThan(0);
  });

  it('compararBooleano ordena booleanos según dirección', () => {
    expect(compararBooleano(false, true, 'asc')).toBeLessThan(0);
    expect(compararBooleano(true, false, 'desc')).toBeLessThan(0);
  });

  it('compararPrioridad respeta la jerarquía CRITICA > ALTA > MEDIA > BAJA', () => {
    expect(compararPrioridad('BAJA', 'CRITICA', 'asc')).toBeLessThan(0);
    expect(compararPrioridad('CRITICA', 'ALTA', 'desc')).toBeLessThan(0);
  });
});
