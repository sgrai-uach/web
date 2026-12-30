import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AppSidebar from '../AppSidebar';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';

let currentPathname = '/gestion/callcenter';
const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
  usePathname: () => currentPathname,
  useRouter: () => ({ push: mockPush }),
}));

function renderSidebar(
  authOverrides: Partial<AuthContextValue> = {},
  collapsed = false,
  onToggleCollapse = vi.fn(),
  isMobile = false,
  onCloseMobile = vi.fn()
) {
  const usuario = authOverrides.usuario ?? null;
  const tieneAlgunPermiso = (codigos: string[]): boolean => {
    if (!usuario) return false;
    if (usuario.rolCodigo === 'ADMIN') return true;
    return codigos.some((c) => usuario.permisos.includes(c));
  };

  const defaultAuth: AuthContextValue = {
    usuario,
    token: usuario ? 'valid-jwt-token' : null,
    estaAutenticado: Boolean(usuario),
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (cod) => (usuario?.rolCodigo === 'ADMIN' ? true : Boolean(usuario?.permisos.includes(cod))),
    tieneAlgunPermiso,
    refrescarPerfil: vi.fn(),
    ...authOverrides,
  };

  return render(
    <AuthContext.Provider value={defaultAuth}>
      <AppSidebar
        collapsed={collapsed}
        onToggleCollapse={onToggleCollapse}
        isMobile={isMobile}
        onCloseMobile={onCloseMobile}
      />
    </AuthContext.Provider>
  );
}

describe('AppSidebar — Control de Acceso y Visibilidad RBAC en Portal de Gestión', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    currentPathname = '/gestion/callcenter';
  });

  it('debe mostrar todos los módulos y grupos cuando el usuario es Administrador (ADMIN)', () => {
    renderSidebar({
      usuario: {
        id: 'usr-admin',
        rut: '11111111-1',
        nombre: 'Admin General',
        email: 'admin@valdivia.cl',
        rolId: 'rol-admin',
        rolNombre: 'Administrador',
        rolCodigo: 'ADMIN',
        cuadranteId: null,
        permisos: [],
      },
    });

    // Grupos visibles
    expect(screen.getByText('Operaciones')).toBeDefined();
    expect(screen.getByText('Estratégico')).toBeDefined();
    expect(screen.getByText('Administración')).toBeDefined();

    // Módulos operativos
    expect(screen.getByText('Inicio Gestión')).toBeDefined();
    expect(screen.getByText('Bandeja de Avisos')).toBeDefined();
    expect(screen.getByText('Ingreso Manual')).toBeDefined();
    expect(screen.getByText('Centro de Mando')).toBeDefined();
    expect(screen.getByText('Asistencia Social')).toBeDefined();

    // Módulos estratégicos y administrativos
    expect(screen.getByText('Mapa Integral')).toBeDefined();
    expect(screen.getByText('Dashboard Estadístico')).toBeDefined();
    expect(screen.getByText('Reportes SENAPRED')).toBeDefined();
    expect(screen.getByText('Gestión de Personal')).toBeDefined();
    expect(screen.getByText('Inventario Logístico')).toBeDefined();
    expect(screen.getByText('Roles y Permisos')).toBeDefined();

    // Atención ciudadana NO debe existir en la barra lateral operativa (aislamiento total)
    expect(screen.queryByText('Atención Ciudadana')).toBeNull();
    expect(screen.queryByText('Chatbot de Reportes')).toBeNull();
    expect(screen.queryByText('Seguimiento de Avisos')).toBeNull();
  });

  it('debe filtrar módulos no autorizados y ocultar grupos vacíos para rol Call Center', () => {
    renderSidebar({
      usuario: {
        id: 'usr-cc',
        rut: '22222222-2',
        nombre: 'Operador Call Center',
        email: 'callcenter@valdivia.cl',
        rolId: 'rol-cc',
        rolNombre: 'Operador Call Center',
        rolCodigo: 'CALL_CENTER',
        cuadranteId: null,
        permisos: ['incidentes:avisos:leer'],
      },
    });

    // Módulos autorizados presentes
    expect(screen.getByText('Inicio Gestión')).toBeDefined();
    expect(screen.getByText('Bandeja de Avisos')).toBeDefined();
    expect(screen.getByText('Operaciones')).toBeDefined();

    // Módulos no autorizados ausentes
    expect(screen.queryByText('Ingreso Manual')).toBeNull();
    expect(screen.queryByText('Centro de Mando')).toBeNull();
    expect(screen.queryByText('Fichas FIBE')).toBeNull();

    // Grupos sin ningún módulo autorizado no deben renderizarse
    expect(screen.queryByText('Estratégico')).toBeNull();
    expect(screen.queryByText('Administración')).toBeNull();
    expect(screen.queryByText('Inventario Logístico')).toBeNull();
    expect(screen.queryByText('Roles y Permisos')).toBeNull();
    expect(screen.queryByText('Gestión de Personal')).toBeNull();
  });

  it('debe mostrar solo los módulos correspondientes a los permisos específicos del Encargado', () => {
    renderSidebar({
      usuario: {
        id: 'usr-encargado',
        rut: '33333333-3',
        nombre: 'Encargado de Emergencias',
        email: 'encargado@valdivia.cl',
        rolId: 'rol-encargado',
        rolNombre: 'Encargado de Emergencias',
        rolCodigo: 'ENCARGADO',
        cuadranteId: null,
        permisos: ['incidentes:kanban', 'recursos:leer'],
      },
    });

    // Operaciones con Centro de Mando e Inicio
    expect(screen.getByText('Operaciones')).toBeDefined();
    expect(screen.getByText('Inicio Gestión')).toBeDefined();
    expect(screen.getByText('Centro de Mando')).toBeDefined();
    expect(screen.queryByText('Bandeja de Avisos')).toBeNull();

    // Administración con Inventario Logístico
    expect(screen.getByText('Administración')).toBeDefined();
    expect(screen.getByText('Inventario Logístico')).toBeDefined();
    expect(screen.queryByText('Roles y Permisos')).toBeNull();
    expect(screen.queryByText('Gestión de Personal')).toBeNull();

    // Estratégico visible por permiso incidentes:kanban (H47), pero sin Dashboard
    expect(screen.getByText('Estratégico')).toBeDefined();
    expect(screen.getByText('Incidentes Comunales')).toBeDefined();
    expect(screen.queryByText('Dashboard y Reportes')).toBeNull();
  });

  it('debe mostrar Incidentes Comunales en el grupo Estratégico para rol Supervisor con incidentes:leer', () => {
    renderSidebar({
      usuario: {
        id: 'usr-supervisor',
        rut: '44444444-4',
        nombre: 'Supervisor Estratégico',
        email: 'supervisor@valdivia.cl',
        rolId: 'rol-supervisor',
        rolNombre: 'Supervisor',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        permisos: ['incidentes:leer', 'recursos:leer'],
      },
    });

    expect(screen.getByText('Estratégico')).toBeDefined();
    const linkIncidentes = screen.getByRole('link', { name: /Incidentes Comunales/i });
    expect(linkIncidentes.getAttribute('href')).toBe('/gestion/supervisor/incidentes');
    expect(screen.queryByText('Centro de Mando')).toBeNull();
    expect(screen.queryByText('Bandeja de Avisos')).toBeNull();
  });

  it('debe mostrar Supervisión de Misiones en Estratégico para rol SUPERVISOR con misiones:leer', () => {
    renderSidebar({
      usuario: {
        id: 'usr-sup',
        rut: '44444444-4',
        nombre: 'Supervisor Estratégico',
        email: 'supervisor@valdivia.cl',
        rolId: 'rol-sup',
        rolNombre: 'Supervisor Estratégico',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        permisos: ['misiones:leer', 'recursos:leer'],
      },
    });

    expect(screen.getByText('Estratégico')).toBeDefined();
    expect(screen.getByText('Supervisión de Misiones')).toBeDefined();
  });

  it('debe desplegar únicamente Inicio Gestión cuando el usuario no tiene permisos operativos', () => {
    renderSidebar({
      usuario: {
        id: 'usr-sin-permisos',
        rut: '44444444-4',
        nombre: 'Usuario Sin Permisos',
        email: 'usuario@valdivia.cl',
        rolId: 'rol-basico',
        rolNombre: 'Funcionario Básico',
        rolCodigo: 'BASICO',
        cuadranteId: null,
        permisos: [],
      },
    });

    // Solo Inicio Gestión en Operaciones
    expect(screen.getByText('Operaciones')).toBeDefined();
    expect(screen.getByText('Inicio Gestión')).toBeDefined();

    // Ningún módulo restringido
    expect(screen.queryByText('Bandeja de Avisos')).toBeNull();
    expect(screen.queryByText('Centro de Mando')).toBeNull();
    expect(screen.queryByText('Estratégico')).toBeNull();
    expect(screen.queryByText('Administración')).toBeNull();
  });

  it('muestra Mapa Integral bajo Estratégico únicamente cuando posee el permiso geolocalizacion:mapa:leer', () => {
    renderSidebar({
      usuario: {
        id: 'usr-sup',
        rut: '44444444-4',
        nombre: 'Supervisor Estratégico',
        email: 'supervisor@valdivia.cl',
        rolId: 'rol-sup',
        rolNombre: 'Supervisor Estratégico',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        permisos: ['geolocalizacion:mapa:leer'],
      },
    });

    expect(screen.getByText('Estratégico')).toBeDefined();
    expect(screen.getByText('Mapa Integral')).toBeDefined();
    expect(screen.queryByText('Dashboard y Reportes')).toBeNull();
  });

  it('debe emitir onToggleCollapse al hacer clic en el botón de alternar barra lateral', () => {
    const mockToggle = vi.fn();
    renderSidebar({}, false, mockToggle);

    const toggleBtn = screen.getByRole('button', { name: /Colapsar barra lateral/i });
    fireEvent.click(toggleBtn);

    expect(mockToggle).toHaveBeenCalledTimes(1);
  });

  it('debe preservar filtros transversales en URL al navegar entre vistas del módulo de supervisión (H51)', () => {
    currentPathname = '/gestion/supervisor/incidentes';
    window.history.replaceState(
      {},
      '',
      '/gestion/supervisor/incidentes?cuadranteId=30000000-0000-4000-8000-000000000001&estado=EN_ATENCION&fechaDesde=2026-10-01&busqueda=Picarte'
    );

    renderSidebar({
      usuario: {
        id: 'usr-sup',
        rut: '55555555-5',
        nombre: 'Supervisor',
        email: 'supervisor@valdivia.cl',
        rolId: 'rol-sup',
        rolNombre: 'Supervisor',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        permisos: ['misiones:leer'],
      },
    });

    const enlaceMisiones = screen.getByRole('link', { name: /Supervisión de Misiones/i });
    fireEvent.click(enlaceMisiones);

    expect(mockPush).toHaveBeenCalledTimes(1);
    const urlDestino = mockPush.mock.calls[0]?.[0] as string;
    expect(urlDestino).toContain('/gestion/supervisor/misiones?');
    expect(urlDestino).toContain('cuadranteId=30000000-0000-4000-8000-000000000001');
    expect(urlDestino).toContain('fechaDesde=2026-10-01');
    expect(urlDestino).toContain('busqueda=Picarte');
    expect(urlDestino).not.toContain('estado=');

    window.history.replaceState({}, '', '/');
  });

  it('BUG-H51-WEB-05: hacer clic sobre la ruta activa actual no reescribe la URL ni elimina estado', () => {
    currentPathname = '/gestion/supervisor/misiones';
    window.history.replaceState(
      {},
      '',
      '/gestion/supervisor/misiones?estado=EN_CURSO&cuadranteId=30000000-0000-4000-8000-000000000001'
    );

    renderSidebar({
      usuario: {
        id: 'usr-sup',
        rut: '55555555-5',
        nombre: 'Supervisor',
        email: 'supervisor@valdivia.cl',
        rolId: 'rol-sup',
        rolNombre: 'Supervisor',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        permisos: ['misiones:leer'],
      },
    });

    const enlaceMisiones = screen.getByRole('link', { name: /Supervisión de Misiones/i });
    fireEvent.click(enlaceMisiones);

    expect(mockPush).not.toHaveBeenCalled();
    window.history.replaceState({}, '', '/');
  });

  it('BUG-H51-WEB-01: navega entre Supervisión de Misiones y Mapa Integral preservando filtros transversales y omitiendo estado', () => {
    currentPathname = '/gestion/supervisor/misiones';
    window.history.replaceState(
      {},
      '',
      '/gestion/supervisor/misiones?cuadranteId=30000000-0000-4000-8000-000000000001&estado=EN_CURSO&fechaDesde=2026-10-01&eventoAtpId=50000000-0000-4000-8000-000000000001&busqueda=Picarte'
    );

    renderSidebar({
      usuario: {
        id: 'usr-sup',
        rut: '55555555-5',
        nombre: 'Supervisor',
        email: 'supervisor@valdivia.cl',
        rolId: 'rol-sup',
        rolNombre: 'Supervisor',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        permisos: ['misiones:leer', 'geolocalizacion:mapa:leer'],
      },
    });

    const enlaceMapa = screen.getByRole('link', { name: /Mapa Integral/i });
    fireEvent.click(enlaceMapa);

    expect(mockPush).toHaveBeenCalledTimes(1);
    const urlDestino = mockPush.mock.calls[0]?.[0] as string;
    expect(urlDestino).toContain('/gestion/supervisor/mapa?');
    expect(urlDestino).toContain('cuadranteId=30000000-0000-4000-8000-000000000001');
    expect(urlDestino).toContain('fechaDesde=2026-10-01');
    expect(urlDestino).toContain('eventoAtpId=50000000-0000-4000-8000-000000000001');
    expect(urlDestino).toContain('busqueda=Picarte');
    expect(urlDestino).not.toContain('estado=');

    window.history.replaceState({}, '', '/');
  });

  it('habilita Dashboard Estadístico hacia /gestion/dashboard y Reportes SENAPRED hacia /gestion/reportes preservando filtros H51', () => {
    currentPathname = '/gestion/supervisor/misiones';
    window.history.replaceState(
      {},
      '',
      '/gestion/supervisor/misiones?cuadranteId=30000000-0000-4000-8000-000000000001&fechaDesde=2026-10-01'
    );

    renderSidebar({
      usuario: {
        id: 'usr-sup-dash',
        rut: '66666666-6',
        nombre: 'Supervisor Dashboard',
        email: 'supervisor.dash@valdivia.cl',
        rolId: 'rol-sup',
        rolNombre: 'Supervisor Estratégico',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        permisos: [
          'misiones:leer',
          'dashboard:estadisticas:leer',
          'reportes:senapred:exportar',
        ],
      },
    });

    const enlaceDashboard = screen.getByRole('link', { name: /Dashboard Estadístico/i });
    expect(enlaceDashboard.getAttribute('href')).toBe('/gestion/dashboard');

    const enlaceReportes = screen.getByRole('link', { name: /Reportes SENAPRED/i });
    expect(enlaceReportes.getAttribute('href')).toBe('/gestion/reportes');

    fireEvent.click(enlaceReportes);

    expect(mockPush).toHaveBeenCalledTimes(1);
    const urlDestino = mockPush.mock.calls[0]?.[0] as string;
    expect(urlDestino).toContain('/gestion/reportes?');
    expect(urlDestino).toContain('cuadranteId=30000000-0000-4000-8000-000000000001');
    expect(urlDestino).toContain('fechaDesde=2026-10-01');

    window.history.replaceState({}, '', '/');
  });

  it('BUG-H51-WEB-01: navega hacia Incidentes Comunales (/gestion/supervisor/incidentes) preservando filtros transversales sin estado', () => {
    currentPathname = '/gestion/dashboard';
    window.history.replaceState(
      {},
      '',
      '/gestion/dashboard?cuadranteId=30000000-0000-4000-8000-000000000001&estado=EN_ATENCION&fechaDesde=2026-10-01&eventoAtpId=50000000-0000-4000-8000-000000000001&busqueda=Picarte'
    );

    renderSidebar({
      usuario: {
        id: 'usr-sup-all',
        rut: '77777777-7',
        nombre: 'Supervisor Full',
        email: 'supervisor@valdivia.cl',
        rolId: 'rol-sup',
        rolNombre: 'Supervisor Estratégico',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        permisos: [
          'dashboard:estadisticas:leer',
          'incidentes:leer',
          'misiones:leer',
          'geolocalizacion:mapa:leer',
        ],
      },
    });

    const enlaceIncidentes = screen.getByRole('link', { name: /Incidentes Comunales/i });
    fireEvent.click(enlaceIncidentes);

    expect(mockPush).toHaveBeenCalledTimes(1);
    const urlDestino = mockPush.mock.calls[0]?.[0] as string;
    expect(urlDestino).toContain('/gestion/supervisor/incidentes?');
    expect(urlDestino).toContain('cuadranteId=30000000-0000-4000-8000-000000000001');
    expect(urlDestino).toContain('fechaDesde=2026-10-01');
    expect(urlDestino).toContain('eventoAtpId=50000000-0000-4000-8000-000000000001');
    expect(urlDestino).toContain('busqueda=Picarte');
    expect(urlDestino).not.toContain('estado=');

    window.history.replaceState({}, '', '/');
  });

  it('BUG-H45-WEB-04: oculta Dashboard y Reportes si el usuario solo tiene reportes:senapred:exportar sin dashboard:estadisticas:leer', () => {
    renderSidebar({
      usuario: {
        id: 'usr-senapred',
        rut: '88888888-8',
        nombre: 'Exportador SENAPRED',
        email: 'senapred@valdivia.cl',
        rolId: 'rol-sup',
        rolNombre: 'Supervisor Estratégico',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        permisos: ['reportes:senapred:exportar'],
      },
    });

    expect(screen.queryByText('Dashboard y Reportes')).toBeNull();
  });

  it('renderiza separadores visibles entre grupos cuando la barra lateral está colapsada', () => {
    const { container } = renderSidebar(
      {
        usuario: {
          id: 'usr-admin-col',
          rut: '11111111-1',
          nombre: 'Admin General',
          email: 'admin@valdivia.cl',
          rolId: 'rol-admin',
          rolNombre: 'Administrador',
          rolCodigo: 'ADMIN',
          cuadranteId: null,
          permisos: [],
        },
      },
      true
    );

    const separators = container.querySelectorAll('[role="separator"]');
    expect(separators.length).toBe(2);
  });

  it('expone aria-expanded acorde al estado colapsado o expandido en el botón toggle', () => {
    const { unmount } = renderSidebar({}, true);
    expect(
      screen.getByRole('button', { name: /Expandir barra lateral/i }).getAttribute('aria-expanded')
    ).toBe('false');
    unmount();

    renderSidebar({}, false);
    expect(
      screen.getByRole('button', { name: /Colapsar barra lateral/i }).getAttribute('aria-expanded')
    ).toBe('true');
  });

  it('no renderiza el backdrop móvil cuando la barra lateral está colapsada', () => {
    renderSidebar({}, true, vi.fn(), true, vi.fn());
    expect(screen.queryByTestId('sidebar-mobile-backdrop')).toBeNull();
  });

  it('en modo móvil expandido cierra la barra al hacer clic en el backdrop, presionar Escape o navegar a un módulo', () => {
    const mockCloseMobile = vi.fn();
    renderSidebar(
      {
        usuario: {
          id: 'usr-admin-mob',
          rut: '11111111-1',
          nombre: 'Admin Móvil',
          email: 'admin@valdivia.cl',
          rolId: 'rol-admin',
          rolNombre: 'Administrador',
          rolCodigo: 'ADMIN',
          cuadranteId: null,
          permisos: [],
        },
      },
      false,
      vi.fn(),
      true,
      mockCloseMobile
    );

    const backdrop = screen.getByTestId('sidebar-mobile-backdrop');
    fireEvent.click(backdrop);
    expect(mockCloseMobile).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(mockCloseMobile).toHaveBeenCalledTimes(2);

    const enlaceModulo = screen.getByRole('link', { name: /Centro de Mando/i });
    fireEvent.click(enlaceModulo);
    expect(mockCloseMobile).toHaveBeenCalledTimes(3);
  });
});
