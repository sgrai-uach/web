import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ConfiguracionSistemaPage from '@/app/(admin)/admin/configuracion/page';
import { UI_SCALE_STORAGE_KEY, UiScaleProvider } from '@/context/UiScaleContext';
import * as sistemaService from '@/services/sistemaService';

const mockUseAuth = vi.fn();

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('@/components/ui/Toast', () => ({
  useToast: () => ({
    showError: vi.fn(),
    showSuccess: vi.fn(),
  }),
}));

vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

describe('ConfiguracionSistemaPage', () => {
  const mockInfo = {
    sistema: {
      nombre: 'SGRAI',
      version: '0.14.0',
      entorno: 'test',
      nodeVersion: 'v24.11.1',
      uptimeSegundos: 3660,
      timestamp: '2026-12-21T11:00:00.000Z',
    },
    servicios: {
      baseDatos: { estado: 'OK' as const, motor: 'PostgreSQL 16.4' },
      redis: { estado: 'OK' as const },
    },
    resumen: {
      totalRoles: 8,
      totalPermisos: 44,
      tiposAfectacionActivos: 11,
      tiposAfectacionTotales: 12,
      cuadrantesActivos: 4,
      cuadrantesTotales: 4,
    },
  };

  const mockCuadrantes = [
    {
      id: '30000000-0000-4000-8000-000000000001',
      codigo: 'CUA_NORTE',
      nombre: 'Cuadrante Norte',
      descripcion: 'Las Ánimas, Cabo Blanco',
      color: '#0072B2',
      textura: 'DIAGONAL_DER' as const,
      activo: true,
      coordenadas: [
        { latitud: -39.8, longitud: -73.25 },
        { latitud: -39.8, longitud: -73.22 },
        { latitud: -39.82, longitud: -73.22 },
        { latitud: -39.82, longitud: -73.25 },
      ],
      totalReferencias: 2,
      creadoEn: '2026-12-21T11:00:00.000Z',
    },
  ];

  const mockTipos = [
    {
      id: '40000000-0000-4000-8000-000000000001',
      nombre: 'Inundación',
      descripcion: 'Crecida de ríos',
      activo: true,
      creadoEn: '2026-12-21T11:00:00.000Z',
    },
  ];

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(sistemaService, 'obtenerInfoSistema').mockResolvedValue(mockInfo);
    vi.spyOn(sistemaService, 'listarTiposAfectacionConfig').mockResolvedValue(mockTipos);
    vi.spyOn(sistemaService, 'listarCuadrantesConfig').mockResolvedValue(mockCuadrantes);
  });

  it('muestra acceso denegado si no tiene permiso sistema:configuracion:leer', async () => {
    mockUseAuth.mockReturnValue({
      usuario: { rolNombre: 'Operador' },
      tienePermiso: () => false,
    });

    render(<ConfiguracionSistemaPage />);
    expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
  });

  it('muestra información del sistema y oculta edición si solo tiene permiso de lectura', async () => {
    mockUseAuth.mockReturnValue({
      usuario: { rolNombre: 'Auditor' },
      tienePermiso: (p: string) => p === 'sistema:configuracion:leer',
    });

    render(<ConfiguracionSistemaPage />);

    await waitFor(() => {
      expect(screen.getByText('0.14.0')).toBeInTheDocument();
      expect(screen.getByText('PostgreSQL 16.4')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Tipos de Afectación/i }));
    await waitFor(() => {
      expect(screen.getByText('Inundación')).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /Nuevo Tipo de Afectación/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Cuadrantes/i }));
    await waitFor(() => {
      expect(screen.getByText('Cuadrante Norte')).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /Nuevo Cuadrante/i })).not.toBeInTheDocument();
  });

  it('permite crear un tipo de afectación si tiene permiso sistema:configuracion:editar', async () => {
    mockUseAuth.mockReturnValue({
      usuario: { rolNombre: 'Configurador' },
      tienePermiso: (p: string) =>
        p === 'sistema:configuracion:leer' || p === 'sistema:configuracion:editar',
    });

    const crearSpy = vi.spyOn(sistemaService, 'crearTipoAfectacion').mockResolvedValue({
      message: 'Tipo creado',
      data: {
        id: '40000000-0000-4000-8000-000000000099',
        nombre: 'Marejada',
        descripcion: 'Oleaje',
        activo: true,
        creadoEn: '2026-12-21T11:00:00.000Z',
      },
    });

    render(<ConfiguracionSistemaPage />);
    await waitFor(() => expect(screen.getByText('0.14.0')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('tab', { name: /Tipos de Afectación/i }));
    const btnNuevo = await screen.findByRole('button', { name: /Nuevo Tipo de Afectación/i });
    fireEvent.click(btnNuevo);

    fireEvent.change(screen.getByLabelText(/Nombre \*/i), { target: { value: 'Marejada' } });
    fireEvent.change(screen.getByLabelText(/Descripción/i), { target: { value: 'Oleaje' } });
    fireEvent.click(screen.getByRole('button', { name: /Crear Tipo/i }));

    await waitFor(() => {
      expect(crearSpy).toHaveBeenCalledWith({
        nombre: 'Marejada',
        descripcion: 'Oleaje',
        activo: true,
      });
    });
  });

  it('oculta la pestaña Auditoría si solo tiene sistema:configuracion:leer', async () => {
    mockUseAuth.mockReturnValue({
      usuario: { rolNombre: 'Configurador' },
      tienePermiso: (p: string) => p === 'sistema:configuracion:leer',
    });

    render(<ConfiguracionSistemaPage />);
    await waitFor(() => expect(screen.getByText('0.14.0')).toBeInTheDocument());

    expect(screen.queryByRole('tab', { name: /Auditoría/i })).not.toBeInTheDocument();
  });

  it('abre directamente la pestaña Auditoría si el usuario solo tiene sistema:auditoria:leer', async () => {
    mockUseAuth.mockReturnValue({
      usuario: { rolNombre: 'Auditor' },
      tienePermiso: (p: string) => p === 'sistema:auditoria:leer',
    });

    vi.spyOn(sistemaService, 'obtenerOpcionesFiltrosAuditoria').mockResolvedValue({
      modulos: [],
      acciones: [],
      severidades: [],
      eventos: [],
      usuarios: [],
    });
    vi.spyOn(sistemaService, 'listarAuditoriaSistema').mockResolvedValue({
      data: [],
      meta: { total: 0, page: 1, limit: 20, totalPages: 0, hasNext: false, hasPrev: false },
      resumen: {
        totalEventos: 0,
        eventosCriticosOAltos: 0,
        eventosAdvertencia: 0,
        eventosUltimas24h: 0,
      },
    });

    render(<ConfiguracionSistemaPage />);

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Exportar CSV/i })
      ).toBeInTheDocument();
    });
    expect(screen.queryByRole('tab', { name: /Información del Sistema/i })).not.toBeInTheDocument();
  });

  it('permite ajustar y restablecer la escala local de interfaz desde la pestaña Visualización y Escala', async () => {
    window.localStorage.clear();
    document.documentElement.style.removeProperty('--ui-scale');
    mockUseAuth.mockReturnValue({
      usuario: { rolNombre: 'Administrador', rolCodigo: 'ADMIN' },
      tienePermiso: () => true,
    });

    render(
      <UiScaleProvider>
        <ConfiguracionSistemaPage />
      </UiScaleProvider>
    );

    await waitFor(() => expect(screen.getByText('0.14.0')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('tab', { name: /Visualización y Escala/i }));
    expect(screen.getByRole('heading', { name: /Escala de Interfaz/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: /125%/i }));
    expect(window.localStorage.getItem(UI_SCALE_STORAGE_KEY)).toBe('1.25');
    expect(document.documentElement.style.getPropertyValue('--ui-scale')).toBe('1.25');
    expect(screen.getByTestId('escala-actual-chip')).toHaveTextContent('Actual: 125%');

    fireEvent.click(screen.getByRole('button', { name: /Restablecer a 100%/i }));
    expect(window.localStorage.getItem(UI_SCALE_STORAGE_KEY)).toBe('1');
    expect(document.documentElement.style.getPropertyValue('--ui-scale')).toBe('1');
    expect(screen.getByTestId('escala-actual-chip')).toHaveTextContent('Actual: 100%');
  });
});
