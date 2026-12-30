import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import PuntosCriticosTabla from '../PuntosCriticosTabla';
import type { PuntoCriticoItem } from '@/types/puntoCritico';

const mockPunto: PuntoCriticoItem = {
  id: '40000000-0000-4000-8000-000000000001',
  codigo: 'PC-ANG-01',
  nombre: 'Sector Humedal Angachilla',
  descripcion: 'Zona baja con riesgo de anegamiento',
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

describe('PuntosCriticosTabla', () => {
  it('debe renderizar correctamente las columnas esenciales del punto crítico (CA-2)', () => {
    render(
      <PuntosCriticosTabla
        puntosCriticos={[mockPunto]}
        cargando={false}
        esFiltroActivo={false}
        onLimpiarFiltros={vi.fn()}
      />
    );

    expect(screen.getByText('PC-ANG-01')).toBeInTheDocument();
    expect(screen.getByText('Sector Humedal Angachilla')).toBeInTheDocument();
    expect(screen.getByText('Inundación y anegamiento')).toBeInTheDocument();
    expect(screen.getByText('Alta')).toBeInTheDocument();
    expect(screen.getByText('-39.8456, -73.2389')).toBeInTheDocument();
    expect(screen.getByText('Cuadrante Sur')).toBeInTheDocument();
    expect(screen.getByText('Activo')).toBeInTheDocument();
    expect(screen.getByText('Acción')).toBeInTheDocument();
  });

  it('debe permitir copiar las coordenadas al portapapeles', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    render(
      <PuntosCriticosTabla
        puntosCriticos={[mockPunto]}
        cargando={false}
        esFiltroActivo={false}
        onLimpiarFiltros={vi.fn()}
      />
    );

    const botonCopiar = screen.getByRole('button', { name: /copiar/i });
    fireEvent.click(botonCopiar);

    expect(writeTextMock).toHaveBeenCalledWith('-39.8456, -73.2389');
    expect(await screen.findByText('Copiado')).toBeInTheDocument();
  });

  it('debe mostrar el estado vacío si no hay puntos registrados (CA-3)', () => {
    render(
      <PuntosCriticosTabla
        puntosCriticos={[]}
        cargando={false}
        esFiltroActivo={false}
        onLimpiarFiltros={vi.fn()}
      />
    );

    expect(screen.getByText('No hay puntos críticos registrados')).toBeInTheDocument();
  });

  it('debe invocar onSeleccionarPunto al hacer clic sobre una fila de la tabla', () => {
    const handleSeleccionar = vi.fn();
    render(
      <PuntosCriticosTabla
        puntosCriticos={[mockPunto]}
        cargando={false}
        esFiltroActivo={false}
        onLimpiarFiltros={vi.fn()}
        onSeleccionarPunto={handleSeleccionar}
      />
    );

    const filaPunto = screen.getByText('Sector Humedal Angachilla');
    fireEvent.click(filaPunto);

    expect(handleSeleccionar).toHaveBeenCalledWith(mockPunto);
  });

  describe('Acción de Desactivación / Eliminación (HU-56)', () => {
    it('debe renderizar el botón Eliminar para un punto crítico activo y ejecutar onEliminarPunto sin abrir el detalle', () => {
      const handleEliminar = vi.fn();
      const handleSeleccionar = vi.fn();

      render(
        <PuntosCriticosTabla
          puntosCriticos={[mockPunto]}
          cargando={false}
          esFiltroActivo={false}
          onLimpiarFiltros={vi.fn()}
          onSeleccionarPunto={handleSeleccionar}
          onEliminarPunto={handleEliminar}
          puedeEliminar={true}
        />
      );

      const botonEliminar = screen.getByRole('button', {
        name: `Eliminar punto crítico ${mockPunto.codigo}`,
      });
      expect(botonEliminar).toBeInTheDocument();
      expect(botonEliminar).not.toBeDisabled();

      fireEvent.click(botonEliminar);

      expect(handleEliminar).toHaveBeenCalledWith(mockPunto);
      expect(handleSeleccionar).not.toHaveBeenCalled();
    });

    it('debe ocultar el botón Eliminar si el usuario no tiene permisos (puedeEliminar = false)', () => {
      render(
        <PuntosCriticosTabla
          puntosCriticos={[mockPunto]}
          cargando={false}
          esFiltroActivo={false}
          onLimpiarFiltros={vi.fn()}
          onEliminarPunto={vi.fn()}
          puedeEliminar={false}
        />
      );

      expect(
        screen.queryByRole('button', {
          name: `Eliminar punto crítico ${mockPunto.codigo}`,
        })
      ).not.toBeInTheDocument();
    });

    it('debe mostrar EmptyState si el único punto está inactivo', () => {
      const puntoInactivo: PuntoCriticoItem = {
        ...mockPunto,
        id: '40000000-0000-4000-8000-000000000005',
        activo: false,
        estadoTexto: 'Inactivo',
      };

      render(
        <PuntosCriticosTabla
          puntosCriticos={[puntoInactivo]}
          cargando={false}
          esFiltroActivo={false}
          onLimpiarFiltros={vi.fn()}
          onEliminarPunto={vi.fn()}
          puedeEliminar={true}
        />
      );

      expect(
        screen.queryByRole('button', {
          name: `Eliminar punto crítico ${puntoInactivo.codigo}`,
        })
      ).not.toBeInTheDocument();
    });
  });

  describe('Enlace a Mapa Integral y fallback local', () => {
    it('enlaza la columna Mapa hacia /gestion/supervisor/mapa sin usar openstreetmap.org', () => {
      render(
        <PuntosCriticosTabla
          puntosCriticos={[mockPunto]}
          cargando={false}
          esFiltroActivo={false}
          onLimpiarFiltros={vi.fn()}
        />
      );

      const linkMapa = screen.getByRole('link', { name: /Mapa/i });
      expect(linkMapa).toHaveAttribute(
        'href',
        expect.stringContaining('/gestion/supervisor/mapa?lat=-39.8456&lng=-73.2389')
      );
      expect(linkMapa.getAttribute('href')).not.toContain('openstreetmap.org');
      expect(linkMapa).not.toHaveAttribute('target', '_blank');
    });

    it('ejecuta onVerMapaLocal sin abrir la fila cuando el usuario no tiene permisos para ningún mapa', () => {
      const handleVerMapaLocal = vi.fn();
      const handleSeleccionar = vi.fn();
      const authSinMapas: AuthContextValue = {
        usuario: {
          id: 'u-op',
          rut: '12.345.678-5',
          nombre: 'Operador',
          email: 'op@valdivia.cl',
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
          <PuntosCriticosTabla
            puntosCriticos={[mockPunto]}
            cargando={false}
            esFiltroActivo={false}
            onLimpiarFiltros={vi.fn()}
            onSeleccionarPunto={handleSeleccionar}
            onVerMapaLocal={handleVerMapaLocal}
          />
        </AuthContext.Provider>
      );

      fireEvent.click(screen.getByRole('button', { name: /^Mapa$/i }));
      expect(handleVerMapaLocal).toHaveBeenCalledWith(mockPunto);
      expect(handleSeleccionar).not.toHaveBeenCalled();
    });

    it('abre el detalle del punto crítico al presionar Enter sobre la fila', () => {
      const handleSeleccionar = vi.fn();
      render(
        <PuntosCriticosTabla
          puntosCriticos={[mockPunto]}
          cargando={false}
          esFiltroActivo={false}
          onLimpiarFiltros={vi.fn()}
          onSeleccionarPunto={handleSeleccionar}
        />
      );

      const fila = screen.getByText('Sector Humedal Angachilla').closest('tr') as HTMLElement;
      fireEvent.keyDown(fila, { key: 'Enter' });
      expect(handleSeleccionar).toHaveBeenCalledWith(mockPunto);
    });
  });
});
