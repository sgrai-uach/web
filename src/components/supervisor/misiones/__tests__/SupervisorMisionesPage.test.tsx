import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SupervisorMisionesPage from '@/app/(gestion)/gestion/supervisor/misiones/page';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import { misionesService } from '@/services/misionesService';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/gestion/supervisor/misiones',
}));

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    nombresDelegaciones: ['Norte', 'Sur', 'Costa', 'Calle Calle'],
    cargando: false,
  }),
}));

vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: vi.fn().mockResolvedValue({ exito: true, eventos: [] }),
}));

vi.mock('@/services/misionesService', () => ({
  DEFAULT_ENCARGADO_ID: '00000000-0000-4000-8000-000000000003',
  misionesService: {
    listar: vi.fn(),
    obtenerDetalle: vi.fn(),
  },
  obtenerDetalleMision: vi.fn(),
}));

vi.mock('@/lib/socket/client', () => ({
  getSocket: () => ({
    connected: false,
    connect: vi.fn(),
    emit: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  }),
}));

function renderConUsuario(permisos: string[], rolCodigo = 'SUPERVISOR', rolNombre = 'Supervisor Estratégico') {
  const usuario = {
    id: '00000000-0000-4000-8000-000000000010',
    rut: '44444444-4',
    nombre: 'Supervisor Estratégico',
    email: 'supervisor@valdivia.cl',
    rolId: '20000000-0000-4000-8000-000000000010',
    rolNombre,
    rolCodigo,
    delegacionId: null,
    permisos,
  };

  const authValue: AuthContextValue = {
    usuario,
    token: 'jwt-supervisor',
    estaAutenticado: true,
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (cod) => (rolCodigo === 'ADMIN' ? true : permisos.includes(cod)),
    tieneAlgunPermiso: (cods) => (rolCodigo === 'ADMIN' ? true : cods.some((c) => permisos.includes(c))),
    refrescarPerfil: vi.fn(),
  };

  return render(
    <AuthContext.Provider value={authValue}>
      <SupervisorMisionesPage />
    </AuthContext.Provider>
  );
}

describe('SupervisorMisionesPage (/gestion/supervisor/misiones - H48)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('muestra la tabla en solo lectura con los 4 tipos de misión ICS, unidad, fechas y sin botones de despacho/cancelación', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [
        {
          id: 'm-1',
          codigo: 'MIS-2026-0001',
          titulo: 'Verificación anegamiento',
          descripcion: null,
          tipoMision: 'VERIFICACION',
          estado: 'EN_CURSO',
          prioridad: 'ALTA',
          incidenteId: 'inc-1',
          incidenteCodigo: 'INC-2026-001',
          incidenteTipoAfectacion: 'Anegamiento',
          patrullaNombre: 'Patrulla Norte 1',
          delegacionNombre: 'Norte',
          fechaInicio: '2026-12-01T10:00:00.000Z',
          fechaCierre: null,
          creadoEn: '2026-12-01T09:30:00.000Z',
          actualizadoEn: '2026-12-01T10:00:00.000Z',
        },
        {
          id: 'm-2',
          codigo: 'MIS-2026-0002',
          titulo: 'Despeje de vía',
          descripcion: null,
          tipoMision: 'ATENCION_CUADRILLA',
          estado: 'COMPLETADA',
          prioridad: 'CRITICA',
          incidenteId: 'inc-2',
          incidenteCodigo: 'INC-2026-002',
          cuadrillaNombre: 'Cuadrilla Sur 1',
          delegacionNombre: 'Sur',
          fechaInicio: '2026-12-01T11:00:00.000Z',
          fechaCierre: '2026-12-01T15:00:00.000Z',
          creadoEn: '2026-12-01T10:30:00.000Z',
          actualizadoEn: '2026-12-01T15:00:00.000Z',
        },
        {
          id: 'm-3',
          codigo: 'MIS-2026-0003',
          titulo: 'Limpieza canal preventivo',
          descripcion: null,
          tipoMision: 'PREVENCION',
          estado: 'DESPACHADA',
          prioridad: 'MEDIA',
          eventoPrevencionCodigo: 'EPREV-2026-001',
          eventoPrevencionNombre: 'Canal Las Ánimas',
          patrullaNombre: 'Patrulla Costa 1',
          delegacionNombre: 'Costa',
          fechaInicio: null,
          fechaCierre: null,
          creadoEn: '2026-12-02T08:00:00.000Z',
          actualizadoEn: '2026-12-02T08:00:00.000Z',
        },
        {
          id: 'm-4',
          codigo: 'MIS-2026-0004',
          titulo: 'Recuperación sector Collico',
          descripcion: null,
          tipoMision: 'RECUPERACION',
          estado: 'CANCELADA',
          prioridad: 'BAJA',
          recuperacionCodigo: 'REC-2026-001',
          recuperacionNombre: 'Reposición luminarias Collico',
          cuadrillaNombre: 'Cuadrilla Calle Calle',
          delegacionNombre: 'Calle Calle',
          fechaInicio: '2026-12-02T09:00:00.000Z',
          fechaCierre: '2026-12-02T12:00:00.000Z',
          creadoEn: '2026-12-02T08:30:00.000Z',
          actualizadoEn: '2026-12-02T12:00:00.000Z',
        },
      ],
      meta: { total: 4, page: 1, limit: 20, totalPages: 1, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    renderConUsuario(['misiones:leer']);

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0001')).toBeInTheDocument();
    });

    expect(screen.getByText('INC-2026-001')).toBeInTheDocument();
    expect(screen.getByText('EPREV-2026-001')).toBeInTheDocument();
    expect(screen.getByText('REC-2026-001')).toBeInTheDocument();
    expect(screen.getByText('Patrulla Norte 1')).toBeInTheDocument();
    expect(screen.getByText('Cuadrilla Sur 1')).toBeInTheDocument();
    expect(screen.getByText('Solo lectura')).toBeInTheDocument();
    expect(screen.getByText('Sin iniciar')).toBeInTheDocument();

    // Aserción estricta de solo lectura: no existen botones de mutación
    expect(screen.queryByRole('button', { name: /despachar|reasignar|cancelar misión|cerrar misión|nueva misión|editar/i })).toBeNull();
  });

  it('aplica filtros combinados H34 por estado, tipo de misión, delegación y texto', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [],
      meta: { total: 0, page: 1, limit: 20, totalPages: 0, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    renderConUsuario(['misiones:leer']);

    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Cancelada' }));
    fireEvent.change(screen.getByLabelText(/Tipo de Misión/i), {
      target: { value: 'RECUPERACION' },
    });
    fireEvent.change(screen.getByLabelText(/Delegación Territorial/i), {
      target: { value: 'Costa' },
    });

    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({
          estado: 'CANCELADA',
          tipoMision: 'RECUPERACION',
          delegacion: 'Costa',
          page: 1,
        }),
        expect.any(String)
      );
    });
  });

  it('renderiza EmptyState institucional cuando no hay misiones coincidentes', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [],
      meta: { total: 0, page: 1, limit: 20, totalPages: 0, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    renderConUsuario(['misiones:leer']);

    await waitFor(() => {
      expect(screen.getByText('No existen misiones registradas')).toBeInTheDocument();
    });
  });

  it('bloquea el acceso con AccesoDenegadoState si el usuario no posee misiones:leer', () => {
    renderConUsuario([], 'CALL_CENTER', 'Operador Call Center');

    expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
    expect(screen.getByText(/Supervisión y Consulta de Misiones Tácticas/i)).toBeInTheDocument();
    expect(misionesService.listar).not.toHaveBeenCalled();
  });
});
