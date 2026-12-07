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
vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: (...args: unknown[]) => mockListarEventosAtp(...args),
}));

const mockExportarInformeAlfa37g = vi.fn();
vi.mock('@/services/reportesService', () => ({
  reportesService: {
    exportarInformeAlfa37g: (...args: unknown[]) =>
      mockExportarInformeAlfa37g(...args),
  },
}));

function renderConAuth(permisos: string[], rolCodigo = 'SUPERVISOR') {
  const usuario: AuthContextValue['usuario'] = {
    id: '00000000-0000-4000-8000-000000000010',
    rut: '11111111-1',
    nombre: 'Supervisor Estratégico',
    email: 'supervisor@valdivia.cl',
    rolId: '20000000-0000-4000-8000-000000000010',
    rolNombre: 'Supervisor Estratégico',
    rolCodigo,
    delegacionId: null,
    permisos,
  };

  const authValue: AuthContextValue = {
    usuario,
    token: 'jwt-valid',
    estaAutenticado: true,
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (cod) =>
      rolCodigo === 'ADMIN' ? true : permisos.includes(cod),
    tieneAlgunPermiso: (cods) =>
      rolCodigo === 'ADMIN' ? true : cods.some((c) => permisos.includes(c)),
    refrescarPerfil: vi.fn(),
  };

  return render(
    <AuthContext.Provider value={authValue}>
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
  });

  it('bloquea acceso con AccesoDenegadoState si falta reportes:senapred:exportar', () => {
    renderConAuth(['dashboard:estadisticas:leer'], 'SUPERVISOR');

    expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Exportar SENAPRED/i })
    ).toBeNull();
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
      expect(mockExportarInformeAlfa37g).toHaveBeenCalledWith(
        {
          fechaDesde: '2026-10-01',
          fechaHasta: '2026-10-31',
          delegacionId: '30000000-0000-4000-8000-000000000001',
          eventoAtpId: '50000000-0000-4000-8000-000000000001',
          formato: 'csv',
        },
        '00000000-0000-4000-8000-000000000010'
      );
    });

    expect(await screen.findByText(/aud-9999-8888/i)).toBeInTheDocument();
    expect(
      screen.getByText(/informe-alfa-37g-atp-2026-01-2026-10-01_a_2026-10-31\.csv/i)
    ).toBeInTheDocument();
  });

  it('muestra error de validación si rango supera 366 días y deshabilita envío', async () => {
    mockSearchParamsString = 'fechaDesde=2025-01-01&fechaHasta=2026-06-01';
    renderConAuth(['reportes:senapred:exportar']);

    expect(
      screen.getByText(/El rango de fechas no puede superar los 366 días/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Exportar SENAPRED/i })
    ).toBeDisabled();
  });

  it('captura y despliega error retornado por la API', async () => {
    mockSearchParamsString = 'fechaDesde=2026-10-01&fechaHasta=2026-10-31';
    mockExportarInformeAlfa37g.mockResolvedValue({
      exito: false,
      codigoError: 403,
      mensaje: 'No cuentas con permisos para exportar reportes oficiales SENAPRED.',
    });

    renderConAuth(['reportes:senapred:exportar']);

    fireEvent.click(screen.getByRole('button', { name: /Exportar SENAPRED/i }));

    expect(
      await screen.findByText(
        /No cuentas con permisos para exportar reportes oficiales SENAPRED\./i
      )
    ).toBeInTheDocument();
  });
});
