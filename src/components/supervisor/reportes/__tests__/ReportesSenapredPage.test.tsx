import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import SupervisorReportesPage from '@/app/(gestion)/gestion/reportes/page';

let mockSearchParamsString = '';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mockSearchParamsString),
}));

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    delegaciones: [
      { id: '30000000-0000-4000-8000-000000000001', nombre: 'Delegación Norte' },
      { id: '30000000-0000-4000-8000-000000000002', nombre: 'Delegación Sur' },
    ],
    cargando: false,
    resolverNombre: (id: string) => id,
  }),
}));

const mockListarEventosAtp = vi.fn();
const mockObtenerEventoAtp = vi.fn();
vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: (...args: unknown[]) => mockListarEventosAtp(...args),
  obtenerEventoAtp: (...args: unknown[]) => mockObtenerEventoAtp(...args),
}));

const mockExportarInformeAlfa37g = vi.fn();
vi.mock('@/services/reportesService', () => ({
  reportesService: {
    exportarInformeAlfa37g: (...args: unknown[]) =>
      mockExportarInformeAlfa37g(...args),
  },
}));

function buildAuthValue(permisos: string[], rolCodigo = 'SUPERVISOR'): AuthContextValue {
  const usuario: AuthContextValue['usuario'] = {
    id: '00000000-0000-4000-8000-000000000010',
    rut: '11111111-1',
    nombre: rolCodigo === 'ADMIN' ? 'Administrador' : 'Supervisor Estratégico',
    email: rolCodigo === 'ADMIN' ? 'admin@valdivia.cl' : 'supervisor@valdivia.cl',
    rolId:
      rolCodigo === 'ADMIN'
        ? '20000000-0000-4000-8000-000000000001'
        : '20000000-0000-4000-8000-000000000010',
    rolNombre: rolCodigo === 'ADMIN' ? 'Administrador' : 'Supervisor Estratégico',
    rolCodigo,
    delegacionId: null,
    permisos,
  };

  // Sin bypass artificial de ADMIN: refleja el comportamiento real de AuthContext
  return {
    usuario,
    token: 'jwt-valid',
    estaAutenticado: true,
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (cod) => permisos.includes(cod),
    tieneAlgunPermiso: (cods) => cods.some((c) => permisos.includes(c)),
    refrescarPerfil: vi.fn(),
  };
}

function renderConAuth(permisos: string[], rolCodigo = 'SUPERVISOR') {
  return render(
    <AuthContext.Provider value={buildAuthValue(permisos, rolCodigo)}>
      <SupervisorReportesPage />
    </AuthContext.Provider>
  );
}

describe('/gestion/reportes — Exportación Informe Alfa 37G SENAPRED (H46)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParamsString = '';
    mockListarEventosAtp.mockResolvedValue({
      exito: true,
      eventos: [
        {
          id: '50000000-0000-4000-8000-000000000001',
          codigo: 'ATP-2026-01',
          nombre: 'Sistema Frontal Primavera',
        },
      ],
    });
    mockObtenerEventoAtp.mockResolvedValue({ exito: false });
  });

  it('bloquea acceso con AccesoDenegadoState si falta reportes:senapred:exportar en SUPERVISOR', () => {
    renderConAuth(['dashboard:estadisticas:leer'], 'SUPERVISOR');

    expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Exportar SENAPRED/i })
    ).toBeNull();
  });

  it('permite acceso al perfil ADMIN aunque permisos[] no contenga reportes:senapred:exportar (BUG-H46-WEB-02)', async () => {
    renderConAuth([], 'ADMIN');

    await waitFor(() => {
      expect(mockListarEventosAtp).toHaveBeenCalled();
    });

    expect(
      screen.getByRole('button', { name: /Exportar SENAPRED/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Volver al Dashboard/i })
    ).toBeInTheDocument();
  });

  it('precarga filtros desde URLSearchParams, permite cambiar formato a CSV y muestra folio de auditoría al exportar', async () => {
    mockSearchParamsString =
      'fechaDesde=2026-10-01&fechaHasta=2026-10-31&delegacionId=30000000-0000-4000-8000-000000000001&eventoAtpId=50000000-0000-4000-8000-000000000001';

    mockExportarInformeAlfa37g.mockResolvedValue({
      exito: true,
      nombreArchivo: 'informe-alfa-37g-atp-2026-01-2026-10-01_a_2026-10-31.csv',
      auditoriaId: 'aud-9999-8888',
      formato: 'csv',
      generadoEn: '2026-10-31T15:00:00.000Z',
      mensaje: 'Informe Alfa 37G (CSV) descargado exitosamente.',
    });

    renderConAuth(['reportes:senapred:exportar']);

    await waitFor(() => {
      expect(mockListarEventosAtp).toHaveBeenCalled();
    });

    expect((screen.getByLabelText(/Fecha desde/i) as HTMLInputElement).value).toBe(
      '2026-10-01'
    );
    expect((screen.getByLabelText(/Fecha hasta/i) as HTMLInputElement).value).toBe(
      '2026-10-31'
    );

    const radioCsv = screen.getByRole('radio', { name: /CSV \/ Excel UTF-8/i });
    fireEvent.click(radioCsv);

    const btnExportar = screen.getByRole('button', { name: /Exportar SENAPRED/i });
    fireEvent.click(btnExportar);

    await waitFor(() => {
      expect(mockExportarInformeAlfa37g).toHaveBeenCalledWith({
        fechaDesde: '2026-10-01',
        fechaHasta: '2026-10-31',
        delegacionId: '30000000-0000-4000-8000-000000000001',
        eventoAtpId: '50000000-0000-4000-8000-000000000001',
        formato: 'csv',
      });
    });

    expect(await screen.findByText(/aud-9999-8888/i)).toBeInTheDocument();
    expect(
      screen.getByText(/informe-alfa-37g-atp-2026-01-2026-10-01_a_2026-10-31\.csv/i)
    ).toBeInTheDocument();
  });

  it('deriva fechaDesde consistente cuando llega solo fechaHasta de un mes previo y resincroniza ante cambios de searchParams (BUG-H46-WEB-03)', async () => {
    mockSearchParamsString = 'fechaHasta=2026-11-15';

    const { rerender } = renderConAuth(['reportes:senapred:exportar']);

    await waitFor(() => {
      expect(mockListarEventosAtp).toHaveBeenCalled();
    });

    expect((screen.getByLabelText(/Fecha desde/i) as HTMLInputElement).value).toBe(
      '2026-11-01'
    );
    expect((screen.getByLabelText(/Fecha hasta/i) as HTMLInputElement).value).toBe(
      '2026-11-15'
    );
    expect(
      screen.getByRole('button', { name: /Exportar SENAPRED/i })
    ).not.toBeDisabled();

    // Cambio dinámico de searchParams mientras la vista permanece montada
    mockSearchParamsString = 'fechaDesde=2026-09-01&fechaHasta=2026-09-30';
    rerender(
      <AuthContext.Provider value={buildAuthValue(['reportes:senapred:exportar'])}>
        <SupervisorReportesPage />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect((screen.getByLabelText(/Fecha desde/i) as HTMLInputElement).value).toBe(
        '2026-09-01'
      );
      expect((screen.getByLabelText(/Fecha hasta/i) as HTMLInputElement).value).toBe(
        '2026-09-30'
      );
    });
  });

  it('notifica si falla la carga de Eventos ATP y evita selector desincronizado si eventoAtpId no figura en catálogo (BUG-H46-WEB-03, BUG-H46-WEB-04)', async () => {
    mockListarEventosAtp.mockResolvedValueOnce({
      exito: false,
      eventos: [],
      mensaje: 'Servicio de Eventos ATP temporalmente no disponible.',
    });
    mockSearchParamsString =
      'fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=50000000-0000-4000-8000-000000000099';

    renderConAuth(['reportes:senapred:exportar']);

    expect(
      await screen.findByText(/Servicio de Eventos ATP temporalmente no disponible\./i)
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/no figura en los primeros 100 registros/i)
    ).toBeInTheDocument();

    const selectAtp = screen.getByLabelText(/Evento ATP asociado/i) as HTMLSelectElement;
    expect(selectAtp.value).toBe('50000000-0000-4000-8000-000000000099');

    fireEvent.click(screen.getByRole('button', { name: /Quitar filtro ATP/i }));
    expect(selectAtp.value).toBe('');
  });

  it('muestra error de validación si rango supera 366 días y deshabilita envío', async () => {
    mockSearchParamsString = 'fechaDesde=2025-01-01&fechaHasta=2026-06-01';
    renderConAuth(['reportes:senapred:exportar']);

    await waitFor(() => {
      expect(mockListarEventosAtp).toHaveBeenCalled();
    });

    expect(
      screen.getByText(/El rango de fechas no puede superar los 366 días/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Exportar SENAPRED/i })
    ).toBeDisabled();
  });

  it('despliega mensaje y erroresCampo ante HTTP 400, y libera estado exportando si ocurre una excepción (BUG-H46-WEB-04)', async () => {
    mockSearchParamsString = 'fechaDesde=2026-10-01&fechaHasta=2026-10-31';
    mockExportarInformeAlfa37g.mockResolvedValueOnce({
      exito: false,
      codigoError: 400,
      mensaje: 'Parámetros de exportación inválidos.',
      erroresCampo: [
        { campo: 'fechaHasta', mensaje: 'No puede exceder 366 días.' },
      ],
    });

    renderConAuth(['reportes:senapred:exportar']);

    await waitFor(() => {
      expect(mockListarEventosAtp).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByRole('button', { name: /Exportar SENAPRED/i }));

    expect(
      await screen.findByText(/Parámetros de exportación inválidos\./i)
    ).toBeInTheDocument();
    expect(screen.getByText(/No puede exceder 366 días\./i)).toBeInTheDocument();

    // Excepción inesperada -> finally debe liberar el botón
    mockExportarInformeAlfa37g.mockRejectedValueOnce(new Error('Boom'));
    fireEvent.click(screen.getByRole('button', { name: /Exportar SENAPRED/i }));

    expect(
      await screen.findByText(/Ocurrió un error inesperado al exportar el Informe Alfa 37G\./i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Exportar SENAPRED/i })
    ).not.toBeDisabled();
  });
});
