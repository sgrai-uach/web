import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AuditoriaSistemaPanel from '@/components/admin/configuracion/AuditoriaSistemaPanel';
import * as sistemaService from '@/services/sistemaService';

const mockShowError = vi.fn();
const mockShowSuccess = vi.fn();

vi.mock('@/components/ui/Toast', () => ({
  useToast: () => ({
    showError: mockShowError,
    showSuccess: mockShowSuccess,
  }),
}));

describe('AuditoriaSistemaPanel', () => {
  const mockListado = {
    data: [
      {
        id: '80000000-0000-4000-8000-000000000001',
        evento: 'PERMISOS_ROL_ACTUALIZADOS',
        modulo: 'ROLES_PERMISOS',
        accion: 'CAMBIAR_PERMISOS',
        severidad: 'WARN',
        entidadTipo: 'rol',
        entidadId: '20000000-0000-4000-8000-000000000010',
        entidadNombre: 'Supervisor Estratégico',
        resumen: "Permisos actualizados para el rol 'Supervisor Estratégico' (+1 agregados, -1 revocados)",
        usuario: {
          id: '00000000-0000-4000-8000-000000000001',
          nombre: 'Administrador DGRD',
          email: 'admin@valdivia.cl',
          rolNombre: 'Administrador',
        },
        ip: '127.0.0.1',
        userAgent: 'Vitest',
        ruta: '/api/seguridad/roles/20000000-0000-4000-8000-000000000010/permisos',
        metodo: 'PUT',
        codigoHttp: 200,
        detalle: {
          permisosAgregados: ['sistema:auditoria:leer'],
          permisosRevocados: ['recursos:eliminar'],
        },
        creadoEn: '2026-12-22T01:30:00.000Z',
      },
    ],
    meta: {
      total: 1,
      page: 1,
      limit: 20,
      totalPages: 1,
      hasNext: false,
      hasPrev: false,
    },
    resumen: {
      totalEventos: 1,
      eventosCriticosOAltos: 0,
      eventosAdvertencia: 1,
      eventosUltimas24h: 1,
    },
  };

  const mockFiltros = {
    modulos: [
      { valor: 'ROLES_PERMISOS', etiqueta: 'Roles y Permisos' },
      { valor: 'AUTENTICACION', etiqueta: 'Autenticación y Sesiones' },
    ],
    acciones: [{ valor: 'CAMBIAR_PERMISOS', etiqueta: 'Cambio de permisos' }],
    severidades: [{ valor: 'WARN', etiqueta: 'Advertencia' }],
    eventos: ['PERMISOS_ROL_ACTUALIZADOS'],
    usuarios: [
      {
        id: '00000000-0000-4000-8000-000000000001',
        nombre: 'Administrador DGRD',
        email: 'admin@valdivia.cl',
        rolNombre: 'Administrador',
      },
    ],
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    mockShowError.mockReset();
    mockShowSuccess.mockReset();
    vi.spyOn(sistemaService, 'obtenerOpcionesFiltrosAuditoria').mockResolvedValue(mockFiltros);
    vi.spyOn(sistemaService, 'listarAuditoriaSistema').mockResolvedValue(mockListado);
  });

  it('renderiza KPIs, eventos y permite abrir el modal de detalle con diff de permisos', async () => {
    render(<AuditoriaSistemaPanel />);

    await waitFor(() => {
      expect(screen.getByText('Permisos de rol actualizados')).toBeInTheDocument();
    });

    expect(screen.getByText('Administrador DGRD')).toBeInTheDocument();
    expect(screen.getAllByText(/Supervisor Estratégico/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Ver detalle de PERMISOS_ROL_ACTUALIZADOS/i }));

    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: /Detalle de evento de auditoría/i })).toBeInTheDocument();
    });

    expect(screen.getByText('+sistema:auditoria:leer')).toBeInTheDocument();
    expect(screen.getByText('-recursos:eliminar')).toBeInTheDocument();
  });

  it('aplica filtro por módulo y ejecuta exportación CSV', async () => {
    const listarSpy = vi.spyOn(sistemaService, 'listarAuditoriaSistema');
    const exportarSpy = vi.spyOn(sistemaService, 'exportarAuditoriaCsv').mockResolvedValue({
      blob: new Blob(['col1\nval1'], { type: 'text/csv' }),
      filename: 'auditoria-sgrai-2026-12-22.csv',
    });

    const createObjectUrlMock = vi.fn(() => 'blob:mock-url');
    const revokeObjectUrlMock = vi.fn();
    Object.defineProperty(window.URL, 'createObjectURL', {
      value: createObjectUrlMock,
      writable: true,
    });
    Object.defineProperty(window.URL, 'revokeObjectURL', {
      value: revokeObjectUrlMock,
      writable: true,
    });

    render(<AuditoriaSistemaPanel />);

    await waitFor(() => {
      expect(screen.getByTestId('btn-toggle-filtros')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    await waitFor(() => {
      expect(screen.getByLabelText('Módulo')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText('Módulo'), {
      target: { value: 'ROLES_PERMISOS' },
    });

    await waitFor(() => {
      expect(listarSpy).toHaveBeenCalledWith(
        expect.objectContaining({ modulo: 'ROLES_PERMISOS' })
      );
    });

    fireEvent.click(screen.getByRole('button', { name: /Exportar CSV/i }));

    await waitFor(() => {
      expect(exportarSpy).toHaveBeenCalledWith(
        expect.objectContaining({ modulo: 'ROLES_PERMISOS' })
      );
    });
    expect(mockShowSuccess).toHaveBeenCalled();
  });

  it('ordena el registro de auditoría en servidor al hacer clic en una columna ordenable', async () => {
    const listarSpy = vi.spyOn(sistemaService, 'listarAuditoriaSistema');

    render(<AuditoriaSistemaPanel />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Severidad' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Severidad' }));

    await waitFor(() => {
      expect(listarSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          ordenarPor: 'severidad',
          orden: 'desc',
          page: 1,
        })
      );
    });
  });
});
