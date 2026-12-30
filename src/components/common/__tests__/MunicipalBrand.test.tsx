import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MunicipalBrand from '../MunicipalBrand';

describe('MunicipalBrand', () => {
  it('renderiza la variante vertical-white con el logo oficial de la Municipalidad de Valdivia', () => {
    render(<MunicipalBrand variant="vertical-white" />);
    const img = screen.getByAltText('Ilustre Municipalidad de Valdivia');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', '/branding/logo-valdivia-blanco.png');
  });

  it('renderiza la bajada de dirección DGRD (Forma 2) cuando showDirection es true', () => {
    render(<MunicipalBrand variant="vertical-white" showDirection />);
    expect(
      screen.getByText('Dirección de Gestión de Riesgos de Desastres')
    ).toBeInTheDocument();
  });

  it('renderiza la variante slogan-white con el eslogan oficial', () => {
    render(<MunicipalBrand variant="slogan-white" />);
    const img = screen.getByAltText(
      'Ilustre Municipalidad de Valdivia — Contigo Valdivia sí puede'
    );
    expect(img).toHaveAttribute('src', '/branding/logo-slogan-blanco.png');
  });
});
