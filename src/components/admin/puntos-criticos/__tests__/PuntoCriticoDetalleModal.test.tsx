import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import PuntoCriticoDetalleModal from '../PuntoCriticoDetalleModal';
import type { PuntoCriticoItem } from '@/types/puntoCritico';

vi.mock('@/components/maps/PointPreviewMap', () => ({
  default: (props: { testId?: string; titulo?: string }) => (
    <div data-testid={props.testId || 'mock-mini-mapa'}>{props.titulo}</div>
  ),
}));

const mockPunto: PuntoCriticoItem = {
  id: '40000000-0000-4000-8000-000000000001',
  codigo: 'PC-ANG-01',
  nombre: 'Sector Humedal Angachilla - Pasaje Los Robles',
  descripcion: 'Zona baja con riesgo recurrente de anegamiento por desborde en temporada invernal',
  tipoRiesgo: 'Inundación y anegamiento',
  prioridad: 'ALTA',
  activo: true,
  estadoTexto: 'Activo',
  latitud: -39.8456,
  longitud: -73.2389,
  cuadrante: {
    id: '30000000-0000-4000-8000-000000000002',
    codigo: 'CUA_SUR',
    nombre: 'Cuadrante Sur',
  },
  creadoEn: '2026-06-15T12:00:00.000Z',
};

describe('PuntoCriticoDetalleModal', () => {
  it('no debe renderizar nada si punto es null', () => {
    const { container } = render(
      <PuntoCriticoDetalleModal punto={null} onCerrar={vi.fn()} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('debe desplegar los atributos completos del punto crítico en el modal', () => {
    render(
      <PuntoCriticoDetalleModal punto={mockPunto} onCerrar={vi.fn()} />
    );

    expect(screen.getByText('Ficha Detallada de Punto Crítico')).toBeInTheDocument();
    expect(screen.getByText('PC-ANG-01')).toBeInTheDocument();
    expect(screen.getByText('Sector Humedal Angachilla - Pasaje Los Robles')).toBeInTheDocument();
    expect(
      screen.getByText(/Zona baja con riesgo recurrente de anegamiento/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Inundación y anegamiento')).toBeInTheDocument();
    expect(screen.getByText('Prioridad Alta')).toBeInTheDocument();
    expect(screen.getByText('Cuadrante Sur')).toBeInTheDocument();
    expect(screen.queryByText('CUA_SUR')).toBeNull();
    expect(screen.getByText('-39.8456')).toBeInTheDocument();
    expect(screen.getByText('-73.2389')).toBeInTheDocument();
  });

  it('debe invocar onCerrar al hacer clic en el botón de cerrar del header', () => {
    const handleCerrar = vi.fn();
    render(
      <PuntoCriticoDetalleModal punto={mockPunto} onCerrar={handleCerrar} />
    );

    const btnCerrar = screen.getByRole('button', { name: /Cerrar ventana modal/i });
    fireEvent.click(btnCerrar);

    expect(handleCerrar).toHaveBeenCalledTimes(1);
  });

  it('debe permitir copiar coordenadas al portapapeles desde el modal', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    render(
      <PuntoCriticoDetalleModal punto={mockPunto} onCerrar={vi.fn()} />
    );

    const btnCopiar = screen.getByRole('button', { name: /Copiar Coordenadas/i });
    fireEvent.click(btnCopiar);

    expect(writeTextMock).toHaveBeenCalledWith('-39.8456, -73.2389');
    expect(await screen.findByText('Coordenadas Copiadas')).toBeInTheDocument();
  });

  it('enlaza al Mapa Integral interno (sin target=_blank ni openstreetmap.org) cuando tiene permiso', () => {
    render(<PuntoCriticoDetalleModal punto={mockPunto} onCerrar={vi.fn()} />);

    const linkMapa = screen.getByRole('link', { name: /Ver en Mapa Integral/i });
    expect(linkMapa).toHaveAttribute(
      'href',
      expect.stringContaining('/gestion/supervisor/mapa?lat=-39.8456&lng=-73.2389')
    );
    expect(linkMapa.getAttribute('href')).not.toContain('openstreetmap.org');
    expect(linkMapa).not.toHaveAttribute('target', '_blank');
  });

  it('despliega el mapa pequeño embebido dentro del modal cuando el usuario no tiene permisos para ningún mapa', () => {
    const authSinMapas: AuthContextValue = {
      usuario: {
        id: 'u-sin-mapa',
        rut: '12.345.678-5',
        nombre: 'Operador Puntos',
        email: 'puntos@valdivia.cl',
        rolId: 'rol-op',
        rolNombre: 'Operador',
        rolCodigo: 'OPERADOR',
        cuadranteId: null,
        permisos: ['puntos_criticos:leer'],
      },
      token: 'jwt-test',
      estaAutenticado: true,
      cargando: false,
      login: vi.fn(),
      logout: vi.fn(),
      tienePermiso: (p) => p === 'puntos_criticos:leer',
      tieneAlgunPermiso: (ps) => ps.includes('puntos_criticos:leer'),
      refrescarPerfil: vi.fn(),
    };

    render(
      <AuthContext.Provider value={authSinMapas}>
        <PuntoCriticoDetalleModal punto={mockPunto} onCerrar={vi.fn()} />
      </AuthContext.Provider>
    );

    expect(screen.queryByRole('link', { name: /Ver en Mapa/i })).not.toBeInTheDocument();
    expect(screen.queryByTestId('contenedor-mini-mapa-punto-critico')).not.toBeInTheDocument();

    const btnVerMapa = screen.getByTestId('btn-toggle-mini-mapa-punto-critico');
    fireEvent.click(btnVerMapa);

    expect(screen.getByTestId('contenedor-mini-mapa-punto-critico')).toBeInTheDocument();
    expect(screen.getByTestId('punto-critico-mini-mapa')).toBeInTheDocument();
  });
});
