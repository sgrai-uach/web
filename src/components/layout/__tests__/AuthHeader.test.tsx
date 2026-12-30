import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import AuthHeader from '../AuthHeader';

describe('AuthHeader', () => {
  it('renderiza el logotipo oficial municipal y la bajada de la DGRD sin widget de sesión', () => {
    render(<AuthHeader />);

    const img = screen.getByAltText('Ilustre Municipalidad de Valdivia');
    expect(img).toHaveAttribute('src', '/branding/logo-valdivia-blanco.png');
    expect(
      screen.getByText('Dirección de Gestión de Riesgos de Desastres')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Volver al Portal/i })
    ).toHaveAttribute('href', '/');
    expect(screen.queryByTestId('header-user-widget')).not.toBeInTheDocument();
  });
});
