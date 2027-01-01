import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import AppFooter from '../AppFooter';

describe('AppFooter', () => {
  it('renderiza la variante internal con tipografía nítida y sin imagen diminuta ilegible', () => {
    render(<AppFooter />);

    expect(screen.getByText('SGRAI')).toBeInTheDocument();
    expect(
      screen.getByText('Sistema de Gestión de Recursos para Atención de Incidentes')
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Ilustre Municipalidad de Valdivia/i)
    ).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renderiza la variante citizen con logo legible, canales y sin mencionar SGRAI', () => {
    render(<AppFooter variant="citizen" />);

    const logo = screen.getByAltText(
      'Ilustre Municipalidad de Valdivia — Contigo Valdivia sí puede'
    );
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute('src', '/branding/logo-slogan-blanco.png');

    expect(
      screen.getByText('Dirección de Gestión de Riesgos de Desastres')
    ).toBeInTheDocument();

    const emergencyLink = screen.getByRole('link', {
      name: /Llamar a emergencias municipales al número \+56 63 228 8600/i,
    });
    expect(emergencyLink).toHaveAttribute('href', 'tel:+56632288600');

    expect(
      screen.getByRole('link', { name: /Noticias del municipio/i })
    ).toHaveAttribute('href', expect.stringContaining('munivaldivia.cl/noticias'));
    expect(
      screen.getByRole('link', { name: /munivaldivia\.cl/i })
    ).toHaveAttribute('href', expect.stringContaining('munivaldivia.cl'));

    expect(
      screen.getByRole('link', { name: /Facebook oficial de la Municipalidad de Valdivia/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /X \(Twitter\) oficial de la Municipalidad de Valdivia/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /YouTube oficial de la Municipalidad de Valdivia/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Instagram oficial de la Municipalidad de Valdivia/i })
    ).toBeInTheDocument();

    expect(screen.queryByText(/SGRAI/i)).not.toBeInTheDocument();
  });

  it('renderiza la variante public con logo oficial legible, canales y referencia a SGRAI', () => {
    render(<AppFooter variant="public" />);

    const logo = screen.getByAltText(
      'Ilustre Municipalidad de Valdivia — Contigo Valdivia sí puede'
    );
    expect(logo).toHaveAttribute('src', '/branding/logo-slogan-blanco.png');
    expect(screen.getByText(/\(SGRAI\)/)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Noticias del municipio/i })
    ).toBeInTheDocument();
  });
});
