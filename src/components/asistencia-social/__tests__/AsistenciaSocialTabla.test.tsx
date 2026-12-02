import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AsistenciaSocialTabla from '../AsistenciaSocialTabla';
import type { EventoAsistenciaSocialItem } from '@/types/asistenciaSocial';

function crearEvento(
  overrides: Partial<EventoAsistenciaSocialItem> = {}
): EventoAsistenciaSocialItem {
  return {
    id: '70000000-0000-4000-8000-000000000001',
    codigo: 'AS-2026-0001',
    descripcion: 'Vivienda anegada con requerimiento FIBE.',
    tipoAfectacion: 'VIVIENDA_ANEGADA',
    personasAfectadas: 4,
    familiasAfectadas: 1,
    direccionTexto: 'Calle Los Alerces 1420',
    latitud: -39.8234,
    longitud: -73.2189,
    prioridad: 'ALTA',
    estado: 'EN_EVALUACION_FIBE',
    contactoNombre: null,
    contactoTelefono: null,
    contactoRut: null,
    delegacionId: null,
    delegacionNombre: null,
    incidenteId: null,
    eventoAtpId: null,
    asistenteSocialId: null,
    asistenteSocialNombre: null,
    creadoPor: { id: 'user-1', nombre: 'Encargado' },
    creadoEn: '2026-11-01T10:00:00.000Z',
    actualizadoEn: '2026-11-01T10:00:00.000Z',
    ...overrides,
  };
}

const meta = { total: 1, pagina: 1, limite: 10, totalPaginas: 1 };

describe('AsistenciaSocialTabla - acción Finalizar Caso Social (HU-72)', () => {
  it('debe mostrar la acción en casos EN_EVALUACION_FIBE con permiso', () => {
    render(
      <AsistenciaSocialTabla
        eventos={[crearEvento()]}
        meta={meta}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={true}
      />
    );

    expect(screen.getByRole('button', { name: /Finalizar/i })).toBeDefined();
  });

  it('no debe mostrar la acción sin permiso', () => {
    render(
      <AsistenciaSocialTabla
        eventos={[crearEvento()]}
        meta={meta}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={false}
      />
    );

    expect(screen.queryByRole('button', { name: /Finalizar/i })).toBeNull();
  });

  it('no debe mostrar la acción en casos que no están en EN_EVALUACION_FIBE', () => {
    render(
      <AsistenciaSocialTabla
        eventos={[crearEvento({ estado: 'PENDIENTE' })]}
        meta={meta}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={true}
      />
    );

    expect(screen.queryByRole('button', { name: /Finalizar/i })).toBeNull();
  });

  it('no debe mostrar la acción en casos ya FINALIZADOS', () => {
    render(
      <AsistenciaSocialTabla
        eventos={[crearEvento({ estado: 'FINALIZADO' })]}
        meta={meta}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={true}
      />
    );

    expect(screen.queryByRole('button', { name: /Finalizar/i })).toBeNull();
  });

  it('debe abrir el modal de confirmación al pulsar Finalizar', () => {
    render(
      <AsistenciaSocialTabla
        eventos={[crearEvento()]}
        meta={meta}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={true}
        usuarioId="user-1"
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Finalizar/i }));

    expect(screen.getByText(/Confirmación irreversible/i)).toBeDefined();
    expect(
      screen.getByLabelText(/Resumen de dictamen final \(opcional\)/i)
    ).toBeDefined();
  });
});
