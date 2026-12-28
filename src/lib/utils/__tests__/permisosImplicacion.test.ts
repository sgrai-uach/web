import { describe, expect, it } from 'vitest';
import {
  aplicarToggleConImplicaciones,
  calcularImplicacionesPermisos,
  CODIGO_PERMISO_TERRENO_ACCEDER,
  tieneAccesoAppTerreno,
} from '../permisosImplicacion';
import type { PermisoCatalogoItem } from '@/types/seguridad';

const CATALOGO_MOCK: PermisoCatalogoItem[] = [
  {
    id: 'p-delegable',
    codigo: 'terreno:cuadrilla:delegable',
    nombre: 'Elegible como Delegado',
    descripcion: null,
    modulo: 'Terreno',
    subpermisosIds: ['p-asignable', 'p-ejecutar', 'p-reportes', 'p-telemetria'],
    subpermisosCodigos: [
      'terreno:cuadrilla:asignable',
      'misiones:terreno:ejecutar',
      'reportes:crear',
      'terreno:telemetria:transmitir',
    ],
  },
  {
    id: 'p-ejecutar',
    codigo: 'misiones:terreno:ejecutar',
    nombre: 'Ejecutar Misiones en Terreno',
    descripcion: null,
    modulo: 'Misiones',
    subpermisosIds: ['p-misiones-leer'],
    subpermisosCodigos: ['misiones:leer'],
  },
  {
    id: 'p-reportes',
    codigo: 'reportes:crear',
    nombre: 'Crear Reportes en Terreno',
    descripcion: null,
    modulo: 'Misiones',
    subpermisosIds: [],
    subpermisosCodigos: [],
  },
  {
    id: 'p-telemetria',
    codigo: 'terreno:telemetria:transmitir',
    nombre: 'Transmitir Telemetría GPS',
    descripcion: null,
    modulo: 'Terreno',
    subpermisosIds: [],
    subpermisosCodigos: [],
  },
  {
    id: 'p-asignable',
    codigo: 'terreno:cuadrilla:asignable',
    nombre: 'Asignable a Cuadrilla',
    descripcion: null,
    modulo: 'Terreno',
    subpermisosIds: ['p-acceder', 'p-misiones-leer'],
    subpermisosCodigos: [CODIGO_PERMISO_TERRENO_ACCEDER, 'misiones:leer'],
  },
  {
    id: 'p-acceder',
    codigo: CODIGO_PERMISO_TERRENO_ACCEDER,
    nombre: 'Acceder a la App de Terreno',
    descripcion: null,
    modulo: 'Terreno',
    subpermisosIds: [],
    subpermisosCodigos: [],
  },
  {
    id: 'p-misiones-leer',
    codigo: 'misiones:leer',
    nombre: 'Ver Misiones',
    descripcion: null,
    modulo: 'Misiones',
    subpermisosIds: [],
    subpermisosCodigos: [],
  },
];

describe('permisosImplicacion', () => {
  it('calcula cierre transitivo multinivel y mapa implicadoPor', () => {
    const { todosActivos, implicadoPor } = calcularImplicacionesPermisos(
      ['p-delegable'],
      CATALOGO_MOCK
    );

    expect(Array.from(todosActivos).sort()).toEqual([
      'p-acceder',
      'p-asignable',
      'p-delegable',
      'p-ejecutar',
      'p-misiones-leer',
      'p-reportes',
      'p-telemetria',
    ]);
    expect(implicadoPor.get('p-asignable')).toEqual(['Elegible como Delegado']);
    expect(implicadoPor.get('p-ejecutar')).toEqual(['Elegible como Delegado']);
    expect(implicadoPor.get('p-reportes')).toEqual(['Elegible como Delegado']);
    expect(implicadoPor.get('p-telemetria')).toEqual(['Elegible como Delegado']);
    expect(implicadoPor.get('p-acceder')).toEqual(['Elegible como Delegado']);
  });

  it('impide desmarcar un subpermiso mientras su padre siga seleccionado y limpia al desmarcar el padre', () => {
    const trasMarcar = aplicarToggleConImplicaciones(new Set(), 'p-delegable', CATALOGO_MOCK);
    expect(trasMarcar.has('p-acceder')).toBe(true);

    // Intentar desmarcar el subpermiso directamente no surte efecto
    const intentoDesmarcarHijo = aplicarToggleConImplicaciones(trasMarcar, 'p-acceder', CATALOGO_MOCK);
    expect(intentoDesmarcarHijo.has('p-acceder')).toBe(true);

    // Al desmarcar el padre, se limpian los subpermisos que solo dependían de él
    const trasDesmarcarPadre = aplicarToggleConImplicaciones(trasMarcar, 'p-delegable', CATALOGO_MOCK);
    expect(trasDesmarcarPadre.size).toBe(0);
  });

  it('resiste ciclos en subpermisosIds sin bucle infinito', () => {
    const catalogoConCiclo: PermisoCatalogoItem[] = [
      { ...CATALOGO_MOCK[0], subpermisosIds: ['p-asignable'] },
      { ...CATALOGO_MOCK[1], subpermisosIds: ['p-delegable'] },
    ];
    const { todosActivos } = calcularImplicacionesPermisos(['p-delegable'], catalogoConCiclo);
    expect(Array.from(todosActivos).sort()).toEqual(['p-asignable', 'p-delegable']);
  });

  it('evalúa tieneAccesoAppTerreno considerando implicaciones', () => {
    expect(tieneAccesoAppTerreno(['p-delegable'], CATALOGO_MOCK)).toBe(true);
    expect(tieneAccesoAppTerreno(['p-misiones-leer'], CATALOGO_MOCK)).toBe(false);
    expect(tieneAccesoAppTerreno([{ codigo: CODIGO_PERMISO_TERRENO_ACCEDER }])).toBe(true);
  });
});
