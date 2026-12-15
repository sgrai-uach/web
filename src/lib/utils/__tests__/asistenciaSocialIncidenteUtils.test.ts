import { describe, it, expect } from 'vitest';
import {
  mapearTipoAfectacionIncidenteASocial,
  resolverDelegacionDesdeIncidente,
  clasificarYOrdenarIncidentesParaVinculacion,
  extraerContextoSocialDesdeIncidente,
  construirDetallesEvaluacionSocial,
  normalizarDetallesEvaluacionSocial,
  validarCoherenciaFamiliaSocial,
  extraerContactoPrincipalDesdeFamilias,
  evaluarElegibilidadDerivacionSocial,
} from '../asistenciaSocialIncidenteUtils';
import { DELEGACIONES_MUNICIPALES } from '@/hooks/usePuntosCriticos';

describe('asistenciaSocialIncidenteUtils', () => {
  it('mapea las tipologías de incidentes H37/H39 al enum de afectación social', () => {
    expect(mapearTipoAfectacionIncidenteASocial('Inundación Mayor')).toBe('VIVIENDA_ANEGADA');
    expect(mapearTipoAfectacionIncidenteASocial('Anegamiento')).toBe('VIVIENDA_ANEGADA');
    expect(mapearTipoAfectacionIncidenteASocial('Daño estructural')).toBe('DANO_ESTRUCTURAL');
    expect(mapearTipoAfectacionIncidenteASocial('Incendio estructural / forestal')).toBe(
      'INCENDIO_HABITACIONAL'
    );
    expect(mapearTipoAfectacionIncidenteASocial('Deslizamiento de tierra')).toBe('REMOCION_MASA');
    expect(mapearTipoAfectacionIncidenteASocial('Aislamiento rural')).toBe('AISLAMIENTO_HOGAR');
    expect(mapearTipoAfectacionIncidenteASocial('Caída de árbol')).toBe('OTRO_EXCEPCIONAL');
  });

  it('resuelve la delegación por UUID exacto o por nombre normalizado', () => {
    expect(
      resolverDelegacionDesdeIncidente(
        { id: '30000000-0000-4000-8000-000000000002', nombre: 'Cualquier' },
        DELEGACIONES_MUNICIPALES
      )
    ).toBe('30000000-0000-4000-8000-000000000002');

    expect(
      resolverDelegacionDesdeIncidente(
        { id: 'uuid-no-catalogo', nombre: 'Delegacion Municipal Costa' },
        DELEGACIONES_MUNICIPALES
      )
    ).toBe('30000000-0000-4000-8000-000000000003');
  });

  it('excluye incidentes NO_ABORDABLE sin FIBE y prioriza los casos con FIBE requerida y verificados', () => {
    const lista = [
      { id: '1', estado: 'REPORTADO', requiereAsistenciaSocial: false, verificado: false },
      { id: '2', estado: 'NO_ABORDABLE', requiereAsistenciaSocial: false, verificado: true },
      { id: '3', estado: 'VERIFICANDO', requiereAsistenciaSocial: true, verificado: false },
      { id: '4', estado: 'VERIFICANDO', requiereAsistenciaSocial: true, verificado: true },
      { id: '5', estado: 'NO_ABORDABLE', requiereAsistenciaSocial: true, verificado: true },
    ];

    const ordenada = clasificarYOrdenarIncidentesParaVinculacion(lista);
    expect(ordenada.map((i) => i.id)).toEqual(['4', '5', '3', '1']);
  });

  it('consolida personas modificadas en VERIFICACION_CIERRE (H39) con familias rescatadas de EVALUACION_PRIORIDAD (H38)', () => {
    const contexto = extraerContextoSocialDesdeIncidente(
      {
        id: 'inc-1',
        codigo: 'INC-2026-0042',
        tipoAfectacion: 'Inundación',
        descripcion: 'Relato inicial ciudadano',
        direccion: 'Calle Los Alerces 1420',
        latitud: -39.8234,
        longitud: -73.2189,
        estado: 'VERIFICANDO',
        prioridad: 'ALTA',
        requiereAsistenciaSocial: true,
        verificado: true,
        informante: {
          nombre: 'María González',
          telefono: '+56912345678',
          rut: '12.345.678-9',
        },
        delegacion: {
          id: 'deleg-desconocida',
          nombre: 'Delegación Municipal Sur',
        },
        reportesEvaluacionTerreno: [
          {
            id: 'rep-h38',
            tipoReporte: 'EVALUACION_PRIORIDAD',
            versionReporte: 1,
            creadoEn: '2026-11-21T10:00:00.000Z',
            personasAfectadas: 4,
            evaluacion: {
              nucleoFamiliarTotal: 4,
              familias: [{ referencia: 'Familia A' }, { referencia: 'Familia B' }],
            },
          },
          {
            id: 'rep-h39',
            tipoReporte: 'VERIFICACION_CIERRE',
            dictamen: 'REQUIERE_CUADRILLA',
            versionReporte: 2,
            creadoEn: '2026-11-21T11:00:00.000Z',
            personasAfectadas: 6,
            personasAfectadasPrevias: 4,
            personasAfectadasModificadas: true,
            requiereAsistenciaSocial: true,
            resumenTecnico: 'Vivienda con anegamiento de dos hogares verificados en terreno.',
          },
        ],
      },
      DELEGACIONES_MUNICIPALES
    );

    expect(contexto.tipoAfectacion).toBe('VIVIENDA_ANEGADA');
    expect(contexto.prioridad).toBe('ALTA');
    expect(contexto.personasAfectadas).toBe(6);
    expect(contexto.personasPrevias).toBe(4);
    expect(contexto.personasModificadasEnCierre).toBe(true);
    expect(contexto.familiasAfectadas).toBe(2);
    expect(contexto.familiasRescatadasDePrioridad).toBe(true);
    expect(contexto.descripcionSugerida).toBe(
      'Vivienda con anegamiento de dos hogares verificados en terreno.'
    );
    expect(contexto.delegacionId).toBe('30000000-0000-4000-8000-000000000002');
    expect(contexto.tieneCierrePatrulla).toBe(true);
    expect(contexto.dictamenCierre).toBe('REQUIERE_CUADRILLA');
    expect(contexto.requiereFibeVerificado).toBe(true);
  });

  it('detecta cierre NO_ABORDABLE y rechazo de FIBE en informe H39', () => {
    const contexto = extraerContextoSocialDesdeIncidente(
      {
        id: 'inc-2',
        estado: 'NO_ABORDABLE',
        prioridad: 'BAJA',
        requiereAsistenciaSocial: false,
        verificado: true,
        dictamenTerreno: 'NO_ABORDABLE',
        motivoNoAbordable: 'Falsa alarma verificada en el sector.',
        reportesEvaluacionTerreno: [
          {
            id: 'rep-cierre',
            tipoReporte: 'VERIFICACION_CIERRE',
            dictamen: 'NO_ABORDABLE',
            motivoNoAbordable: 'Falsa alarma verificada en el sector.',
            requiereAsistenciaSocial: false,
          },
        ],
      },
      DELEGACIONES_MUNICIPALES
    );

    expect(contexto.esNoAbordable).toBe(true);
    expect(contexto.motivoNoAbordable).toBe('Falsa alarma verificada en el sector.');
    expect(contexto.requiereFibeVerificado).toBe(false);
  });

  it('extrae familiasDesglosadas con grupos vulnerables, daños estimados y compromiso habitacional, y construye detallesEvaluacion', () => {
    const contexto = extraerContextoSocialDesdeIncidente(
      {
        id: 'inc-3',
        estado: 'VERIFICANDO',
        prioridad: 'ALTA',
        requiereAsistenciaSocial: true,
        verificado: true,
        reportesEvaluacionTerreno: [
          {
            id: 'rep-h38-det',
            tipoReporte: 'EVALUACION_PRIORIDAD',
            versionReporte: 1,
            evaluacion: {
              nivelCompromisoVivienda: 'MODERADO',
              danosEstimados: 'Anegamiento en primer piso y colchonetas húmedas',
              familias: [
                {
                  referencia: 'Familia Soto',
                  nucleoFamiliarTotal: 4,
                  cantidadNinos: 2,
                  cantidadAdultosMayores: 1,
                  personasDiscapacitadas: 1,
                  personasElectrodependientes: 0,
                  mascotasAfectadas: 1,
                  nivelCompromisoVivienda: 'MODERADO',
                },
              ],
            },
          },
        ],
      },
      DELEGACIONES_MUNICIPALES
    );

    expect(contexto.nivelCompromisoVivienda).toBe('MODERADO');
    expect(contexto.danosEstimados).toBe('Anegamiento en primer piso y colchonetas húmedas');
    expect(contexto.familiasDesglosadas).toHaveLength(1);
    expect(contexto.familiasDesglosadas[0]).toMatchObject({
      referencia: 'Familia Soto',
      nucleoFamiliarTotal: 4,
      cantidadNinos: 2,
      cantidadAdultosMayores: 1,
      personasDiscapacitadas: 1,
      mascotasAfectadas: 1,
      nivelCompromisoVivienda: 'MODERADO',
    });

    expect(
      construirDetallesEvaluacionSocial({
        familias: [],
        nivelCompromisoVivienda: '',
        danosEstimados: '',
      })
    ).toBeNull();

    const detalles = construirDetallesEvaluacionSocial({
      familias: contexto.familiasDesglosadas,
      nivelCompromisoVivienda: contexto.nivelCompromisoVivienda,
      danosEstimados: contexto.danosEstimados,
    });
    expect(detalles).toMatchObject({
      familiasAfectadas: 1,
      nucleoFamiliarTotal: 4,
      cantidadNinos: 2,
      cantidadAdultosMayores: 1,
      personasDiscapacitadas: 1,
      mascotasAfectadas: 1,
      nivelCompromisoVivienda: 'MODERADO',
      danosEstimados: 'Anegamiento en primer piso y colchonetas húmedas',
    });
  });

  it('normaliza detalles_evaluacion en snake_case y recalcula sumatorias desde familias[]', () => {
    const norm = normalizarDetallesEvaluacionSocial({
      nivel_compromiso_vivienda: 'GRAVE_INHABITABLE',
      danos_estimados: 'Colapso parcial de techumbre',
      familias: [
        {
          referencia: 'Familia 1',
          nucleo_familiar_total: 3,
          cantidad_ninos: 1,
          cantidad_adultos_mayores: 1,
          personas_discapacitadas: 0,
          personas_electrodependientes: 1,
          mascotas_afectadas: 2,
          nivel_compromiso_vivienda: 'GRAVE_INHABITABLE',
        },
        {
          referencia: 'Familia 2',
          nucleo_familiar_total: 2,
          cantidad_ninos: 1,
          cantidad_adultos_mayores: 0,
          personas_discapacitadas: 1,
          personas_electrodependientes: 0,
          mascotas_afectadas: 0,
          nivel_compromiso_vivienda: 'MODERADO',
        },
      ],
    });

    expect(norm).toMatchObject({
      familiasAfectadas: 2,
      nucleoFamiliarTotal: 5,
      cantidadNinos: 2,
      cantidadAdultosMayores: 1,
      personasDiscapacitadas: 1,
      personasElectrodependientes: 1,
      mascotasAfectadas: 2,
      nivelCompromisoVivienda: 'GRAVE_INHABITABLE',
      danosEstimados: 'Colapso parcial de techumbre',
    });
    expect(norm?.familias).toHaveLength(2);
    expect(normalizarDetallesEvaluacionSocial(null)).toBeNull();
  });

  it('valida coherencia demográfica estricta por familia y extrae contacto principal de la primera familia con datos', () => {
    expect(
      Object.keys(
        validarCoherenciaFamiliaSocial({
          nucleoFamiliarTotal: 5,
          cantidadNinos: 2,
          cantidadAdultosMayores: 1,
          personasDiscapacitadas: 1,
          personasElectrodependientes: 1,
          mascotasAfectadas: 8,
        })
      )
    ).toHaveLength(0);

    const errsNinos = validarCoherenciaFamiliaSocial({
      nucleoFamiliarTotal: 5,
      cantidadNinos: 6,
    });
    expect(errsNinos.cantidadNinos).toBeDefined();

    const errsDiscap = validarCoherenciaFamiliaSocial({
      nucleoFamiliarTotal: 5,
      personasDiscapacitadas: 10,
    });
    expect(errsDiscap.personasDiscapacitadas).toBeDefined();

    expect(
      extraerContactoPrincipalDesdeFamilias([
        { nucleoFamiliarTotal: 2 },
        {
          nucleoFamiliarTotal: 3,
          contactoNombre: 'Ana Veas',
          contactoTelefono: '+56912345678',
          contactoRut: '11.111.111-1',
        },
      ])
    ).toEqual({
      contactoNombre: 'Ana Veas',
      contactoTelefono: '+56912345678',
      contactoRut: '11.111.111-1',
    });
  });

  it('HU-25: evalúa elegibilidad de derivación social post-incidente RESUELTO', () => {
    const noResuelto = evaluarElegibilidadDerivacionSocial({
      id: 'inc-1',
      estado: 'EN_ATENCION',
      personasAfectadas: 4,
      requiereAsistenciaSocial: true,
    });
    expect(noResuelto.esResuelto).toBe(false);
    expect(noResuelto.elegible).toBe(false);

    const sinAfectacionNiFibe = evaluarElegibilidadDerivacionSocial({
      id: 'inc-2',
      estado: 'RESUELTO',
      personasAfectadas: 0,
      requiereAsistenciaSocial: false,
    });
    expect(sinAfectacionNiFibe.esResuelto).toBe(true);
    expect(sinAfectacionNiFibe.elegible).toBe(false);

    const porPersonas = evaluarElegibilidadDerivacionSocial({
      id: 'inc-3',
      estado: 'RESUELTO',
      personasAfectadas: 3,
      requiereAsistenciaSocial: false,
    });
    expect(porPersonas.elegible).toBe(true);
    expect(porPersonas.personasAfectadas).toBe(3);
    expect(porPersonas.yaDerivado).toBe(false);

    const porMarcaFibeDesdeCuadrilla = evaluarElegibilidadDerivacionSocial({
      id: 'inc-4',
      estado: 'RESUELTO',
      personasAfectadas: 0,
      requiereAsistenciaSocial: false,
      reportesEvaluacionTerreno: [
        {
          id: 'rep-cierre',
          tipoReporte: 'REPORTE_CUADRILLA',
          personasAfectadas: 2,
          requiereAsistenciaSocial: true,
        },
      ],
    });
    expect(porMarcaFibeDesdeCuadrilla.elegible).toBe(true);
    expect(porMarcaFibeDesdeCuadrilla.personasAfectadas).toBe(2);
    expect(porMarcaFibeDesdeCuadrilla.requiereAsistenciaSocial).toBe(true);

    const pendienteUpsert = evaluarElegibilidadDerivacionSocial({
      id: 'inc-5',
      estado: 'RESUELTO',
      personasAfectadas: 2,
      asistenciaSocial: {
        id: 'ev-1',
        codigo: 'AS-2026-0001',
        estado: 'PENDIENTE',
      },
    });
    expect(pendienteUpsert.elegible).toBe(true);
    expect(pendienteUpsert.tieneEventoPendiente).toBe(true);
    expect(pendienteUpsert.yaDerivado).toBe(false);

    const yaAsignado = evaluarElegibilidadDerivacionSocial({
      id: 'inc-6',
      estado: 'RESUELTO',
      personasAfectadas: 2,
      asistenciaSocial: {
        id: 'ev-2',
        codigo: 'AS-2026-0002',
        estado: 'ASIGNADO',
        asistenteSocialNombre: 'Camila Soto',
      },
    });
    expect(yaAsignado.elegible).toBe(true);
    expect(yaAsignado.yaDerivado).toBe(true);

    // BUG-H25-WEB-01: lee eventoAsistenciaSocial directamente cuando no viene asistenciaSocial
    const desdeEventoAsistenciaSocial = evaluarElegibilidadDerivacionSocial({
      id: 'inc-7',
      estado: 'RESUELTO',
      personasAfectadas: 3,
      eventoAsistenciaSocial: {
        id: 'ev-7',
        codigo: 'AS-2026-0007',
        estado: 'EN_EVALUACION_FIBE',
        asistenteSocialNombre: 'Claudia Rojas Vidal',
      },
    });
    expect(desdeEventoAsistenciaSocial.elegible).toBe(true);
    expect(desdeEventoAsistenciaSocial.yaDerivado).toBe(true);
    expect(desdeEventoAsistenciaSocial.eventoSocial?.codigo).toBe('AS-2026-0007');
  });
});
