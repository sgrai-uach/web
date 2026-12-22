import { describe, it, expect } from 'vitest';
import {
  calcularDvRut,
  validarRutChileno,
  normalizarRut,
  formatearRut,
  formatearRutVisual,
  formatearRutEnVivo,
  formatearIdentificadorLoginEnVivo,
} from './rut';

describe('validarRutChileno', () => {
  it('debe validar correctamente RUTs cortos (1 a 6 dígitos) con Módulo 11', () => {
    expect(calcularDvRut('1')).toBe('9');
    expect(validarRutChileno('1-9')).toBe(true);
    expect(validarRutChileno('19')).toBe(true);
    expect(validarRutChileno('2-7')).toBe(true);
    expect(validarRutChileno('6-K')).toBe(true);
    expect(validarRutChileno('10-8')).toBe(true);
    expect(validarRutChileno('1.234-3')).toBe(true);
    expect(validarRutChileno('1234-3')).toBe(true);
  });

  it('debe validar correctamente RUTs con dígito verificador numérico', () => {
    expect(validarRutChileno('11.111.111-1')).toBe(true);
    expect(validarRutChileno('11111111-1')).toBe(true);
    expect(validarRutChileno('111111111')).toBe(true);
    expect(validarRutChileno('12.345.678-5')).toBe(true);
    expect(validarRutChileno('12345678-5')).toBe(true);
  });

  it('debe validar correctamente RUTs terminados en K (mayúscula y minúscula)', () => {
    expect(validarRutChileno('11.111.112-K')).toBe(true);
    expect(validarRutChileno('11111112-k')).toBe(true);
  });

  it('debe validar correctamente RUTs con dígito verificador 0', () => {
    expect(validarRutChileno('14.000.000-0')).toBe(true);
    expect(validarRutChileno('14000000-0')).toBe(true);
  });

  it('debe rechazar RUT 1-7, cuerpo 0, DV erróneos, prefijos basura y puntos mal ubicados', () => {
    expect(validarRutChileno('1-7')).toBe(false);
    expect(validarRutChileno('0-0')).toBe(false);
    expect(validarRutChileno('00000000-0')).toBe(false);
    expect(validarRutChileno('11.111.111-2')).toBe(false);
    expect(validarRutChileno('11111111-9')).toBe(false);
    expect(validarRutChileno('12.345.678-9')).toBe(false);
    expect(validarRutChileno('RUT: 12.345.678-5')).toBe(false);
    expect(validarRutChileno('12.34.567-8')).toBe(false);
  });

  it('debe rechazar cadenas vacías o con longitud inválida', () => {
    expect(validarRutChileno('')).toBe(false);
    expect(validarRutChileno('1')).toBe(false);
    expect(validarRutChileno('12345')).toBe(false);
    expect(validarRutChileno('1234567890123')).toBe(false);
    expect(validarRutChileno('abcdef-g')).toBe(false);
  });
});

describe('normalizarRut / formatearRut / formatearRutVisual', () => {
  it('normaliza al formato canónico sin puntos XXXXXXXX-Y', () => {
    expect(normalizarRut('1-9')).toBe('1-9');
    expect(normalizarRut('0001-9')).toBe('1-9');
    expect(normalizarRut('1.234-3')).toBe('1234-3');
    expect(normalizarRut('12.345.678-5')).toBe('12345678-5');
    expect(normalizarRut('11111112-k')).toBe('11111112-K');
  });

  it('debe formatear correctamente con guión sin puntos por defecto', () => {
    expect(formatearRut('111111111')).toBe('11111111-1');
    expect(formatearRut('11.111.111-1')).toBe('11111111-1');
    expect(formatearRut('19')).toBe('1-9');
  });

  it('debe formatear con puntos y guión si se solicita', () => {
    expect(formatearRut('111111111', true)).toBe('11.111.111-1');
    expect(formatearRut('123456785', true)).toBe('12.345.678-5');
    expect(formatearRut('12343', true)).toBe('1.234-3');
    expect(formatearRut('19', true)).toBe('1-9');
  });

  it('formatearRutVisual preserva valores enmascarados PII', () => {
    expect(formatearRutVisual('12345678-5')).toBe('12.345.678-5');
    expect(formatearRutVisual('12.***.***-5')).toBe('12.***.***-5');
    expect(formatearRutVisual('***-9')).toBe('***-9');
    expect(formatearRutVisual(null)).toBe('');
  });

  it('formatearRutEnVivo y formatearIdentificadorLoginEnVivo formatean RUTs sin alterar correos', () => {
    expect(formatearRutEnVivo('123456785')).toBe('12.345.678-5');
    expect(formatearRutEnVivo('12345678k')).toBe('12.345.678-K');
    expect(formatearIdentificadorLoginEnVivo('123456785')).toBe('12.345.678-5');
    expect(formatearIdentificadorLoginEnVivo('juan@valdivia.cl')).toBe('juan@valdivia.cl');
    expect(formatearIdentificadorLoginEnVivo('karen@valdivia.cl')).toBe('karen@valdivia.cl');
  });
});
