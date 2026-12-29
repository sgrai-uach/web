import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import { useDestinoMapaInterno } from '../useDestinoMapaInterno';
import type { TipoMapaDestino } from '@/lib/maps/mapaLinks';

function Probe({ preferido }: { preferido: TipoMapaDestino }) {
  const { destino, etiquetaDestino, tieneAccesoMapa, construirUrl } =
    useDestinoMapaInterno(preferido);
  const url = construirUrl({ latitud: -39.8142, longitud: -73.2459, etiqueta: 'Test' });

  return (
    <div>
      <span data-testid="destino">{destino ?? 'NONE'}</span>
      <span data-testid="etiqueta">{etiquetaDestino ?? 'NONE'}</span>
      <span data-testid="acceso">{String(tieneAccesoMapa)}</span>
      <span data-testid="url">{url ?? 'NONE'}</span>
    </div>
  );
}

function crearAuthContext(
  permisos: string[],
  rolCodigo = 'USER'
): AuthContextValue {
  return {
    usuario: {
      id: 'u-1',
      rut: '12.345.678-5',
      nombre: 'Usuario Prueba',
      email: 'prueba@valdivia.cl',
      rolId: 'rol-1',
      rolNombre: 'Rol Prueba',
      rolCodigo,
      cuadranteId: null,
      permisos,
    },
    token: 'jwt-test',
    estaAutenticado: true,
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (p) => permisos.includes(p),
    tieneAlgunPermiso: (ps) => ps.some((p) => permisos.includes(p)),
    refrescarPerfil: vi.fn(),
  };
}

describe('useDestinoMapaInterno', () => {
  it('usa el mapa preferido cuando no existe contexto de sesión montado', () => {
    render(<Probe preferido="integral" />);
    expect(screen.getByTestId('destino')).toHaveTextContent('integral');
    expect(screen.getByTestId('etiqueta')).toHaveTextContent('Mapa Integral');
    expect(screen.getByTestId('url')).toHaveTextContent('/gestion/supervisor/mapa?');
  });

  it('hace fallback a Mapa Integral cuando prefiere operativo pero solo tiene geolocalizacion:mapa:leer', () => {
    const auth = crearAuthContext(['geolocalizacion:mapa:leer'], 'SUPERVISOR');
    render(
      <AuthContext.Provider value={auth}>
        <Probe preferido="operativo" />
      </AuthContext.Provider>
    );

    expect(screen.getByTestId('destino')).toHaveTextContent('integral');
    expect(screen.getByTestId('etiqueta')).toHaveTextContent('Mapa Integral');
    expect(screen.getByTestId('url')).toHaveTextContent('/gestion/supervisor/mapa?');
  });

  it('hace fallback a Mapa Operativo cuando prefiere integral pero solo tiene incidentes:kanban', () => {
    const auth = crearAuthContext(['incidentes:kanban'], 'ENCARGADO');
    render(
      <AuthContext.Provider value={auth}>
        <Probe preferido="integral" />
      </AuthContext.Provider>
    );

    expect(screen.getByTestId('destino')).toHaveTextContent('operativo');
    expect(screen.getByTestId('etiqueta')).toHaveTextContent('Mapa Operativo');
    expect(screen.getByTestId('url')).toHaveTextContent(
      '/gestion/centro-incidentes?vista=mapa'
    );
  });

  it('retorna null cuando el rol carece de permisos para ambos mapas', () => {
    const auth = crearAuthContext(['asistencia_social:leer'], 'ASISTENTE_SOCIAL');
    render(
      <AuthContext.Provider value={auth}>
        <Probe preferido="operativo" />
      </AuthContext.Provider>
    );

    expect(screen.getByTestId('destino')).toHaveTextContent('NONE');
    expect(screen.getByTestId('acceso')).toHaveTextContent('false');
    expect(screen.getByTestId('url')).toHaveTextContent('NONE');
  });

  it('mantiene el preferido para ADMIN que posee acceso a ambos mapas', () => {
    const auth = crearAuthContext(
      ['geolocalizacion:mapa:leer', 'incidentes:kanban'],
      'ADMIN'
    );
    render(
      <AuthContext.Provider value={auth}>
        <Probe preferido="integral" />
      </AuthContext.Provider>
    );

    expect(screen.getByTestId('destino')).toHaveTextContent('integral');
  });
});
