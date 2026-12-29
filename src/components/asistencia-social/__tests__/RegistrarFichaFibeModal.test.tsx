import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import RegistrarFichaFibeModal from '../RegistrarFichaFibeModal';
import * as asistenciaSocialService from '@/services/asistenciaSocialService';
import type { EventoAsistenciaSocialItem } from '@/types/asistenciaSocial';
import { construirDatosFibeIniciales } from '@/types/fibe';

describe('RegistrarFichaFibeModal (HU-71 alineado a FIBE.jpeg)', () => {
  const mockEventoAsignado: EventoAsistenciaSocialItem = {
    id: '70000000-0000-4000-8000-000000000010',
    codigo: 'AS-2026-0010',
    descripcion: 'Vivienda con filtración severa en techumbre.',
    tipoAfectacion: 'DANO_ESTRUCTURAL',
    personasAfectadas: 1,
    familiasAfectadas: 1,
    direccionTexto: 'Avenida Picarte 2100',
    latitud: -39.8234,
    longitud: -73.2189,
    prioridad: 'ALTA',
    estado: 'ASIGNADO',
    contactoNombre: 'María Elena González',
    contactoTelefono: '+56912345678',
    contactoRut: '12.345.678-5',
    cuadranteId: null,
    cuadranteNombre: 'Cuadrante Sur',
    incidenteId: null,
    eventoAtpId: null,
    asistenteSocialId: 'asoc-1',
    asistenteSocialNombre: 'Camila Valenzuela',
    detallesEvaluacion: {
      nivelCompromisoVivienda: 'GRAVE_INHABITABLE',
    },
    creadoPor: { id: 'user-1', nombre: 'Encargado' },
    creadoEn: '2026-10-05T12:00:00.000Z',
    actualizadoEn: '2026-10-05T12:00:00.000Z',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  function completarFormularioMinimoValido() {
    fireEvent.change(screen.getByLabelText(/Folio oficial de Ficha FIBE/i), {
      target: { value: '01.05.000001' },
    });

    // Pestaña 2: Composición Hogar -> completar segundo apellido del jefe de hogar
    fireEvent.click(screen.getByRole('tab', { name: /2\. Composición Hogar/i }));
    fireEvent.change(screen.getByLabelText(/Segundo Apellido/i), {
      target: { value: 'Pérez' },
    });

    // Pestaña 4: Vivienda y Daño -> seleccionar Destrucción total
    fireEvent.click(screen.getByRole('tab', { name: /4\. Vivienda y Daño/i }));
    fireEvent.change(screen.getByLabelText(/Qué tan afectada resultó la vivienda/i), {
      target: { value: 'DESTRUIDA' },
    });

    // Pestaña 5: Redes y Firmas -> completar RUT encuestador y confirmar firmas
    fireEvent.click(screen.getByRole('tab', { name: /5\. Redes y Firmas/i }));
    fireEvent.change(screen.getByLabelText(/RUT Encuestador\/a/i), {
      target: { value: '11.111.111-1' },
    });
    fireEvent.click(screen.getByLabelText(/Confirmo declaración jurada y firma del encuestado/i));
    fireEvent.click(screen.getByLabelText(/Confirmo firma del encuestador/i));
  }

  it('precarga dirección/UTM, acepta folio con puntos (01.05.000001) y envía datosFibe completo', async () => {
    const actualizado: EventoAsistenciaSocialItem = {
      ...mockEventoAsignado,
      estado: 'EN_EVALUACION_FIBE',
      folioFibe: '01.05.000001',
      nivelDanoVivienda: 'DESTRUCCION_TOTAL',
    };

    const spyRegistrar = vi
      .spyOn(asistenciaSocialService, 'registrarFichaFibe')
      .mockResolvedValueOnce(actualizado);

    const onRegistrada = vi.fn();
    const onClose = vi.fn();

    render(
      <RegistrarFichaFibeModal
        isOpen={true}
        onClose={onClose}
        evento={mockEventoAsignado}
        usuarioId="asoc-1"
        onRegistrada={onRegistrada}
      />
    );

    expect((screen.getByLabelText(/Avenida \/ Calle/i) as HTMLInputElement).value).toBe(
      'Avenida Picarte'
    );
    expect((screen.getByLabelText(/Número/i) as HTMLInputElement).value).toBe('2100');
    expect((screen.getByLabelText(/Huso/i) as HTMLInputElement).value).toBe('18H');

    completarFormularioMinimoValido();
    fireEvent.click(screen.getByRole('button', { name: /Guardar Ficha FIBE/i }));

    await waitFor(() => {
      expect(spyRegistrar).toHaveBeenCalledWith(
        mockEventoAsignado.id,
        expect.objectContaining({
          folioFibe: '01.05.000001',
          personasAfectadas: 1,
          nivelDanoVivienda: 'DESTRUCCION_TOTAL',
          datosFibe: expect.objectContaining({
            direccionHogar: expect.objectContaining({
              calle: 'Avenida Picarte',
              numero: '2100',
              zona: 'URBANA',
            }),
            apreciacionDano: expect.objectContaining({
              afectacionVivienda: 'DESTRUIDA',
            }),
          }),
        }),
        'asoc-1'
      );
      expect(onRegistrada).toHaveBeenCalledWith(actualizado);
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('valida folio obligatorio y formato con letras, números, puntos y guiones', async () => {
    const spyRegistrar = vi.spyOn(asistenciaSocialService, 'registrarFichaFibe');

    render(
      <RegistrarFichaFibeModal
        isOpen={true}
        onClose={vi.fn()}
        evento={mockEventoAsignado}
        onRegistrada={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Guardar Ficha FIBE/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/El folio oficial de la Ficha FIBE es obligatorio/i)
      ).toBeDefined();
    });

    const inputFolio = screen.getByLabelText(/Folio oficial de Ficha FIBE/i);
    fireEvent.change(inputFolio, { target: { value: 'FIBE 2026/01' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Ficha FIBE/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/solo puede contener letras, números, puntos y guiones/i)
      ).toBeDefined();
    });

    expect(spyRegistrar).not.toHaveBeenCalled();
  });

  it('muestra error junto al campo folioFibe cuando la API retorna 409 Conflict por folio duplicado', async () => {
    vi.spyOn(asistenciaSocialService, 'registrarFichaFibe').mockRejectedValueOnce(
      new asistenciaSocialService.AsistenciaSocialServiceError(
        'El folio 01.05.000001 ya está registrado en otro expediente activo.',
        {
          statusCode: 409,
          fieldErrors: {
            folioFibe: 'El folio 01.05.000001 ya está registrado en otro expediente activo.',
          },
        }
      )
    );

    render(
      <RegistrarFichaFibeModal
        isOpen={true}
        onClose={vi.fn()}
        evento={mockEventoAsignado}
        onRegistrada={vi.fn()}
      />
    );

    completarFormularioMinimoValido();
    fireEvent.click(screen.getByRole('button', { name: /Guardar Ficha FIBE/i }));

    await waitFor(() => {
      const alertas = screen.getAllByText(
        /El folio 01\.05\.000001 ya está registrado en otro expediente activo\./i
      );
      expect(alertas.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('hidrata datosFibe en modo edición (EN_EVALUACION_FIBE) y actualiza', async () => {
    const datosPrevios = construirDatosFibeIniciales(mockEventoAsignado, {
      rut: '11.111.111-1',
      nombre: 'Camila Valenzuela',
    });
    datosPrevios.composicionHogar.integrantes[0]!.segundoApellido = 'Pérez';
    datosPrevios.composicionHogar.observaciones = 'Observación previa en terreno.';
    datosPrevios.firmas.encuestadoDeclaraJuramento = true;
    datosPrevios.firmas.encuestadorFirmaConfirmada = true;

    const eventoEnEvaluacion: EventoAsistenciaSocialItem = {
      ...mockEventoAsignado,
      estado: 'EN_EVALUACION_FIBE',
      folioFibe: '01.05.000010',
      nivelDanoVivienda: 'MODERADO',
      observacionesFibe: 'Observación previa en terreno.',
      datosFibe: datosPrevios,
    };

    const spyRegistrar = vi
      .spyOn(asistenciaSocialService, 'registrarFichaFibe')
      .mockResolvedValueOnce(eventoEnEvaluacion);

    render(
      <RegistrarFichaFibeModal
        isOpen={true}
        onClose={vi.fn()}
        evento={eventoEnEvaluacion}
        usuarioId="asoc-1"
        onRegistrada={vi.fn()}
      />
    );

    expect(screen.getByText(/Editar Ficha FIBE/i)).toBeDefined();
    expect(screen.getByText('AS-2026-0010')).toBeDefined();
    expect((screen.getByLabelText(/Folio oficial de Ficha FIBE/i) as HTMLInputElement).value).toBe(
      '01.05.000010'
    );

    fireEvent.click(screen.getByRole('button', { name: /Actualizar Ficha FIBE/i }));

    await waitFor(() => {
      expect(spyRegistrar).toHaveBeenCalledWith(
        eventoEnEvaluacion.id,
        expect.objectContaining({
          folioFibe: '01.05.000010',
        }),
        'asoc-1'
      );
    });
  });

  it('permite elegir 3 necesidades básicas sin borrar selecciones, soporta Pañales Ambos, omite Condición SENAPRED y descarga PDF en edición', async () => {
    const spyPdf = vi
      .spyOn(asistenciaSocialService, 'descargarFichaFibePdf')
      .mockResolvedValueOnce({ nombreArchivo: 'ficha-fibe-01.05.000010.pdf' });

    render(
      <RegistrarFichaFibeModal
        isOpen={true}
        onClose={vi.fn()}
        evento={mockEventoAsignado}
        onRegistrada={vi.fn()}
      />
    );

    // Sección 2: no existe Condición SENAPRED y existen controles Sí/No
    fireEvent.click(screen.getByRole('tab', { name: /2\. Composición Hogar/i }));
    expect(screen.queryByText(/Condición SENAPRED/i)).toBeNull();
    expect(screen.getByText(/Indicadores FIBE \(Sí \/ No\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Agregar integrante/i }));
    expect(screen.getByText(/Total integrantes: 2/i)).toBeInTheDocument();

    // Sección 3: elegir 3 necesidades básicas (Alimentos 1°, Agua 2°, Pañales 3°)
    fireEvent.click(screen.getByRole('tab', { name: /3\. Necesidades Especiales/i }));
    fireEvent.click(screen.getByLabelText(/Seleccionar Alimentos/i));
    fireEvent.click(screen.getByLabelText(/Seleccionar Agua/i));
    fireEvent.click(screen.getByLabelText(/Seleccionar Pañales/i));

    expect(screen.getByText(/Seleccionadas: 3 \/ 3/i)).toBeInTheDocument();
    expect((screen.getByLabelText(/Prioridad Alimentos/i) as HTMLSelectElement).value).toBe('1');
    expect((screen.getByLabelText(/Prioridad Agua/i) as HTMLSelectElement).value).toBe('2');
    expect((screen.getByLabelText(/Prioridad Pañales/i) as HTMLSelectElement).value).toBe('3');

    // Cambiar prioridad de Alimentos a 3° debe intercambiar con Pañales (1°) sin borrar ninguna
    fireEvent.change(screen.getByLabelText(/Prioridad Alimentos/i), { target: { value: '3' } });
    expect(screen.getByText(/Seleccionadas: 3 \/ 3/i)).toBeInTheDocument();
    expect((screen.getByLabelText(/Prioridad Alimentos/i) as HTMLSelectElement).value).toBe('3');
    expect((screen.getByLabelText(/Prioridad Pañales/i) as HTMLSelectElement).value).toBe('1');

    // Pañales permite marcar Adulto y Niño a la vez
    fireEvent.click(screen.getByLabelText(/^Adulto$/i));
    expect((screen.getByLabelText(/^Adulto$/i) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText(/^Niño$/i) as HTMLInputElement).checked).toBe(true);

    // No se requiere cuidado no deshabilita el input numérico
    expect((screen.getByLabelText(/N° Atención de salud general/i) as HTMLInputElement).disabled).toBe(false);

    // En modo edición ofrece botón Descargar PDF
    const eventoEdicion: EventoAsistenciaSocialItem = {
      ...mockEventoAsignado,
      estado: 'EN_EVALUACION_FIBE',
      folioFibe: '01.05.000010',
    };
    render(
      <RegistrarFichaFibeModal
        isOpen={true}
        onClose={vi.fn()}
        evento={eventoEdicion}
        onRegistrada={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Descargar PDF/i }));
    await waitFor(() => {
      expect(spyPdf).toHaveBeenCalledWith(eventoEdicion.id, '01.05.000010');
    });
  });
});
