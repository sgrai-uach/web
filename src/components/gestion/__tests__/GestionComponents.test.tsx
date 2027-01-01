import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import GestionWelcomeBanner from '../GestionWelcomeBanner';
import GestionModulosGrid from '../GestionModulosGrid';
import GestionResumenEstados from '../GestionResumenEstados';

// Mock services to prevent actual network calls during tests
vi.mock('@/services/incidentesService', () => ({
  incidentesService: {
    listar: vi.fn().mockResolvedValue({
      exito: true,
      incidentes: [
        { id: '1', estado: 'REPORTADO' },
        { id: '2', estado: 'VERIFICANDO' },
        { id: '3', estado: 'EN_ATENCION' },
        { id: '4', estado: 'RESUELTO' },
      ],
    }),
  },
}));

vi.mock('@/services/avisosService', () => ({
  listarAvisos: vi.fn().mockResolvedValue({
    data: [
      { id: 'av-1', estado: 'NO_VERIFICADO', fechaCreacion: new Date(Date.now() - 20 * 60000).toISOString() },
      { id: 'av-2', estado: 'NO_VERIFICADO', fechaCreacion: new Date(Date.now() - 5 * 60000).toISOString() },
    ],
  }),
}));

vi.mock('@/services/recursosService', () => ({
  getRecursos: vi.fn().mockResolvedValue({
    data: [
      { id: 'rec-1', estado: 'DISPONIBLE' },
      { id: 'rec-2', estado: 'ASIGNADO' },
    ],
  }),
}));

vi.mock('@/services/seguridadService', () => ({
  listarRolesYPermisos: vi.fn().mockResolvedValue({
    data: [
      { id: 'rol-1', activo: true },
      { id: 'rol-2', activo: false },
    ],
  }),
}));

vi.mock('@/services/empleadosService', () => ({
  empleadosService: {
    getEmpleadosPaginado: vi.fn().mockResolvedValue({
      data: [
        { usuario_id: 'usr-1', usuario_activo: true },
        { usuario_id: 'usr-2', usuario_activo: true },
        { usuario_id: 'usr-3', usuario_activo: false },
      ],
      meta: { total: 3 },
    }),
  },
}));

function createAuthContextValue(usuario: AuthContextValue['usuario']): AuthContextValue {
  const tieneAlgunPermiso = (codigos: string[]): boolean => {
    if (!usuario) return false;
    return codigos.some((c) => usuario.permisos.includes(c));
  };

  return {
    usuario,
    token: usuario ? 'valid-jwt-token' : null,
    estaAutenticado: Boolean(usuario),
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (cod) => Boolean(usuario?.permisos.includes(cod)),
    tieneAlgunPermiso,
    refrescarPerfil: vi.fn(),
  };
}

describe('GestionWelcomeBanner', () => {
  it('muestra el saludo personalizado con nombre y rol del funcionario', () => {
    const authVal = createAuthContextValue({
      id: 'usr-1',
      rut: '12.345.678-9',
      nombre: 'Rodrigo Valenzuela',
      email: 'rodrigo@valdivia.cl',
      rolId: 'rol-callcenter',
      rolNombre: 'Operador Call Center',
      rolCodigo: 'CALL_CENTER',
      cuadranteId: 'Costa',
      permisos: ['incidentes:avisos:leer'],
    });

    render(
      <AuthContext.Provider value={authVal}>
        <GestionWelcomeBanner />
      </AuthContext.Provider>
    );

    expect(screen.getByText(/Bienvenido\/a, Rodrigo Valenzuela/i)).toBeInTheDocument();
    expect(screen.getByText(/Rol: Operador Call Center/i)).toBeInTheDocument();
    expect(screen.getByText(/Cuadrante Costa/i)).toBeInTheDocument();
  });
});

describe('GestionModulosGrid — RBAC', () => {
  it('filtra los módulos mostrando solo aquellos para los que el usuario tiene permisos', () => {
    const authVal = createAuthContextValue({
      id: 'usr-2',
      rut: '11.111.111-1',
      nombre: 'María Operadora',
      email: 'maria@valdivia.cl',
      rolId: 'rol-cc',
      rolNombre: 'Operador Call Center',
      rolCodigo: 'CALL_CENTER',
      cuadranteId: null,
      permisos: ['incidentes:avisos:leer', 'crear_incidente_manual'],
    });

    render(
      <AuthContext.Provider value={authVal}>
        <GestionModulosGrid />
      </AuthContext.Provider>
    );

    // Módulos que debe ver
    expect(screen.getByText('Bandeja de Call Center')).toBeInTheDocument();
    expect(screen.getByText('Ingreso Manual de Reportes')).toBeInTheDocument();
    expect(screen.queryByText(/1451/)).not.toBeInTheDocument();

    // Módulos que no debe ver
    expect(screen.queryByText('Centro de Mando Táctico')).not.toBeInTheDocument();
    expect(screen.queryByText('Inventario Logístico')).not.toBeInTheDocument();
    expect(screen.queryByText('Roles y Seguridad (RBAC)')).not.toBeInTheDocument();
  });

  it('muestra la tarjeta Reportes SENAPRED (Informe ALFA) para Supervisor con permiso reportes:senapred:exportar', () => {
    const authVal = createAuthContextValue({
      id: 'usr-sup-h46',
      rut: '77777777-7',
      nombre: 'Supervisor SENAPRED',
      email: 'supervisor@valdivia.cl',
      rolId: 'rol-sup',
      rolNombre: 'Supervisor Estratégico',
      rolCodigo: 'SUPERVISOR',
      cuadranteId: null,
      permisos: ['reportes:senapred:exportar'],
    });

    render(
      <AuthContext.Provider value={authVal}>
        <GestionModulosGrid />
      </AuthContext.Provider>
    );

    expect(screen.getByText('Reportes SENAPRED (Informe ALFA)')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Generar Informe ALFA/i })).toHaveAttribute(
      'href',
      '/gestion/reportes'
    );
  });

  it('muestra estado vacío si el usuario no tiene permisos asignados', () => {
    const authVal = createAuthContextValue({
      id: 'usr-3',
      rut: '22.222.222-2',
      nombre: 'Sin Permisos',
      email: 'sinpermisos@valdivia.cl',
      rolId: 'rol-vacio',
      rolNombre: 'Sin Rol',
      rolCodigo: 'GUEST',
      cuadranteId: null,
      permisos: [],
    });

    render(
      <AuthContext.Provider value={authVal}>
        <GestionModulosGrid />
      </AuthContext.Provider>
    );

    expect(screen.getByText(/Sin Módulos Operativos Asignados/i)).toBeInTheDocument();
  });

  it('un administrador con sus permisos explícitos ve todos los módulos', () => {
    const authVal = createAuthContextValue({
      id: 'usr-admin',
      rut: '99.999.999-9',
      nombre: 'Admin General',
      email: 'admin@valdivia.cl',
      rolId: 'rol-admin',
      rolNombre: 'Administrador General',
      rolCodigo: 'ADMIN',
      cuadranteId: null,
      permisos: [
        'incidentes:kanban',
        'incidentes:avisos:leer',
        'recursos:leer',
        'personal:leer',
        'seguridad:roles:leer',
        'dashboard:estadisticas:leer',
        'reportes:senapred:exportar',
        'asistencia_social:leer',
        'eventos_atp:leer',
        'prevencion:eventos:leer',
        'recuperacion:leer',
        'geolocalizacion:mapa:leer',
      ],
    });

    render(
      <AuthContext.Provider value={authVal}>
        <GestionModulosGrid />
      </AuthContext.Provider>
    );

    expect(screen.getByText('Centro de Mando Táctico')).toBeInTheDocument();
    expect(screen.getByText('Bandeja de Call Center')).toBeInTheDocument();
    expect(screen.getByText('Inventario Logístico')).toBeInTheDocument();
    expect(screen.getByText('Roles y Seguridad (RBAC)')).toBeInTheDocument();
    expect(screen.getByText('Mapa Integral Comunal')).toBeInTheDocument();
  });

  it('muestra Mapa Integral Comunal cuando tiene geolocalizacion:mapa:leer', () => {
    const authVal = createAuthContextValue({
      id: 'usr-sup',
      rut: '44.444.444-4',
      nombre: 'Supervisor Estratégico',
      email: 'supervisor@valdivia.cl',
      rolId: 'rol-sup',
      rolNombre: 'Supervisor Estratégico',
      rolCodigo: 'SUPERVISOR',
      cuadranteId: null,
      permisos: ['geolocalizacion:mapa:leer'],
    });

    render(
      <AuthContext.Provider value={authVal}>
        <GestionModulosGrid />
      </AuthContext.Provider>
    );

    expect(screen.getByText('Mapa Integral Comunal')).toBeInTheDocument();
    expect(screen.queryByText('Centro de Mando Táctico')).not.toBeInTheDocument();
  });

  it('habilita la tarjeta Dashboard Estratégico para SUPERVISOR con dashboard:estadisticas:leer (H45)', () => {
    const authVal = createAuthContextValue({
      id: 'usr-sup',
      rut: '77.777.777-7',
      nombre: 'Supervisor Estratégico',
      email: 'supervisor@valdivia.cl',
      rolId: 'rol-sup',
      rolNombre: 'Supervisor Estratégico',
      rolCodigo: 'SUPERVISOR',
      cuadranteId: null,
      permisos: ['dashboard:estadisticas:leer'],
    });

    render(
      <AuthContext.Provider value={authVal}>
        <GestionModulosGrid />
      </AuthContext.Provider>
    );

    expect(screen.getByText('Dashboard Estratégico')).toBeInTheDocument();
    const linkDashboard = screen.getByRole('link', { name: /Abrir Dashboard/i });
    expect(linkDashboard).toHaveAttribute('href', '/gestion/dashboard');
  });

  it('BUG-H45-WEB-04: oculta Dashboard Estratégico si solo posee reportes:senapred:exportar', () => {
    const authVal = createAuthContextValue({
      id: 'usr-senapred',
      rut: '88888888-8',
      nombre: 'Exportador SENAPRED',
      email: 'senapred@valdivia.cl',
      rolId: 'rol-sup',
      rolNombre: 'Supervisor Estratégico',
      rolCodigo: 'SUPERVISOR',
      cuadranteId: null,
      permisos: ['reportes:senapred:exportar'],
    });

    render(
      <AuthContext.Provider value={authVal}>
        <GestionModulosGrid />
      </AuthContext.Provider>
    );

    expect(screen.queryByText('Dashboard Estratégico')).not.toBeInTheDocument();
  });
});

describe('GestionResumenEstados — Métricas condicionales', () => {
  it('renderiza widgets de estados según las atribuciones del usuario', async () => {
    const authVal = createAuthContextValue({
      id: 'usr-mando',
      rut: '10.100.100-0',
      nombre: 'Encargado de Emergencias',
      email: 'encargado@valdivia.cl',
      rolId: 'rol-encargado',
      rolNombre: 'Encargado de Operaciones',
      rolCodigo: 'ENCARGADO',
      cuadranteId: null,
      permisos: ['incidentes:kanban'],
    });

    render(
      <AuthContext.Provider value={authVal}>
        <GestionResumenEstados />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Centro de Mando')).toBeInTheDocument();
      expect(screen.getByText('Ciclo ICS')).toBeInTheDocument();
    });

    // No debe ver inventario ni roles
    expect(screen.queryByText('Inventario Logístico')).not.toBeInTheDocument();
    expect(screen.queryByText('Seguridad & RBAC')).not.toBeInTheDocument();
  });

  it('renderiza widget de gestión de personal con conteo de activos e inactivos', async () => {
    const authVal = createAuthContextValue({
      id: 'usr-rrhh',
      rut: '10.100.100-0',
      nombre: 'Encargado de Personal',
      email: 'rrhh@valdivia.cl',
      rolId: 'rol-rrhh',
      rolNombre: 'Encargado de Personal',
      rolCodigo: 'RRHH',
      cuadranteId: null,
      permisos: ['personal:leer'],
    });

    render(
      <AuthContext.Provider value={authVal}>
        <GestionResumenEstados />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Gestión de Personal')).toBeInTheDocument();
      expect(screen.getByText('Activos')).toBeInTheDocument();
      expect(screen.getByText('Inactivos')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText(/Total funcionarios registrados: 3/i)).toBeInTheDocument();
    });

    // No debe ver los otros widgets sin permisos
    expect(screen.queryByText('Centro de Mando')).not.toBeInTheDocument();
    expect(screen.queryByText('Inventario Logístico')).not.toBeInTheDocument();
  });

  it('BUG-H51-WEB-01: habilita los 4 módulos del Supervisor en GestionModulosGrid cuando tiene los permisos estratégicos', () => {
    const authVal = createAuthContextValue({
      id: 'usr-sup-grid',
      rut: '88.888.888-8',
      nombre: 'Supervisor Estratégico',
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
    });

    render(
      <AuthContext.Provider value={authVal}>
        <GestionModulosGrid />
      </AuthContext.Provider>
    );

    expect(screen.getByText('Dashboard Estratégico')).toBeInTheDocument();
    expect(screen.getByText('Incidentes Comunales (Supervisión)')).toBeInTheDocument();
    expect(screen.getByText('Supervisión de Misiones')).toBeInTheDocument();
    expect(screen.getByText('Mapa Integral Comunal')).toBeInTheDocument();
  });

  it('H24: habilita Centro de Mando para un usuario con misiones:leer únicamente', () => {
    const authVal = createAuthContextValue({
      id: 'usr-h24',
      rut: '88888888-8',
      nombre: 'Encargado Historial',
      email: 'historial@valdivia.cl',
      rolId: 'rol-hist',
      rolNombre: 'Encargado',
      rolCodigo: 'ENCARGADO',
      cuadranteId: null,
      permisos: ['misiones:leer'],
    });

    render(
      <AuthContext.Provider value={authVal}>
        <GestionModulosGrid />
      </AuthContext.Provider>
    );

    expect(screen.getByText('Centro de Mando Táctico')).toBeInTheDocument();
  });
});
