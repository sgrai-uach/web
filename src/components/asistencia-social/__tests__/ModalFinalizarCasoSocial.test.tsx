import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ModalFinalizarCasoSocial from '../ModalFinalizarCasoSocial';
import {
  finalizarCasoSocial,
  AsistenciaSocialServiceError,
} from '@/services/asistenciaSocialService';
import type { EventoAsistenciaSocialItem } from '@/types/asistenciaSocial';

vi.mock('@/services/asistenciaSocialService', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@/services/asistenciaSocialService')>();
  return { ...actual, finalizarCasoSocial: vi.fn() };
});

describe('ModalFinalizarCasoSocial (HU-72)', () => {
  const caso = {
    id: '70000000-0000-4000-8000-000000000001',
    codigo: 'AS-2026-0001',
    direccionTexto: 'Calle Los Alerces 1420',
    personasAfectadas: 4,
    familiasAfectadas: 1,
  };

  const casoFinalizado: EventoAsistenciaSocialItem = {
    id: caso.id,
    codigo: caso.codigo,
    descripcion: 'Vivienda anegada',
    tipoAfectacion: 'VIVIENDA_ANEGADA',
    personasAfectadas: 4,
    familiasAfectadas: 1,
    direccionTexto: caso.direccionTexto,
    latitud: -39.8234,
    longitud: -73.2189,
    prioridad: 'ALTA',
    estado: 'FINALIZADO',
    fechaCierre: '2026-11-20T15:30:00.000Z',
    observacionesCierre: 'Se entrega kit de emergencia.',
    contactoNombre: null,
    contactoTelefono: null,
    contactoRut: null,
    cuadranteId: null,
    cuadranteNombre: null,
    incidenteId: null,
    eventoAtpId: null,
    asistenteSocialId: null,
    asistenteSocialNombre: null,
    creadoPor: { id: 'user-1', nombre: 'Encargado' },
    creadoEn: '2026-11-01T10:00:00.000Z',
    actualizadoEn: '2026-11-20T15:30:00.000Z',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('no debe renderizar nada si no hay caso seleccionado', () => {
    const { container } = render(
      <ModalFinalizarCasoSocial
        isOpen={true}
        caso={null}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    expect(container.firstChild).toBeNull();
  });

  it('debe mostrar el código, la advertencia y el campo de dictamen', () => {
    render(
      <ModalFinalizarCasoSocial
        isOpen={true}
        caso={caso}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    expect(screen.getAllByText('AS-2026-0001').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Confirmación irreversible/i)).toBeDefined();
    expect(
      screen.getByLabelText(/Resumen de dictamen final \(opcional\)/i)
    ).toBeDefined();
  });

  it('debe enviar el dictamen y notificar al éxito', async () => {
    const onSuccess = vi.fn();
    const onClose = vi.fn();
    vi.mocked(finalizarCasoSocial).mockResolvedValueOnce(casoFinalizado);

    render(
      <ModalFinalizarCasoSocial
        isOpen={true}
        caso={caso}
        onClose={onClose}
        onSuccess={onSuccess}
      />
    );

    fireEvent.change(
      screen.getByLabelText(/Resumen de dictamen final \(opcional\)/i),
      { target: { value: '  Se entrega kit de emergencia.  ' } }
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Finalizar Caso Social/i })
    );

    await waitFor(() => {
      expect(finalizarCasoSocial).toHaveBeenCalledWith(
        caso.id,
        '  Se entrega kit de emergencia.  '
      );
    });
    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith(casoFinalizado);
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('debe mostrar el error del backend cuando el caso cambió de estado', async () => {
    vi.mocked(finalizarCasoSocial).mockRejectedValueOnce(
      new AsistenciaSocialServiceError(
        'El caso social se encuentra en estado PENDIENTE y no puede finalizarse.',
        { statusCode: 409 }
      )
    );

    render(
      <ModalFinalizarCasoSocial
        isOpen={true}
        caso={caso}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Finalizar Caso Social/i })
    );

    await waitFor(() => {
      expect(
        screen.getByText(/no puede finalizarse/i)
      ).toBeDefined();
    });
  });

  it('debe limitar el dictamen a 2000 caracteres', () => {
    render(
      <ModalFinalizarCasoSocial
        isOpen={true}
        caso={caso}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    const textarea = screen.getByLabelText(
      /Resumen de dictamen final \(opcional\)/i
    ) as HTMLTextAreaElement;

    expect(textarea.maxLength).toBe(2000);
  });

  it('HU-72 no referencia DIDECO ni albergues en el dictamen de ejemplo (§3.5)', () => {
    const { container } = render(
      <ModalFinalizarCasoSocial
        isOpen={true}
        caso={caso}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    const textarea = screen.getByLabelText(
      /Resumen de dictamen final \(opcional\)/i
    ) as HTMLTextAreaElement;
    expect(textarea.placeholder).toMatch(/FIBE/i);
    expect(container.textContent).not.toMatch(/dideco|albergue/i);
    expect(textarea.placeholder).not.toMatch(/dideco|albergue/i);
  });
});
