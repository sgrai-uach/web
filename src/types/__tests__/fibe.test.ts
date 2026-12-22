import { describe, it, expect } from 'vitest';
import {
  construirDatosFibeIniciales,
  convertirWgs84AUtm,
  datosFichaFibeSchema,
  mapearAfectacionFibeANivelDanoVivienda,
  mapearNivelDanoViviendaAAfectacionFibe,
} from '../fibe';
import type { EventoAsistenciaSocialItem } from '../asistenciaSocial';

const eventoBase: EventoAsistenciaSocialItem = {
  id: '70000000-0000-4000-8000-000000000001',
  codigo: 'AS-2026-0001',
  descripcion: 'Vivienda anegada en sector Collico.',
  tipoAfectacion: 'VIVIENDA_ANEGADA',
  personasAfectadas: 2,
  familiasAfectadas: 1,
  direccionTexto: 'Calle Los Alerces 1420, Sector Collico',
  latitud: -39.8142,
  longitud: -73.2459,
  prioridad: 'ALTA',
  estado: 'ASIGNADO',
  contactoNombre: 'María Elena González',
  contactoTelefono: '+56912345678',
  contactoRut: '12.345.678-5',
  cuadranteId: null,
  cuadranteNombre: 'Cuadrante Costa',
  incidenteId: null,
  eventoAtpId: null,
  asistenteSocialId: 'asoc-1',
  asistenteSocialNombre: 'Claudia Rojas Vidal',
  detallesEvaluacion: {
    nivelCompromisoVivienda: 'GRAVE_INHABITABLE',
  },
  creadoPor: { id: 'u1', nombre: 'Encargado' },
  creadoEn: '2026-10-05T12:00:00.000Z',
  actualizadoEn: '2026-10-05T12:00:00.000Z',
};

describe('fibe.ts - Conversión UTM, precarga y esquema Zod', () => {
  it('convierte coordenadas WGS84 de Valdivia a UTM zona 18H', () => {
    const utm = convertirWgs84AUtm(-39.8142, -73.2459);
    expect(utm.huso).toBe('18H');
    expect(Number(utm.este)).toBeGreaterThan(640000);
    expect(Number(utm.este)).toBeLessThan(660000);
    expect(Number(utm.norte)).toBeGreaterThan(5580000);
    expect(Number(utm.norte)).toBeLessThan(5600000);
  });

  it('precarga dirección, UTM, contacto y encuestador en construirDatosFibeIniciales', () => {
    const iniciales = construirDatosFibeIniciales(eventoBase, {
      rut: '11.111.111-1',
      nombre: 'Claudia Rojas Vidal',
    });

    expect(iniciales.direccionHogar.region).toBe('Región de Los Ríos');
    expect(iniciales.direccionHogar.comuna).toBe('Valdivia');
    expect(iniciales.direccionHogar.calle).toBe('Calle Los Alerces');
    expect(iniciales.direccionHogar.numero).toBe('1420');
    expect(iniciales.direccionHogar.utmHuso).toBe('18H');
    expect(iniciales.composicionHogar.integrantes).toHaveLength(2);
    expect(iniciales.composicionHogar.integrantes[0]?.parentesco).toBe('Jefatura hogar');
    expect(iniciales.composicionHogar.integrantes[0]?.documentoIdentidad).toBe('12.345.678-5');
    expect(iniciales.apreciacionDano.afectacionVivienda).toBe('MUY_AFECTADA');
    expect(iniciales.firmas.encuestadorRut).toBe('11.111.111-1');
  });

  it('mapea bidireccionalmente entre nivel de daño SGRAI y escala FIBE', () => {
    expect(mapearNivelDanoViviendaAAfectacionFibe('SIN_DANO')).toBe('NO_AFECTADA');
    expect(mapearNivelDanoViviendaAAfectacionFibe('GRAVE_INHABITABLE')).toBe('MUY_AFECTADA');
    expect(mapearAfectacionFibeANivelDanoVivienda('NO_AFECTADA')).toBe('NO_AFECTADA');
    expect(mapearAfectacionFibeANivelDanoVivienda('DESTRUIDA')).toBe('DESTRUCCION_TOTAL');
  });

  it('valida un formulario FIBE completo cuando los campos obligatorios están completos', () => {
    const datos = construirDatosFibeIniciales(eventoBase, {
      rut: '11.111.111-1',
      nombre: 'Claudia Rojas Vidal',
    });
    datos.composicionHogar.integrantes[0]!.segundoApellido = 'Pérez';
    datos.composicionHogar.integrantes[1] = {
      ...datos.composicionHogar.integrantes[1]!,
      documentoIdentidad: '22.222.222-2',
      nombres: 'Tomás',
      primerApellido: 'González',
      segundoApellido: 'Pérez',
    };
    datos.firmas.encuestadoDeclaraJuramento = true;
    datos.firmas.encuestadorFirmaConfirmada = true;

    const parsed = datosFichaFibeSchema.parse(datos);
    expect(parsed.firmas.encuestadoRut).toBe('12345678-5');
    expect(parsed.firmas.encuestadorRut).toBe('11111111-1');
  });

  it('soporta Pañales AMBOS, exige unicidad de prioridades y topes de cuidado/dependencia', () => {
    const datos = construirDatosFibeIniciales(eventoBase, {
      rut: '11.111.111-1',
      nombre: 'Claudia Rojas Vidal',
    });
    datos.composicionHogar.integrantes[0]!.segundoApellido = 'Pérez';
    datos.composicionHogar.integrantes[1] = {
      ...datos.composicionHogar.integrantes[1]!,
      documentoIdentidad: '22.222.222-2',
      nombres: 'Tomás',
      primerApellido: 'González',
      segundoApellido: 'Pérez',
    };
    datos.firmas.encuestadoDeclaraJuramento = true;
    datos.firmas.encuestadorFirmaConfirmada = true;
    datos.necesidadesEspeciales.necesidadesBasicasPrioritarias = [
      { prioridad: 1, categoria: 'ALIMENTOS' },
      { prioridad: 2, categoria: 'AGUA' },
      { prioridad: 3, categoria: 'PANALES', tipoPanales: 'AMBOS' },
    ];

    expect(datosFichaFibeSchema.parse(datos).necesidadesEspeciales.necesidadesBasicasPrioritarias).toHaveLength(3);

    datos.necesidadesEspeciales.cuidadoEspecial = {
      noSeRequiere: false,
      atencionSaludGeneral: 5,
      apoyoSaludMental: 0,
      ayudaTecnicaDiscapacidad: 0,
      otroCantidad: 0,
    };
    expect(() => datosFichaFibeSchema.parse(datos)).toThrow(/superar el total de integrantes/i);
  });
});
