import React from 'react';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChatInput } from '../ChatInput';
import * as geocoding from '@/lib/maps/geocoding';

vi.mock('@/components/maps/LocationPickerMap', () => ({
  default: ({
    latitud,
    longitud,
    soloMapa,
    onUserSelectLocation,
  }: {
    latitud?: number | null;
    longitud?: number | null;
    soloMapa?: boolean;
    onUserSelectLocation?: (coords: { latitud: number; longitud: number }) => void;
  }) => (
    <div
      data-testid="mock-location-picker-map"
      data-solo-mapa={String(Boolean(soloMapa))}
    >
      <span data-testid="mock-map-coords">
        {latitud != null && longitud != null ? `${latitud},${longitud}` : 'sin-coords'}
      </span>
      <button
        type="button"
        onClick={() =>
          onUserSelectLocation?.({ latitud: -39.8195, longitud: -73.2411 })
        }
      >
        Simular ajuste de pin
      </button>
    </div>
  ),
}));

describe('ChatInput', () => {
  const originalGeolocation = navigator.geolocation;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: originalGeolocation,
    });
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

  it('mantiene el chat despejado al inicio y delega directo si la dirección es muy corta', () => {
    const onEnviar = vi.fn();
    render(
      <ChatInput
        pasoActual="DIRECCION"
        isBotTyping={false}
        errorMensaje={null}
        onEnviar={onEnviar}
      />
    );

    // No debe haber mapa ni modal abierto inicialmente
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByTestId('mock-location-picker-map')).toBeNull();

    fireEvent.change(screen.getByLabelText('Campo de respuesta'), {
      target: { value: 'Av.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /enviar/i }));

    expect(onEnviar).toHaveBeenCalledWith('Av.');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('abre el modal solo-mapa al enviar dirección válida, permite ajustar el pin y confirma manteniendo la dirección escrita', async () => {
    const onEnviar = vi.fn();
    const onUbicacionObtenida = vi.fn();

    vi.spyOn(geocoding, 'geocodificarDireccionDetalladaEnValdivia').mockResolvedValueOnce({
      coordenadas: {
        latitud: -39.8175,
        longitud: -73.2412,
      },
      fuente: 'nominatim',
      esAproximada: false,
      direccionResuelta: 'Mi Pasaje Real 123, Valdivia',
    });

    render(
      <ChatInput
        pasoActual="DIRECCION"
        isBotTyping={false}
        errorMensaje={null}
        onEnviar={onEnviar}
        onUbicacionObtenida={onUbicacionObtenida}
      />
    );

    fireEvent.change(screen.getByLabelText('Campo de respuesta'), {
      target: { value: 'Mi Pasaje Real 123, Valdivia' },
    });
    fireEvent.click(screen.getByRole('button', { name: /enviar/i }));

    // Todavía no se envía al chat hasta confirmar en el modal
    expect(onEnviar).not.toHaveBeenCalled();

    const modal = await screen.findByRole('dialog');
    expect(modal).toBeDefined();
    expect(screen.getByText('Confirma la ubicación')).toBeDefined();
    expect(screen.getByText('Mi Pasaje Real 123, Valdivia')).toBeDefined();

    const mapEl = await screen.findByTestId('mock-location-picker-map');
    expect(mapEl.getAttribute('data-solo-mapa')).toBe('true');

    await waitFor(() => {
      expect(screen.getByTestId('mock-map-coords').textContent).toBe('-39.8175,-73.2412');
    });

    // El usuario ajusta el pin manualmente porque la geocodificación no era exacta
    fireEvent.click(screen.getByRole('button', { name: 'Simular ajuste de pin' }));
    expect(screen.getByTestId('mock-map-coords').textContent).toBe('-39.8195,-73.2411');
    expect(screen.getByText('Ubicación ajustada manualmente en el mapa')).toBeDefined();

    // Confirma ubicación
    fireEvent.click(screen.getByRole('button', { name: /confirmar ubicación/i }));

    expect(onUbicacionObtenida).toHaveBeenCalledWith(-39.8195, -73.2411);
    expect(onEnviar).toHaveBeenCalledWith('Mi Pasaje Real 123, Valdivia');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('cierra el modal sin enviar y conserva el texto si el usuario presiona Editar dirección', async () => {
    const onEnviar = vi.fn();
    vi.spyOn(geocoding, 'geocodificarDireccionDetalladaEnValdivia').mockResolvedValueOnce({
      coordenadas: {
        latitud: -39.8175,
        longitud: -73.2412,
      },
      fuente: 'nominatim',
      esAproximada: false,
      direccionResuelta: 'Av. Picarte 2000, Valdivia',
    });

    render(
      <ChatInput
        pasoActual="DIRECCION"
        isBotTyping={false}
        errorMensaje={null}
        onEnviar={onEnviar}
      />
    );

    const input = screen.getByLabelText('Campo de respuesta') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Av. Picarte 2000' } });
    fireEvent.click(screen.getByRole('button', { name: /enviar/i }));

    await screen.findByRole('dialog');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /confirmar ubicación/i })).not.toBeDisabled();
    });

    fireEvent.click(screen.getByRole('button', { name: /editar dirección/i }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onEnviar).not.toHaveBeenCalled();
    expect(input.value).toBe('Av. Picarte 2000');
  });

  it('usa las coordenadas GPS obtenidas previamente al abrir el modal sin sobrescribirlas', async () => {
    const onEnviar = vi.fn();
    const onUbicacionObtenida = vi.fn();
    const geocodeSpy = vi.spyOn(geocoding, 'geocodificarDireccionDetalladaEnValdivia');
    vi.spyOn(geocoding, 'geocodificacionInversaEnValdivia').mockResolvedValueOnce(
      'Calle Arauco 123, Centro'
    );

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((success) => {
          success({ coords: { latitude: -39.8164, longitude: -73.2443 } });
        }),
      },
    });

    render(
      <ChatInput
        pasoActual="DIRECCION"
        isBotTyping={false}
        errorMensaje={null}
        onEnviar={onEnviar}
        onUbicacionObtenida={onUbicacionObtenida}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /usar mi ubicación actual/i }));

    await waitFor(() => {
      expect((screen.getByLabelText('Campo de respuesta') as HTMLInputElement).value).toBe(
        'Calle Arauco 123, Centro'
      );
    });

    fireEvent.click(screen.getByRole('button', { name: /enviar/i }));

    await screen.findByRole('dialog');
    expect(geocodeSpy).not.toHaveBeenCalled();
    expect(screen.getByTestId('mock-map-coords').textContent).toBe('-39.8164,-73.2443');
  });

  it('posiciona pines distintos al ingresar dos direcciones diferentes', async () => {
    const onEnviar = vi.fn();
    vi.spyOn(geocoding, 'geocodificarDireccionDetalladaEnValdivia')
      .mockResolvedValueOnce({
        coordenadas: { latitud: -39.8125, longitud: -73.2443 },
        fuente: 'nominatim',
        esAproximada: false,
        direccionResuelta: 'Av. Alemania 100, Valdivia',
      })
      .mockResolvedValueOnce({
        coordenadas: { latitud: -39.8256, longitud: -73.2321 },
        fuente: 'nominatim',
        esAproximada: false,
        direccionResuelta: 'Av. Picarte 2000, Valdivia',
      });

    render(
      <ChatInput
        pasoActual="DIRECCION"
        isBotTyping={false}
        errorMensaje={null}
        onEnviar={onEnviar}
      />
    );

    const input = screen.getByLabelText('Campo de respuesta');
    fireEvent.change(input, { target: { value: 'Av. Alemania 100' } });
    fireEvent.click(screen.getByRole('button', { name: /enviar/i }));

    await waitFor(() => {
      expect(screen.getByTestId('mock-map-coords').textContent).toBe('-39.8125,-73.2443');
    });

    fireEvent.click(screen.getByRole('button', { name: /editar dirección/i }));
    fireEvent.change(input, { target: { value: 'Av. Picarte 2000' } });
    fireEvent.click(screen.getByRole('button', { name: /enviar/i }));

    await waitFor(() => {
      expect(screen.getByTestId('mock-map-coords').textContent).toBe('-39.8256,-73.2321');
    });
  });

  it('muestra aviso de ubicación aproximada cuando fuente es sector', async () => {
    vi.spyOn(geocoding, 'geocodificarDireccionDetalladaEnValdivia').mockResolvedValueOnce({
      coordenadas: { latitud: -39.8667, longitud: -73.3986 },
      fuente: 'sector',
      esAproximada: true,
      direccionResuelta: 'Sector Niebla, Valdivia',
    });

    render(
      <ChatInput
        pasoActual="DIRECCION"
        isBotTyping={false}
        errorMensaje={null}
        onEnviar={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText('Campo de respuesta'), {
      target: { value: 'Pasaje Sin Nombre, Niebla' },
    });
    fireEvent.click(screen.getByRole('button', { name: /enviar/i }));

    await waitFor(() => {
      expect(
        screen.getByText(
          'Ubicación aproximada al sector. Toca el mapa o arrastra el pin para mayor precisión.'
        )
      ).toBeDefined();
    });
  });

  it('muestra el mapa sin pin falso y limpia coordenadas previas en MODIFICAR_DIRECCION si no hay coincidencia', async () => {
    const onEnviar = vi.fn();
    const onLimpiarUbicacion = vi.fn();
    vi.spyOn(geocoding, 'geocodificarDireccionDetalladaEnValdivia').mockResolvedValueOnce({
      coordenadas: null,
      fuente: 'sin_coincidencia',
      esAproximada: true,
      direccionResuelta: null,
    });

    render(
      <ChatInput
        pasoActual="MODIFICAR_DIRECCION"
        isBotTyping={false}
        errorMensaje={null}
        onEnviar={onEnviar}
        onLimpiarUbicacion={onLimpiarUbicacion}
        coordenadasActuales={{ latitud: -39.81422, longitud: -73.24589 }}
        direccionInicial="Dirección Antigua 100"
      />
    );

    fireEvent.change(screen.getByLabelText('Campo de respuesta'), {
      target: { value: 'Calle Inexistente 99999' },
    });
    fireEvent.click(screen.getByRole('button', { name: /enviar/i }));

    await waitFor(() => {
      expect(screen.getByTestId('mock-map-coords').textContent).toBe('sin-coords');
      expect(
        screen.getByText(
          'No encontramos esa dirección exacta en el mapa. Toca el mapa para marcar el punto exacto.'
        )
      ).toBeDefined();
    });

    fireEvent.click(screen.getByRole('button', { name: /confirmar ubicación/i }));
    expect(onLimpiarUbicacion).toHaveBeenCalledTimes(1);
    expect(onEnviar).toHaveBeenCalledWith('Calle Inexistente 99999');
  });
});
