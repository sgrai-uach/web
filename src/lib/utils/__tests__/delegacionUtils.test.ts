import { describe, it, expect } from 'vitest';
import { obtenerNombreDelegacion } from '../delegacionUtils';

describe('obtenerNombreDelegacion', () => {
  it('resuelve UUIDs conocidos a sus nombres oficiales', () => {
    expect(obtenerNombreDelegacion('30000000-0000-4000-8000-000000000001')).toBe('Polígono Municipal Norte');
    expect(obtenerNombreDelegacion('30000000-0000-4000-8000-000000000002')).toBe('Polígono Municipal Sur');
    expect(obtenerNombreDelegacion('30000000-0000-4000-8000-000000000003')).toBe('Polígono Municipal Costa');
    expect(obtenerNombreDelegacion('30000000-0000-4000-8000-000000000004')).toBe('Polígono Municipal Calle Calle');
  });

  it('resuelve códigos oficiales y alias', () => {
    expect(obtenerNombreDelegacion('DEL_COSTA')).toBe('Polígono Municipal Costa');
    expect(obtenerNombreDelegacion('costa')).toBe('Polígono Municipal Costa');
    expect(obtenerNombreDelegacion('DEL_SUR')).toBe('Polígono Municipal Sur');
    expect(obtenerNombreDelegacion('del_costa')).toBe('Polígono Municipal Costa');
  });

  it('no expone UUIDs desconocidos devolviendo un nombre institucional legible', () => {
    expect(obtenerNombreDelegacion('550e8400-e29b-41d4-a716-446655440000')).toBe('Polígono Municipal');
  });

  it('retorna el nombre tal cual si ya es un texto legible', () => {
    expect(obtenerNombreDelegacion('Polígono Municipal Costa')).toBe('Polígono Municipal Costa');
    expect(obtenerNombreDelegacion('Sector Niebla')).toBe('Sector Niebla');
  });

  it('maneja valores nulos o vacíos con el fallback proporcionado', () => {
    expect(obtenerNombreDelegacion(null)).toBe('');
    expect(obtenerNombreDelegacion(undefined, 'Sin polígono')).toBe('Sin polígono');
    expect(obtenerNombreDelegacion('', 'No asignada')).toBe('No asignada');
  });
});
