import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import EventoAsistenciaSocialDetalleModal from '../EventoAsistenciaSocialDetalleModal';
import type { DatosFichaAsistenciaSocial } from '../EventoAsistenciaSocialDetalleModal';
import * as eventosAtpService from '@/services/eventosAtpService';
import * as permisoHook from '@/hooks/usePuedeVincularEventoAtp';
import type { ResultadoVinculacion } from '@/types/eventoAtp';

vi.mock('@/components/maps/PointPreviewMap', () => ({
  default: (props: { testId?: string; titulo?: string }) => (
    <div data-testid={props.testId || 'mock-mini-mapa'}>{props.titulo}</div>
  ),
}));

describe('EventoAsistenciaSocialDetalleModal', () => {
  const datosMock: DatosFichaAsistenciaSocial = {
    codigo: 'AS-2026-0001',
    descripcion: 'Anegamiento severo de vivienda en sector Isla Teja',
    tipoAfectacion: 'VIVIENDA_ANEGADA',
    prioridad: 'ALTA',
    personasAfectadas: 4,
    familiasAfectadas: 1,
    direccionTexto: 'Los Robles 1025, Isla Teja',
    latitud: -39.8142,
    longitud: -73.2459,
    cuadranteNombre: 'Cuadrante Costa / Niebla',
    incidenteCodigo: 'INC-2026-0088',
    contactoNombre: 'Juan Valenzuela',
    contactoTelefono: '+56987654321',
    contactoRut: '12.345.678-5',
    creadoPorNombre: 'Encargado de Operaciones',
    creadoEn: '2026-10-05T14:00:00.000Z',
    estado: 'PENDIENTE',
  };

  it('no debe renderizar nada si isOpen es false', () => {
    const { container } = render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={false}
        onClose={vi.fn()}
        datos={datosMock}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('debe renderizar todos los datos de la ficha cuando está abierto', () => {
    render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={datosMock}
      />
    );

    expect(screen.getByText(/Detalle de Evento de Asistencia Social/i)).toBeDefined();
    expect(screen.getByText('AS-2026-0001')).toBeDefined();
    expect(screen.getByText(/Anegamiento severo de vivienda en sector Isla Teja/i)).toBeDefined();
    expect(screen.getByText('Los Robles 1025, Isla Teja')).toBeDefined();
    expect(screen.getByText(/-39\.8142, -73\.2459/i)).toBeDefined();
    expect(screen.getByText(/Cuadrante Costa \/ Niebla/i)).toBeDefined();
    expect(screen.getByText('INC-2026-0088')).toBeDefined();
    expect(screen.getByText('Juan Valenzuela')).toBeDefined();
    expect(screen.getByText('+56 9 8765 4321')).toBeDefined();
    expect(screen.getByText('12.345.678-5')).toBeDefined();
    expect(screen.getByText(/Encargado de Operaciones/i)).toBeDefined();
  });

  it('debe mostrar título de vista previa y botón de confirmar cuando esVistaPrevia es true', () => {
    const handleConfirmar = vi.fn();
    render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={datosMock}
        esVistaPrevia={true}
        onConfirmarGuardado={handleConfirmar}
      />
    );

    expect(screen.getByText(/Detalle de Evento de Asistencia Social \(Vista Previa\)/i)).toBeDefined();
    expect(screen.getByText(/Borrador en Pantalla/i)).toBeDefined();

    const confirmarBtn = screen.getByRole('button', { name: /Confirmar y Guardar Evento/i });
    expect(confirmarBtn).toBeDefined();

    fireEvent.click(confirmarBtn);
    expect(handleConfirmar).toHaveBeenCalledTimes(1);
  });

  it('debe invocar onClose al hacer clic en el botón de cerrar del header', () => {
    const handleClose = vi.fn();
    render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={handleClose}
        datos={datosMock}
      />
    );

    const cerrarBtn = screen.getByRole('button', { name: /Cerrar ventana modal/i });
    fireEvent.click(cerrarBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('muestra indicador de Estimación Aproximada cuando no existen familias desglosadas', () => {
    render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={{ ...datosMock, detallesEvaluacion: null }}
      />
    );

    expect(screen.getByTestId('ficha-desglose-demografico')).toBeDefined();
    expect(screen.getByText(/Estimación Aproximada \(Sin desglose por familia\)/i)).toBeDefined();
    expect(screen.getByText('No especificados')).toBeDefined();
  });

  it('muestra el desglose completo por familias, grupos vulnerables, compromiso habitacional y trazabilidad descartando aproximación previa', () => {
    render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={{
          ...datosMock,
          estado: 'ASIGNADO',
          asistenteSocialNombre: 'Camila Valenzuela Castro',
          actualizadoEn: '2026-10-05T16:30:00.000Z',
          personasAfectadas: 99,
          familiasAfectadas: 99,
          detallesEvaluacion: {
            nivelCompromisoVivienda: 'GRAVE_INHABITABLE',
            danosEstimados: 'Pérdida total de enseres en dormitorio principal',
            familias: [
              {
                referencia: 'Familia Soto',
                nucleoFamiliarTotal: 4,
                cantidadNinos: 2,
                cantidadAdultosMayores: 1,
                personasDiscapacitadas: 1,
                personasElectrodependientes: 0,
                mascotasAfectadas: 1,
                nivelCompromisoVivienda: 'GRAVE_INHABITABLE',
                contactoNombre: 'Ana Soto',
                contactoTelefono: '+56911111111',
              },
              {
                referencia: 'Familia Ríos',
                nucleoFamiliarTotal: 2,
                cantidadNinos: 0,
                cantidadAdultosMayores: 1,
                personasDiscapacitadas: 0,
                personasElectrodependientes: 1,
                mascotasAfectadas: 0,
                nivelCompromisoVivienda: 'MODERADO',
                contactoNombre: 'Pedro Ríos',
                contactoTelefono: '+56922222222',
              },
            ],
          },
        }}
      />
    );

    expect(screen.getByText('Asignado')).toBeDefined();
    expect(screen.getByText('Camila Valenzuela Castro')).toBeDefined();
    expect(screen.getByText(/Desglose por Familia \(2 hogares\)/i)).toBeDefined();
    expect(screen.getByText(/aproximación descartada/i)).toBeDefined();
    expect(screen.getByText('Pérdida total de enseres en dormitorio principal')).toBeDefined();
    expect(screen.getAllByText('Daño grave / Inhabitable').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByTestId('ficha-resumen-grupos-vulnerables')).toBeDefined();
    expect(screen.getByTestId('ficha-familia-item-0').textContent).toContain('Familia #1 — Familia Soto');
    expect(screen.getByTestId('ficha-familia-item-1').textContent).toContain('Familia #2 — Familia Ríos');
    expect(screen.getByTestId('detalle-contacto-familia-0').textContent).toContain('Ana Soto');
    expect(screen.getByTestId('detalle-contacto-familia-1').textContent).toContain('Pedro Ríos');
    expect(screen.queryByText('99')).toBeNull();
    expect(screen.getByText(/Última actualización/i)).toBeDefined();
  });

  it('muestra personasAfectadas oficial de la Ficha FIBE en el indicador superior y en la sección FIBE aunque exista desglose familiar preliminar (BUG-H71-WEB-03)', () => {
    render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={{
          ...datosMock,
          estado: 'EN_EVALUACION_FIBE',
          folioFibe: 'FIBE-2026-0001',
          nivelDanoVivienda: 'MAYOR_NO_HABITABLE',
          observacionesFibe: 'Se verifican 6 integrantes en terreno.',
          fibeRegistradaEn: '2026-10-05T18:00:00.000Z',
          personasAfectadas: 6,
          detallesEvaluacion: {
            nucleoFamiliarTotal: 4,
            familias: [
              {
                referencia: 'Familia Preliminar',
                nucleoFamiliarTotal: 4,
                nivelCompromisoVivienda: 'GRAVE_INHABITABLE',
              },
            ],
          },
        }}
      />
    );

    const seccionFibe = screen.getByTestId('ficha-fibe-oficial-detalle');
    expect(seccionFibe.textContent).toContain('FIBE-2026-0001');
    expect(seccionFibe.textContent).toContain('Mayor no habitable');
    expect(seccionFibe.textContent).toContain('Integrantes Evaluados (FIBE)');
    expect(seccionFibe.textContent).toContain('6');
    expect(screen.getAllByText('6').length).toBeGreaterThanOrEqual(2);
  });

  it('H60: integra VinculoEventoAtpPanel solo en fichas persistidas y propaga onEventoAtpCambiado', async () => {
    const eventoAtpId = '50000000-0000-4000-8000-000000000001';
    vi.spyOn(permisoHook, 'usePuedeVincularEventoAtp').mockReturnValue(true);
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValue({
      exito: true,
      eventos: [
        {
          id: eventoAtpId,
          codigo: 'ATP-2026-0001',
          nombre: 'Sistema Frontal Mayo 2026',
          descripcion: 'Sistema frontal con precipitaciones intensas.',
          tipoAmenaza: 'METEOROLOGICA',
          nivelAlerta: 'AMARILLA',
          fechaInicio: '2026-05-01T10:00:00.000Z',
          fechaTermino: '2026-05-03T18:00:00.000Z',
          estado: 'ACTIVO',
          cuadrantes: [],
          creadoPorId: '00000000-0000-4000-8000-000000000003',
          creadoEn: '2026-05-01T09:55:00.000Z',
          actualizadoEn: '2026-05-01T09:55:00.000Z',
          totalVinculados: 0,
        },
      ],
      mensaje: 'ok',
    });
    const vincularSpy = vi
      .spyOn(eventosAtpService, 'vincularEntidadesEventoAtp')
      .mockResolvedValue({
        eventoAtpId,
        accion: 'VINCULADO',
        entidades: {
          incidentes: [],
          eventosPrevencion: [],
          recuperaciones: [],
          eventosAsistenciaSocial: [],
        },
        reasignadas: [],
        noEncontradas: [],
        noDesvinculadas: [],
        vinculadoPorId: '00000000-0000-4000-8000-000000000003',
        ocurridoEn: '2026-05-01T10:00:00.000Z',
      } as ResultadoVinculacion);
    const onEventoAtpCambiado = vi.fn();

    const { rerender } = render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={{ ...datosMock, id: 'as-1', eventoAtpId: null }}
        esVistaPrevia={true}
      />
    );

    expect(
      screen.queryByLabelText(/Vincular a Evento ATP activo/i)
    ).toBeNull();

    rerender(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={{ ...datosMock, id: 'as-1', eventoAtpId: null }}
        esVistaPrevia={false}
        onEventoAtpCambiado={onEventoAtpCambiado}
      />
    );

    const select = await screen.findByLabelText(/Vincular a Evento ATP activo/i);
    await waitFor(() =>
      expect(screen.getByText(/ATP-2026-0001 · Sistema Frontal/)).toBeDefined()
    );

    fireEvent.change(select, { target: { value: eventoAtpId } });
    fireEvent.click(screen.getByRole('button', { name: /Vincular Evento ATP/i }));

    await waitFor(() => {
      expect(vincularSpy).toHaveBeenCalledWith(eventoAtpId, {
        eventoAsistenciaSocialIds: ['as-1'],
      });
    });
    expect(onEventoAtpCambiado).toHaveBeenCalledWith(eventoAtpId);
  });

  it('HU-72 debe mostrar el botón Finalizar Caso Social solo cuando puedeFinalizar es true', () => {
    const onSolicitarFinalizar = vi.fn();
    const { rerender } = render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={datosMock}
        puedeFinalizar={false}
        onSolicitarFinalizar={onSolicitarFinalizar}
      />
    );

    expect(
      screen.queryByRole('button', { name: /Finalizar Caso Social/i })
    ).toBeNull();

    rerender(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={{ ...datosMock, estado: 'EN_EVALUACION_FIBE' }}
        puedeFinalizar={true}
        onSolicitarFinalizar={onSolicitarFinalizar}
      />
    );

    const boton = screen.getByRole('button', { name: /Finalizar Caso Social/i });
    fireEvent.click(boton);

    expect(onSolicitarFinalizar).toHaveBeenCalled();
  });

  it('HU-72 debe mostrar fecha y dictamen de cierre en casos FINALIZADOS', () => {
    render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={{
          ...datosMock,
          estado: 'FINALIZADO',
          fechaCierre: '2026-11-20T15:30:00.000Z',
          observacionesCierre:
            'Se completa la evaluación FIBE en terreno y se consolida el expediente en el archivo DGRD.',
        }}
      />
    );

    expect(screen.getByText(/Cierre del Caso Social/i)).toBeDefined();
    expect(
      screen.getByText(/Se completa la evaluación FIBE en terreno/i)
    ).toBeDefined();
  });

  it('HU-72 bloquea la vinculación ATP en expedientes FINALIZADO y DESCARTADO (CA-4)', async () => {
    vi.spyOn(permisoHook, 'usePuedeVincularEventoAtp').mockReturnValue(true);
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValue({
      exito: true,
      eventos: [],
      mensaje: 'ok',
    });

    for (const estado of ['FINALIZADO', 'DESCARTADO']) {
      const { unmount } = render(
        <EventoAsistenciaSocialDetalleModal
          isOpen={true}
          onClose={vi.fn()}
          datos={{ ...datosMock, id: 'as-archivado', estado, eventoAtpId: null }}
        />
      );

      await waitFor(() =>
        expect(screen.getByText(/Expediente archivado en modo solo lectura/i)).toBeDefined()
      );
      expect(
        screen.queryByLabelText(/Vincular a Evento ATP activo/i)
      ).toBeNull();
      expect(
        screen.queryByRole('button', { name: /Vincular Evento ATP/i })
      ).toBeNull();
      expect(
        screen.queryByRole('button', { name: /Desvincular/i })
      ).toBeNull();
      unmount();
    }
  });

  it('muestra las 6 secciones de datosFibe cuando el expediente posee ficha FIBE completa', () => {
    render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={{
          ...datosMock,
          id: '70000000-0000-4000-8000-000000000001',
          estado: 'EN_EVALUACION_FIBE',
          folioFibe: '01.05.000001',
          nivelDanoVivienda: 'MODERADO',
          datosFibe: {
            encabezado: {
              nombreEmergencia: 'Sistema Frontal 2026',
              fechaEvento: '2026-10-05',
              fechaEncuestaje: '2026-10-06',
              fechaDigitacion: '2026-10-06',
            },
            direccionHogar: {
              region: 'Región de Los Ríos',
              comuna: 'Valdivia',
              ciudadLocalidad: 'Valdivia',
              calle: 'Calle Los Alerces',
              numero: '1420',
              utmHuso: '18G',
              utmEste: '652100',
              utmNorte: '5590200',
              zona: 'URBANA',
            },
            composicionHogar: {
              integrantes: [
                {
                  numero: 1,
                  documentoIdentidad: '12345678-5',
                  nombres: 'María',
                  primerApellido: 'González',
                  segundoApellido: 'Pérez',
                  nacionalidad: 'CH',
                  genero: 'F',
                  edad: 35,
                  estudia: false,
                  trabaja: true,
                  perdidaTrabajo: false,
                  rubro: '7',
                  discapacidad: false,
                  dependencia: false,
                  parentesco: 'Jefatura hogar',
                },
              ],
              numeroEmbarazadas: 0,
              numeroEnfermosCronicos: 1,
              observaciones: 'Observación FIBE.',
            },
            necesidadesEspeciales: {
              cuidadoEspecial: {
                noSeRequiere: true,
                atencionSaludGeneral: 0,
                apoyoSaludMental: 0,
                ayudaTecnicaDiscapacidad: 0,
                otroCantidad: 0,
              },
              dependencias: {
                noPresenta: true,
                electroDependencia: 0,
                oxigenoDependencia: 0,
                insulinaDependencia: 0,
                otroCantidad: 0,
              },
              necesidadesBasicasPrioritarias: [
                { prioridad: 1, categoria: 'ALIMENTOS' },
                { prioridad: 2, categoria: 'PANALES', tipoPanales: 'NINO' },
              ],
            },
            informacionVivienda: {
              tipoVivienda: 'CASA',
              tieneSeguroHogar: false,
              masDeUnaViviendaEnSitio: false,
              ocupacionSitio: 'PROPIO',
              perdidaServicios: {
                aguaPotable: false,
                electricidad: true,
                alcantarillado: false,
                gas: false,
              },
              dondeDuermeActualmente: 'DOMICILIO',
            },
            apreciacionDano: {
              afectacionEnseres: 'MEDIANAMENTE_AFECTADOS',
              afectacionVivienda: 'MEDIANAMENTE_AFECTADA',
              danoSignificativoVivienda: true,
              viviendaPuedeSerHabitada: true,
            },
            redesParticipacion: {
              puedeRecibirAyudaCortoPlazo: true,
              tiposAyuda: ['RECUPERACION_ENSERES'],
              participacionOrganizaciones: {
                noHaParticipado: false,
                juntaVecinosOTerritorial: true,
                clubDeportivoORecreativo: false,
                organizacionReligiosaOIglesia: false,
                agrupacionJuvenilAdultoMayorOMujeres: false,
                otro: false,
              },
            },
            firmas: {
              encuestadoRut: '12345678-5',
              encuestadoNombreCompleto: 'María González Pérez',
              encuestadoDeclaraJuramento: true,
              encuestadorRut: '11111111-1',
              encuestadorNombreCompleto: 'Claudia Rojas',
              encuestadorFirmaConfirmada: true,
            },
          },
        }}
      />
    );

    const detalleFibe = screen.getByTestId('ficha-fibe-completa-detalle');
    expect(detalleFibe.textContent).toContain('Calle Los Alerces 1420');
    expect(detalleFibe.textContent).toContain('1° Alimentos');
    expect(detalleFibe.textContent).toContain('2° Pañales (Niño)');
    expect(detalleFibe.textContent).toContain('Claudia Rojas');
    expect(
      screen.getByRole('button', { name: /Descargar Ficha FIBE \(PDF\)/i })
    ).toBeInTheDocument();
  });

  it('enlaza al Mapa Operativo o Integral según permisos y despliega mini-mapa local si no tiene permisos de mapa', () => {
    const crearAuth = (permisos: string[], rolCodigo: string): AuthContextValue => ({
      usuario: {
        id: 'u-test',
        rut: '12.345.678-5',
        nombre: 'Usuario Test',
        email: 'test@valdivia.cl',
        rolId: 'rol-test',
        rolNombre: rolCodigo,
        rolCodigo,
        cuadranteId: null,
        permisos,
      },
      token: 'jwt-test',
      estaAutenticado: true,
      cargando: false,
      login: vi.fn(),
      logout: vi.fn(),
      tienePermiso: (p) => permisos.includes(p),
      tieneAlgunPermiso: (ps) => ps.some((p) => permisos.includes(p)),
      refrescarPerfil: vi.fn(),
    });

    const { rerender } = render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={datosMock}
      />
    );

    expect(screen.queryByText(/Ver mapa OSM/i)).not.toBeInTheDocument();
    const linkOperativo = screen.getByRole('link', { name: /Ver en Mapa Operativo/i });
    expect(linkOperativo).toHaveAttribute(
      'href',
      expect.stringContaining('/gestion/centro-incidentes?vista=mapa&lat=-39.8142&lng=-73.2459')
    );

    rerender(
      <AuthContext.Provider value={crearAuth(['geolocalizacion:mapa:leer'], 'SUPERVISOR')}>
        <EventoAsistenciaSocialDetalleModal
          isOpen={true}
          onClose={vi.fn()}
          datos={datosMock}
        />
      </AuthContext.Provider>
    );
    const linkIntegral = screen.getByRole('link', { name: /Ver en Mapa Integral/i });
    expect(linkIntegral).toHaveAttribute(
      'href',
      expect.stringContaining('/gestion/supervisor/mapa?lat=-39.8142&lng=-73.2459')
    );

    rerender(
      <AuthContext.Provider value={crearAuth(['asistencia_social:leer'], 'ASISTENTE_SOCIAL')}>
        <EventoAsistenciaSocialDetalleModal
          isOpen={true}
          onClose={vi.fn()}
          datos={datosMock}
        />
      </AuthContext.Provider>
    );
    expect(screen.queryByRole('link', { name: /Ver en Mapa/i })).not.toBeInTheDocument();
    expect(screen.queryByTestId('contenedor-mini-mapa-asistencia-social')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('btn-toggle-mini-mapa-asistencia-social'));
    expect(screen.getByTestId('contenedor-mini-mapa-asistencia-social')).toBeInTheDocument();
    expect(screen.getByTestId('asistencia-social-mini-mapa')).toBeInTheDocument();
    expect(screen.getByTestId('btn-toggle-mini-mapa-asistencia-social')).toHaveTextContent('Ocultar mapa');
  });
});
