import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AsistenciaSocialTabla from '../AsistenciaSocialTabla';
import * as asistenciaSocialService from '@/services/asistenciaSocialService';
import type { EventoAsistenciaSocialItem, EstadoEventoSocial } from '@/types/asistenciaSocial';

function crearEventoMock(
  id: string,
  codigo: string,
  estado: EstadoEventoSocial,
  folioFibe: string | null = null
): EventoAsistenciaSocialItem {
  return {
    id,
    codigo,
    descripcion: 'Caso social de prueba',
    tipoAfectacion: 'VIVIENDA_ANEGADA',
    personasAfectadas: 3,
    familiasAfectadas: 1,
    direccionTexto: 'Calle Los Alerces 100',
    latitud: -39.82,
    longitud: -73.22,
    prioridad: 'ALTA',
    estado,
    contactoNombre: 'María González',
    contactoTelefono: '+56912345678',
    contactoRut: null,
    cuadranteId: null,
    cuadranteNombre: null,
    incidenteId: null,
    asistenteSocialId: estado === 'PENDIENTE' ? null : 'asoc-1',
    asistenteSocialNombre: estado === 'PENDIENTE' ? null : 'Camila Valenzuela',
    folioFibe,
    creadoPor: { id: 'user-1', nombre: 'Encargado' },
    creadoEn: '2026-10-05T12:00:00.000Z',
    actualizadoEn: '2026-10-05T12:00:00.000Z',
  };
}

describe('AsistenciaSocialTabla — Acciones FIBE (HU-71)', () => {
  const meta = { total: 5, pagina: 1, limite: 10, totalPaginas: 1 };

  const eventos: EventoAsistenciaSocialItem[] = [
    crearEventoMock('1', 'AS-2026-0001', 'PENDIENTE'),
    crearEventoMock('2', 'AS-2026-0002', 'ASIGNADO'),
    crearEventoMock('3', 'AS-2026-0003', 'EN_EVALUACION_FIBE', 'FIBE-2026-0003'),
    crearEventoMock('4', 'AS-2026-0004', 'FINALIZADO', 'FIBE-2026-0004'),
    crearEventoMock('5', 'AS-2026-0005', 'DESCARTADO'),
  ];

  it('muestra "Registrar Ficha FIBE" en ASIGNADO y "Editar Ficha FIBE" en EN_EVALUACION_FIBE cuando puedeGestionarFibe es true', () => {
    render(
      <AsistenciaSocialTabla
        eventos={eventos}
        meta={meta}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={true}
      />
    );

    const botonesRegistrar = screen.getAllByRole('button', { name: /Registrar Ficha FIBE/i });
    const botonesEditar = screen.getAllByRole('button', { name: /Editar Ficha FIBE/i });

    expect(botonesRegistrar).toHaveLength(1);
    expect(botonesEditar).toHaveLength(1);
    expect(screen.getByText('FIBE: FIBE-2026-0003')).toBeDefined();
  });

  it('oculta las acciones de Ficha FIBE cuando el usuario no tiene permiso asistencia_social:fibe:gestionar', () => {
    render(
      <AsistenciaSocialTabla
        eventos={eventos}
        meta={meta}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={false}
      />
    );

    expect(screen.queryByRole('button', { name: /Registrar Ficha FIBE/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /Editar Ficha FIBE/i })).toBeNull();
  });

  it('oculta acciones FIBE si el caso pertenece a otro asistente social y las muestra si esAdmin es true (BUG-H71-WEB-08)', () => {
    const eventoAjeno = crearEventoMock('99', 'AS-2026-0099', 'ASIGNADO');
    eventoAjeno.asistenteSocialId = 'otro-asoc';

    const { rerender } = render(
      <AsistenciaSocialTabla
        eventos={[eventoAjeno]}
        meta={{ total: 1, pagina: 1, limite: 10, totalPaginas: 1 }}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={true}
        esAdmin={false}
        usuarioId="asoc-1"
      />
    );

    expect(screen.queryByRole('button', { name: /Registrar Ficha FIBE/i })).toBeNull();

    rerender(
      <AsistenciaSocialTabla
        eventos={[eventoAjeno]}
        meta={{ total: 1, pagina: 1, limite: 10, totalPaginas: 1 }}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={true}
        esAdmin={true}
        usuarioId="admin-1"
      />
    );

    expect(screen.getByRole('button', { name: /Registrar Ficha FIBE/i })).toBeDefined();
  });
});

describe('HU-72 AsistenciaSocialTabla — cierre oficial de caso social', () => {
  const meta = { total: 5, pagina: 1, limite: 10, totalPaginas: 1 };
  const eventos: EventoAsistenciaSocialItem[] = [
    crearEventoMock('1', 'AS-2026-0001', 'PENDIENTE'),
    crearEventoMock('2', 'AS-2026-0002', 'ASIGNADO'),
    crearEventoMock('3', 'AS-2026-0003', 'EN_EVALUACION_FIBE'),
    crearEventoMock('4', 'AS-2026-0004', 'FINALIZADO'),
    crearEventoMock('5', 'AS-2026-0005', 'DESCARTADO'),
  ];

  it('HU-72 habilita Finalizar solo en el caso EN_EVALUACION_FIBE y deshabilita los demás estados con permiso', () => {
    render(
      <AsistenciaSocialTabla
        eventos={eventos}
        meta={meta}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={true}
      />
    );

    const botonesFinalizar = screen.getAllByRole('button', { name: /^Finalizar$/i });
    expect(botonesFinalizar).toHaveLength(5);
    const habilitados = botonesFinalizar.filter((b) => !(b as HTMLButtonElement).disabled);
    expect(habilitados).toHaveLength(1);
  });

  it('HU-72 oculta Finalizar cuando puedeGestionarFibe es false', () => {
    render(
      <AsistenciaSocialTabla
        eventos={eventos}
        meta={meta}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={false}
      />
    );

    expect(screen.queryByRole('button', { name: /^Finalizar$/i })).toBeNull();
  });

  it('HU-72 abre el modal de confirmación con advertencia irreversible y límite de dictamen', () => {
    render(
      <AsistenciaSocialTabla
        eventos={[crearEventoMock('3', 'AS-2026-0003', 'EN_EVALUACION_FIBE')]}
        meta={{ total: 1, pagina: 1, limite: 10, totalPaginas: 1 }}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={true}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^Finalizar$/i }));

    expect(screen.getByText(/Confirmación irreversible/i)).toBeDefined();
    expect(
      screen.getByLabelText(/Resumen de dictamen final \(opcional\)/i)
    ).toBeDefined();
    expect(
      (screen.getByLabelText(/Resumen de dictamen final \(opcional\)/i) as HTMLTextAreaElement)
        .maxLength
    ).toBe(2000);
  });

  it('HU-72 renderiza estados y prioridades como Chip en Sentence Case', () => {
    render(
      <AsistenciaSocialTabla
        eventos={[crearEventoMock('4', 'AS-2026-0004', 'FINALIZADO')]}
        meta={{ total: 1, pagina: 1, limite: 10, totalPaginas: 1 }}
        onCambiarPagina={vi.fn()}
      />
    );

    expect(screen.getByText('Finalizado')).toBeDefined();
    expect(screen.getByText('Alta')).toBeDefined();
    expect(screen.queryByText('FINALIZADO')).toBeNull();
  });

  it('muestra botón PDF FIBE cuando el evento tiene folioFibe y dispara descargarFichaFibePdf', async () => {
    const spyPdf = vi
      .spyOn(asistenciaSocialService, 'descargarFichaFibePdf')
      .mockResolvedValueOnce({ nombreArchivo: 'ficha-fibe-01.05.000001.pdf' });

    render(
      <AsistenciaSocialTabla
        eventos={[
          crearEventoMock('ev-1', 'AS-2026-0001', 'EN_EVALUACION_FIBE', '01.05.000001'),
        ]}
        meta={{ total: 1, pagina: 1, limite: 10, totalPaginas: 1 }}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={true}
      />
    );

    const btnPdf = screen.getByRole('button', { name: /PDF FIBE/i });
    expect(btnPdf).toBeInTheDocument();
    fireEvent.click(btnPdf);

    await waitFor(() => {
      expect(spyPdf).toHaveBeenCalledWith('ev-1', '01.05.000001');
    });
  });

  it('abre el modal de detalle al hacer clic o presionar Enter sobre una fila', () => {
    render(
      <AsistenciaSocialTabla
        eventos={[crearEventoMock('ev-10', 'AS-2026-0010', 'PENDIENTE')]}
        meta={{ total: 1, pagina: 1, limite: 10, totalPaginas: 1 }}
        onCambiarPagina={vi.fn()}
      />
    );

    const fila = screen.getByRole('row', {
      name: /Ver detalle del caso social AS-2026-0010/i,
    });

    fireEvent.click(fila);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar ventana modal' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    fireEvent.keyDown(fila, { key: 'Enter' });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('no abre el modal de detalle cuando se hace clic en el botón Finalizar', () => {
    render(
      <AsistenciaSocialTabla
        eventos={[crearEventoMock('ev-11', 'AS-2026-0011', 'EN_EVALUACION_FIBE')]}
        meta={{ total: 1, pagina: 1, limite: 10, totalPaginas: 1 }}
        onCambiarPagina={vi.fn()}
        puedeGestionarFibe={true}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^Finalizar$/i }));

    expect(screen.getByText(/Confirmación irreversible/i)).toBeInTheDocument();
    expect(screen.queryByText(/Caracterización del Caso y Daño/i)).toBeNull();
  });
});
