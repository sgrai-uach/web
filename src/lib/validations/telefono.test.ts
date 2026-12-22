import { describe, it, expect } from 'vitest';
import {
  validarTelefonoChileno,
  limpiarTelefono,
  normalizarTelefonoParaEnvio,
  formatearTelefonoVisual,
} from './telefono';

describe('validarTelefonoChileno', () => {
  it('debe validar números móviles chilenos válidos', () => {
    expect(validarTelefonoChileno('912345678')).toBe(true);
    expect(validarTelefonoChileno('+56912345678')).toBe(true);
    expect(validarTelefonoChileno('56912345678')).toBe(true);
    expect(validarTelefonoChileno('+56 9 1234 5678')).toBe(true);
    expect(validarTelefonoChileno('9-1234-5678')).toBe(true);
  });

  it('debe validar teléfonos fijos chilenos válidos (Valdivia 63, RM 2, VoIP 44)', () => {
    expect(validarTelefonoChileno('632220000')).toBe(true);
    expect(validarTelefonoChileno('+56632220000')).toBe(true);
    expect(validarTelefonoChileno('+56 (63) 228-8600')).toBe(true);
    expect(validarTelefonoChileno('221234567')).toBe(true);
    expect(validarTelefonoChileno('442123456')).toBe(true);
  });

  it('debe rechazar números de teléfono vacíos o con solo espacios (obligatorio)', () => {
    expect(validarTelefonoChileno('')).toBe(false);
    expect(validarTelefonoChileno('   ')).toBe(false);
    // @ts-expect-error probando entrada nula
    expect(validarTelefonoChileno(null)).toBe(false);
  });

  it('debe rechazar números con longitud incorrecta o caracteres alfabéticos', () => {
    expect(validarTelefonoChileno('12345')).toBe(false);
    expect(validarTelefonoChileno('91234567890123')).toBe(false);
    expect(validarTelefonoChileno('91234567a')).toBe(false);
    expect(validarTelefonoChileno('telefono123')).toBe(false);
    expect(validarTelefonoChileno('+5491122334455')).toBe(false);
  });

  it('debe rechazar números que comiencen con 0 o 1', () => {
    expect(validarTelefonoChileno('012345678')).toBe(false);
    expect(validarTelefonoChileno('112345678')).toBe(false);
  });
});

describe('limpiarTelefono', () => {
  it('debe limpiar correctamente caracteres de formato', () => {
    expect(limpiarTelefono('+56 9 (1234) - 5678')).toBe('+56912345678');
    expect(limpiarTelefono('  912345678  ')).toBe('912345678');
  });
});

describe('normalizarTelefonoParaEnvio', () => {
  it('debe agregar prefijo +56 si tiene 9 dígitos', () => {
    expect(normalizarTelefonoParaEnvio('912345678')).toBe('+56912345678');
    expect(normalizarTelefonoParaEnvio('632220000')).toBe('+56632220000');
  });

  it('debe conservar formato internacional si ya lo incluye', () => {
    expect(normalizarTelefonoParaEnvio('+56912345678')).toBe('+56912345678');
    expect(normalizarTelefonoParaEnvio('+56 9 1234 5678')).toBe('+56912345678');
  });
});

describe('formatearTelefonoVisual', () => {
  it('formatea móviles, fijos RM y fijos regionales de forma legible', () => {
    expect(formatearTelefonoVisual('+56912345678')).toBe('+56 9 1234 5678');
    expect(formatearTelefonoVisual('+56221234567')).toBe('+56 2 2123 4567');
    expect(formatearTelefonoVisual('+56632288600')).toBe('+56 63 228 8600');
  });

  it('preserva valores enmascarados PII', () => {
    expect(formatearTelefonoVisual('+56 9 **** 3344')).toBe('+56 9 **** 3344');
    expect(formatearTelefonoVisual(null)).toBe('');
  });
});
