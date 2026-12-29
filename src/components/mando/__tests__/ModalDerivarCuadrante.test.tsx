import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ModalDerivarCuadrante } from '../ModalDerivarCuadrante';
import { incidentesService } from '@/services/incidentesService';
import { ToastProvider } from '@/components/ui/Toast';

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    cuadrantes: [
      { id: 'cua-1', codigo: 'NORTE', nombre: 'Norte' },
      { id: 'cua-2', codigo: 'SUR', nombre: 'Sur' },
      { id: 'cua-3', codigo: 'COSTA', nombre: 'Costa' },
    ],
    resolverId: (nombre: string) =>
      ({ Norte: 'cua-1', Sur: 'cua-2', Costa: 'cua-3' })[nombre],
    cargando: false,
  }),
}));

vi.mock('@/components/maps/PointPreviewMapInner', () => ({
  default: ({
    latitud,
    longitud,
    direccion,
    zoom,
    cuadranteResaltadoId,
    onCuadranteClick,
    testId,
  }: {
    latitud: number;
    longitud: number;
    direccion?: string;
    zoom?: number;
    cuadranteResaltadoId?: string | null;
    onCuadranteClick?: (id: string) => void;
    testId?: string;
  }) => (
    <div
      data-testid={testId || 'mock-point-preview-map'}
      data-lat={String(latitud)}
      data-lng={String(longitud)}
      data-direccion={direccion || ''}
      data-zoom={String(zoom ?? '')}
      data-resaltado={cuadranteResaltadoId || ''}
    >
      <button
        type="button"
        data-testid="mock-click-cuadrante-sur"
        onClick={() => onCuadranteClick?.('cua-2')}
      >
        Seleccionar Sur en mapa
      </button>
    </div>
  ),
}));

describe('ModalDerivarCuadrante', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('preselecciona el cuadrante actual, permite cambiarlo y deriva el incidente', async () => {
    const derivarSpy = vi
      .spyOn(incidentesService, 'derivarCuadrante')
      .mockResolvedValue({
        exito: true,
        mensaje: 'Incidente derivado al Costa exitosamente.',
        estado: 'DERIVADO_CUADRANTE',
        cuadranteId: 'cua-3',
        cuadranteNombre: 'Costa',
      });
    const onSuccess = vi.fn();
    const onClose = vi.fn();

    render(
      <ToastProvider>
        <ModalDerivarCuadrante
          isOpen
          onClose={onClose}
          incidente={{
            id: 'inc-1',
            codigo: 'INC-2026-0001',
            direccion: 'Av. Picarte 1200',
            cuadranteNombre: 'Norte',
            latitud: -39.8142,
            longitud: -73.2459,
            prioridad: 'ALTA',
          }}
          onSuccess={onSuccess}
        />
      </ToastProvider>
    );

    const select = screen.getByLabelText(/Cuadrante destino/i) as HTMLSelectElement;
    expect(select.value).toBe('cua-1');

    fireEvent.change(select, { target: { value: 'cua-3' } });
    fireEvent.click(screen.getByRole('button', { name: /Derivar a Cuadrante/i }));

    await waitFor(() => {
      expect(derivarSpy).toHaveBeenCalledWith('inc-1', 'cua-3');
    });

    expect(onSuccess).toHaveBeenCalledWith({
      incidenteId: 'inc-1',
      cuadranteId: 'cua-3',
      cuadranteNombre: 'Costa',
    });
    expect(onClose).toHaveBeenCalled();
  });

  it('renderiza el mapa con ubicación y límites de cuadrantes y actualiza el selector al hacer clic en un cuadrante', async () => {
    render(
      <ToastProvider>
        <ModalDerivarCuadrante
          isOpen
          onClose={vi.fn()}
          incidente={{
            id: 'inc-map-1',
            codigo: 'INC-2026-0010',
            direccion: 'Av. Alemania 500',
            cuadranteNombre: 'Norte',
            latitud: -39.8191,
            longitud: -73.2415,
            prioridad: 'CRITICA',
          }}
          onSuccess={vi.fn()}
        />
      </ToastProvider>
    );

    const mapaWrapper = screen.getByTestId('mapa-derivar-cuadrante');
    expect(mapaWrapper).toBeInTheDocument();

    const mapa = await screen.findByTestId('mapa-derivar-cuadrante-leaflet');
    expect(mapa.getAttribute('data-lat')).toBe('-39.8191');
    expect(mapa.getAttribute('data-lng')).toBe('-73.2415');
    expect(mapa.getAttribute('data-direccion')).toBe('Av. Alemania 500');
    expect(mapa.getAttribute('data-zoom')).toBe('14');
    expect(mapa.getAttribute('data-resaltado')).toBe('cua-1');

    fireEvent.click(screen.getByTestId('mock-click-cuadrante-sur'));

    const select = screen.getByLabelText(/Cuadrante destino/i) as HTMLSelectElement;
    expect(select.value).toBe('cua-2');
    expect(mapa.getAttribute('data-resaltado')).toBe('cua-2');
  });

  it('deshabilita el botón confirmar si no hay cuadrante seleccionado, muestra fallback sin coordenadas y maneja error de API', async () => {
    vi.spyOn(incidentesService, 'derivarCuadrante').mockResolvedValue({
      exito: false,
      mensaje: 'Cuadrante inactivo o no válido.',
    });
    const onSuccess = vi.fn();

    render(
      <ToastProvider>
        <ModalDerivarCuadrante
          isOpen
          onClose={vi.fn()}
          incidente={{
            id: 'inc-2',
            codigo: 'INC-2026-0002',
            cuadranteNombre: null,
          }}
          onSuccess={onSuccess}
        />
      </ToastProvider>
    );

    expect(
      screen.getByTestId('mapa-derivar-cuadrante-sin-coords')
    ).toBeInTheDocument();

    const btnDerivar = screen.getByRole('button', { name: /Derivar a Cuadrante/i });
    expect(btnDerivar).toBeDisabled();

    fireEvent.change(screen.getByLabelText(/Cuadrante destino/i), {
      target: { value: 'cua-2' },
    });
    expect(btnDerivar).not.toBeDisabled();

    fireEvent.click(btnDerivar);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Cuadrante inactivo o no válido.'
      );
    });
    expect(onSuccess).not.toHaveBeenCalled();
  });
});
