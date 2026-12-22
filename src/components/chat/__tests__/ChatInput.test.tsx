import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChatInput } from '../ChatInput';

describe('ChatInput', () => {
  const originalGeolocation = navigator.geolocation;

  afterEach(() => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: originalGeolocation,
    });
    vi.restoreAllMocks();
  });

  const mockGeolocationError = () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((_success, error) => {
          error?.({ code: 1, message: 'Permission denied' });
        }),
      },
    });
  };

  it('muestra alerta de geolocalización cuando falla en DIRECCION y la oculta al cambiar de paso', () => {
    mockGeolocationError();

    const { rerender } = render(
      <ChatInput
        pasoActual="DIRECCION"
        isBotTyping={false}
        errorMensaje={null}
        onEnviar={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /usar mi ubicación actual/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'No pudimos obtener tu ubicación actual. Verifica los permisos del navegador.'
    );

    rerender(
      <ChatInput
        pasoActual="DESCRIPCION"
        isBotTyping={false}
        errorMensaje={null}
        onEnviar={vi.fn()}
      />
    );

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('limpia el error de geolocalización al escribir en el campo de dirección', () => {
    mockGeolocationError();

    render(
      <ChatInput
        pasoActual="DIRECCION"
        isBotTyping={false}
        errorMensaje={null}
        onEnviar={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /usar mi ubicación actual/i }));
    expect(screen.getByRole('alert')).toBeDefined();

    fireEvent.change(screen.getByLabelText('Campo de respuesta'), {
      target: { value: 'Av. Alemania 550' },
    });

    expect(screen.queryByRole('alert')).toBeNull();
  });
});
