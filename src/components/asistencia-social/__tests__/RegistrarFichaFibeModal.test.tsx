import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import RegistrarFichaFibeModal from '../RegistrarFichaFibeModal';
import * as asistenciaSocialService from '@/services/asistenciaSocialService';
import type { EventoAsistenciaSocialItem } from '@/types/asistenciaSocial';

describe('RegistrarFichaFibeModal (HU-71)', () => {
  const mockEventoAsignado: EventoAsistenciaSocialItem = {
    id: '70000000-0000-4000-8000-000000000010',
    codigo: 'AS-2026-0010',
    descripcion: 'Vivienda con filtración severa en techumbre.',
    tipoAfectacion: 'DANO_ESTRUCTURAL',
    personasAfectadas: 4,
    familiasAfectadas: 1,
    direccionTexto: 'Avenida Picarte 2100',
    latitud: -39.8234,
    longitud: -73.2189,
    prioridad: 'ALTA',
    estado: 'ASIGNADO',
    contactoNombre: 'María González',
    contactoTelefono: '+56912345678',
    contactoRut: null,
    delegacionId: null,
    delegacionNombre: 'Delegación Municipal Sur',
    incidenteId: null,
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

  it('precarga integrantes y mapea daño preliminar GRAVE_INHABITABLE a MAYOR_NO_HABITABLE al guardar Ficha FIBE', async () => {
    const actualizado: EventoAsistenciaSocialItem = {
      ...mockEventoAsignado,
      estado: 'EN_EVALUACION_FIBE',
      folioFibe: 'FIBE-2026-0001',
      nivelDanoVivienda: 'DESTRUCCION_TOTAL',
      observacionesFibe: 'Familia derivada a evaluación habitacional DGRD.',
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

    const inputFolio = screen.getByLabelText(/Folio oficial de Ficha FIBE/i) as HTMLInputElement;
    const inputPersonas = screen.getByLabelText(/Integrantes familiares evaluados/i) as HTMLInputElement;
    const selectNivel = screen.getByLabelText(/Nivel de daño en vivienda/i) as HTMLSelectElement;
    const textareaObs = screen.getByLabelText(/Observaciones sociales de la emergencia/i) as HTMLTextAreaElement;

    expect(inputPersonas.value).toBe('4');
    expect(selectNivel.value).toBe('MAYOR_NO_HABITABLE');

    fireEvent.change(inputFolio, { target: { value: 'fibe-2026-0001' } });
    expect(inputFolio.value).toBe('FIBE-2026-0001');

    fireEvent.change(selectNivel, { target: { value: 'DESTRUCCION_TOTAL' } });
    fireEvent.change(textareaObs, {
      target: { value: 'Familia derivada a evaluación habitacional DGRD.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Guardar Ficha FIBE/i }));

    await waitFor(() => {
      expect(spyRegistrar).toHaveBeenCalledWith(
        mockEventoAsignado.id,
        {
          folioFibe: 'FIBE-2026-0001',
          personasAfectadas: 4,
          nivelDanoVivienda: 'DESTRUCCION_TOTAL',
          observacionesSociales: 'Familia derivada a evaluación habitacional DGRD.',
        },
        'asoc-1'
      );
      expect(onRegistrada).toHaveBeenCalledWith(actualizado);
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('valida folio obligatorio y formato alfanumérico sin espacios', async () => {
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
        screen.getByText(/solo puede contener letras, números y guiones/i)
      ).toBeDefined();
    });

    expect(spyRegistrar).not.toHaveBeenCalled();
  });

  it('muestra error junto al campo folioFibe cuando la API retorna 409 Conflict por folio duplicado', async () => {
    vi.spyOn(asistenciaSocialService, 'registrarFichaFibe').mockRejectedValueOnce(
      new asistenciaSocialService.AsistenciaSocialServiceError(
        'El folio FIBE-2026-0001 ya está registrado en otro expediente activo.',
        {
          statusCode: 409,
          fieldErrors: {
            folioFibe: 'El folio FIBE-2026-0001 ya está registrado en otro expediente activo.',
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

    const inputFolio = screen.getByLabelText(/Folio oficial de Ficha FIBE/i);
    fireEvent.change(inputFolio, { target: { value: 'FIBE-2026-0001' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Ficha FIBE/i }));

    await waitFor(() => {
      const alertas = screen.getAllByText(
        /El folio FIBE-2026-0001 ya está registrado en otro expediente activo\./i
      );
      expect(alertas.length).toBeGreaterThanOrEqual(1);
      expect(inputFolio.getAttribute('aria-invalid')).toBe('true');
    });
  });

  it('soporta modo edición en EN_EVALUACION_FIBE y permite limpiar observaciones a null', async () => {
    const eventoEnEvaluacion: EventoAsistenciaSocialItem = {
      ...mockEventoAsignado,
      estado: 'EN_EVALUACION_FIBE',
      folioFibe: 'FIBE-2026-0010',
      personasAfectadas: 6,
      nivelDanoVivienda: 'MODERADO',
      observacionesFibe: 'Observación previa en terreno.',
    };

    const spyRegistrar = vi
      .spyOn(asistenciaSocialService, 'registrarFichaFibe')
      .mockResolvedValueOnce({
        ...eventoEnEvaluacion,
        observacionesFibe: null,
      });

    const onRegistrada = vi.fn();

    render(
      <RegistrarFichaFibeModal
        isOpen={true}
        onClose={vi.fn()}
        evento={eventoEnEvaluacion}
        usuarioId="asoc-1"
        onRegistrada={onRegistrada}
      />
    );

    expect(screen.getByText(/Editar Ficha FIBE — AS-2026-0010/i)).toBeDefined();

    const textareaObs = screen.getByLabelText(/Observaciones sociales de la emergencia/i) as HTMLTextAreaElement;
    expect(textareaObs.value).toBe('Observación previa en terreno.');

    fireEvent.change(textareaObs, { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: /Actualizar Ficha FIBE/i }));

    await waitFor(() => {
      expect(spyRegistrar).toHaveBeenCalledWith(
        eventoEnEvaluacion.id,
        {
          folioFibe: 'FIBE-2026-0010',
          personasAfectadas: 6,
          nivelDanoVivienda: 'MODERADO',
          observacionesSociales: null,
        },
        'asoc-1'
      );
      expect(onRegistrada).toHaveBeenCalled();
    });
  });

  it('limpia errores inline de todos los campos al modificar cada input tras un error 400', async () => {
    vi.spyOn(asistenciaSocialService, 'registrarFichaFibe').mockRejectedValueOnce(
      new asistenciaSocialService.AsistenciaSocialServiceError(
        'Error de validación en los datos de la Ficha FIBE.',
        {
          statusCode: 400,
          fieldErrors: {
            personasAfectadas: 'Cantidad inválida desde backend.',
            nivelDanoVivienda: 'Nivel inválido desde backend.',
            observacionesSociales: 'Observación inválida desde backend.',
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

    fireEvent.change(screen.getByLabelText(/Folio oficial de Ficha FIBE/i), {
      target: { value: 'FIBE-2026-0020' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Ficha FIBE/i }));

    await waitFor(() => {
      expect(screen.getByText('Cantidad inválida desde backend.')).toBeDefined();
      expect(screen.getByText('Nivel inválido desde backend.')).toBeDefined();
      expect(screen.getByText('Observación inválida desde backend.')).toBeDefined();
    });

    fireEvent.change(screen.getByLabelText(/Integrantes familiares evaluados/i), {
      target: { value: '5' },
    });
    expect(screen.queryByText('Cantidad inválida desde backend.')).toBeNull();

    fireEvent.change(screen.getByLabelText(/Nivel de daño en vivienda/i), {
      target: { value: 'LEVE' },
    });
    expect(screen.queryByText('Nivel inválido desde backend.')).toBeNull();

    fireEvent.change(screen.getByLabelText(/Observaciones sociales de la emergencia/i), {
      target: { value: 'Nueva observación' },
    });
    expect(screen.queryByText('Observación inválida desde backend.')).toBeNull();
  });

  it('inicializa personasAfectadas en vacío cuando es 0 y valida rango 1..5000 y folio con al menos un alfanumérico (BUG-H71-WEB-07)', async () => {
    const eventoSinPersonas: EventoAsistenciaSocialItem = {
      ...mockEventoAsignado,
      personasAfectadas: 0,
    };

    const spyRegistrar = vi
      .spyOn(asistenciaSocialService, 'registrarFichaFibe')
      .mockResolvedValueOnce({
        ...eventoSinPersonas,
        estado: 'EN_EVALUACION_FIBE',
        folioFibe: 'FIBE-2026-0099',
      });

    render(
      <RegistrarFichaFibeModal
        isOpen={true}
        onClose={vi.fn()}
        evento={eventoSinPersonas}
        onRegistrada={vi.fn()}
      />
    );

    const inputFolio = screen.getByLabelText(/Folio oficial de Ficha FIBE/i) as HTMLInputElement;
    const inputPersonas = screen.getByLabelText(/Integrantes familiares evaluados/i) as HTMLInputElement;
    expect(inputPersonas.value).toBe('');

    // Solo guiones debe ser rechazado
    fireEvent.change(inputFolio, { target: { value: '---' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Ficha FIBE/i }));
    await waitFor(() => {
      expect(screen.getByText(/al menos un carácter alfanumérico/i)).toBeDefined();
    });

    // Folio válido, pero personasAfectadas = 0 debe ser rechazado
    fireEvent.change(inputFolio, { target: { value: 'FIBE-2026-0099' } });
    fireEvent.change(inputPersonas, { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Ficha FIBE/i }));
    await waitFor(() => {
      expect(screen.getByText(/debe ser al menos 1/i)).toBeDefined();
    });

    // personasAfectadas = 5001 debe ser rechazado
    fireEvent.change(inputPersonas, { target: { value: '5001' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Ficha FIBE/i }));
    await waitFor(() => {
      expect(screen.getByText(/no puede superar 5000/i)).toBeDefined();
    });

    expect(spyRegistrar).not.toHaveBeenCalled();

    // Al dejar personasAfectadas vacío, se omite y guarda correctamente
    fireEvent.change(inputPersonas, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Ficha FIBE/i }));
    await waitFor(() => {
      expect(spyRegistrar).toHaveBeenCalledWith(
        eventoSinPersonas.id,
        {
          folioFibe: 'FIBE-2026-0099',
          personasAfectadas: undefined,
          nivelDanoVivienda: 'MAYOR_NO_HABITABLE',
          observacionesSociales: null,
        },
        undefined
      );
    });
  });

  it('muestra de inmediato los selectores de sexo al cambiar Integrantes familiares evaluados y los envía al guardar', async () => {
    const eventoSinIntegrantes: EventoAsistenciaSocialItem = {
      ...mockEventoAsignado,
      personasAfectadas: 0,
      detallesEvaluacion: undefined,
    };
    const spyRegistrar = vi
      .spyOn(asistenciaSocialService, 'registrarFichaFibe')
      .mockResolvedValueOnce(eventoSinIntegrantes);

    render(
      <RegistrarFichaFibeModal
        isOpen={true}
        onClose={vi.fn()}
        evento={eventoSinIntegrantes}
        onRegistrada={vi.fn()}
      />
    );

    const inputFolio = screen.getByLabelText(/Folio oficial de Ficha FIBE/i);
    const inputPersonas = screen.getByLabelText(/Integrantes familiares evaluados/i);

    fireEvent.change(inputFolio, { target: { value: 'FIBE-2026-0123' } });
    fireEvent.change(inputPersonas, { target: { value: '2' } });

    const sexo1 = screen.getByLabelText(/Sexo integrante FIBE #1/i) as HTMLSelectElement;
    const sexo2 = screen.getByLabelText(/Sexo integrante FIBE #2/i) as HTMLSelectElement;
    expect(sexo1).toBeInTheDocument();
    expect(sexo2).toBeInTheDocument();

    fireEvent.change(sexo2, { target: { value: 'M' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Ficha FIBE/i }));

    await waitFor(() => {
      expect(spyRegistrar).toHaveBeenCalledWith(
        eventoSinIntegrantes.id,
        expect.objectContaining({
          folioFibe: 'FIBE-2026-0123',
          personasAfectadas: 2,
          integrantes: expect.arrayContaining([
            expect.objectContaining({ sexo: 'H', edad: 30 }),
            expect.objectContaining({ sexo: 'M', edad: 30 }),
          ]),
        }),
        undefined
      );
    });
  });

  it('edita expedientes multifamiliares sin aplanar hogares y envía familias[] (BUG-H46-WEB-07)', async () => {
    const eventoMultifamilia: EventoAsistenciaSocialItem = {
      ...mockEventoAsignado,
      personasAfectadas: 4,
      detallesEvaluacion: {
        familias: [
          {
            id: 'fam-1',
            referencia: 'Hogar Norte',
            nucleoFamiliarTotal: 2,
            integrantes: [
              { id: 'i1', sexo: 'H', edad: 40 },
              { id: 'i2', sexo: 'M', edad: 38 },
            ],
          },
          {
            id: 'fam-2',
            referencia: 'Hogar Sur',
            nucleoFamiliarTotal: 2,
            integrantes: [
              { id: 'i3', sexo: 'H', edad: 12 },
              { id: 'i4', sexo: 'M', edad: 10 },
            ],
          },
        ],
      },
    };
    const spyRegistrar = vi
      .spyOn(asistenciaSocialService, 'registrarFichaFibe')
      .mockResolvedValueOnce(eventoMultifamilia);

    render(
      <RegistrarFichaFibeModal
        isOpen={true}
        onClose={vi.fn()}
        evento={eventoMultifamilia}
        onRegistrada={vi.fn()}
      />
    );

    expect(screen.getByText(/Hogar Norte \(2 pers\.\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Hogar Sur \(2 pers\.\)/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Folio oficial de Ficha FIBE/i), {
      target: { value: 'FIBE-2026-0777' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Agregar a Hogar Sur/i }));
    fireEvent.click(screen.getByRole('button', { name: /Guardar Ficha FIBE/i }));

    await waitFor(() => {
      expect(spyRegistrar).toHaveBeenCalledWith(
        eventoMultifamilia.id,
        expect.objectContaining({
          folioFibe: 'FIBE-2026-0777',
          personasAfectadas: 5,
          familias: [
            expect.objectContaining({ id: 'fam-1', integrantes: expect.any(Array) }),
            expect.objectContaining({ id: 'fam-2', integrantes: expect.any(Array) }),
          ],
        }),
        undefined
      );
      const payloadEnviado = spyRegistrar.mock.calls[0]?.[1];
      expect(payloadEnviado?.integrantes).toBeUndefined();
      expect(payloadEnviado?.familias?.[0]?.integrantes).toHaveLength(2);
      expect(payloadEnviado?.familias?.[1]?.integrantes).toHaveLength(3);
    });
  });

  it('al pulsar Agregar integrante con personasAfectadas=4 sin integrantes previos no sobrescribe 4->1 (BUG-H46-WEB-07)', () => {
    const eventoSinDesglose: EventoAsistenciaSocialItem = {
      ...mockEventoAsignado,
      personasAfectadas: 4,
      detallesEvaluacion: undefined,
    };

    render(
      <RegistrarFichaFibeModal
        isOpen={true}
        onClose={vi.fn()}
        evento={eventoSinDesglose}
        onRegistrada={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Agregar integrante/i }));

    const inputPersonas = screen.getByLabelText(/Integrantes familiares evaluados/i) as HTMLInputElement;
    expect(inputPersonas.value).toBe('5');
    expect(screen.getByLabelText(/Sexo integrante FIBE #5/i)).toBeInTheDocument();
  });
});
