import { describe, it, expect } from 'vitest';
import { obtenerNombreCuadrante } from '../cuadranteUtils';

describe('obtenerNombreCuadrante', () => {
  it('resuelve UUIDs conocidos a sus nombres oficiales', () => {
    expect(obtenerNombreCuadrante('30000000-0000-4000-8000-000000000001')).toBe('Cuadrante Norte');
    expect(obtenerNombreCuadrante('30000000-0000-4000-8000-000000000002')).toBe('Cuadrante Sur');
    expect(obtenerNombreCuadrante('30000000-0000-4000-8000-000000000003')).toBe('Cuadrante Costa');
    expect(obtenerNombreCuadrante('30000000-0000-4000-8000-000000000004')).toBe('Cuadrante Calle Calle');
  });

  it('resuelve códigos oficiales y alias', () => {
    expect(obtenerNombreCuadrante('CUA_COSTA')).toBe('Cuadrante Costa');
    expect(obtenerNombreCuadrante('costa')).toBe('Cuadrante Costa');
    expect(obtenerNombreCuadrante('CUA_SUR')).toBe('Cuadrante Sur');
    expect(obtenerNombreCuadrante('cua_costa')).toBe('Cuadrante Costa');
  });

  it('no expone UUIDs desconocidos devolviendo un nombre institucional legible', () => {
    expect(obtenerNombreCuadrante('550e8400-e29b-41d4-a716-446655440000')).toBe('Cuadrante');
  });

  it('retorna el nombre tal cual si ya es un texto legible', () => {
    expect(obtenerNombreCuadrante('Cuadrante Costa')).toBe('Cuadrante Costa');
    expect(obtenerNombreCuadrante('Sector Niebla')).toBe('Sector Niebla');
  });

  it('maneja valores nulos o vacíos con el fallback proporcionado', () => {
    expect(obtenerNombreCuadrante(null)).toBe('');
    expect(obtenerNombreCuadrante(undefined, 'Sin cuadrante')).toBe('Sin cuadrante');
    expect(obtenerNombreCuadrante('', 'No asignada')).toBe('No asignada');
  });
});
