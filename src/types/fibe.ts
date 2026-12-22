import { z } from 'zod';
import { validarRutChileno, normalizarRut } from '@/lib/validations/rut';
import {
  validarTelefonoChileno,
  normalizarTelefonoParaEnvio,
} from '@/lib/validations/telefono';
import type {
  ClasificacionAfectacionPersonaSenapred,
  EventoAsistenciaSocialItem,
  NivelDanoViviendaFibe,
} from '@/types/asistenciaSocial';

export type ZonaHogarFibe = 'URBANA' | 'RURAL';
export type NacionalidadFibe = 'CH' | 'EXT';
export type GeneroFibe = 'F' | 'M' | 'OTRO';

export const RUBROS_FIBE = [
  { value: '1', label: '1. No aplica' },
  { value: '2', label: '2. Agricultura, ganadería, caza y silvicultura' },
  { value: '3', label: '3. Pesca y acuicultura' },
  { value: '4', label: '4. Explotación de minas y canteras' },
  { value: '5', label: '5. Industria manufacturera' },
  { value: '6', label: '6. Construcción' },
  { value: '7', label: '7. Comercio' },
  { value: '8', label: '8. Transporte y almacenamiento' },
  { value: '9', label: '9. Alojamiento y servicios de comida' },
  { value: '10', label: '10. Otros servicios / Independiente' },
] as const;

export const PARENTESCOS_FIBE = [
  'Jefatura hogar',
  'Cónyuge / Pareja',
  'Hijo/a',
  'Padre / Madre',
  'Hermano/a',
  'Nieto/a',
  'Abuelo/a',
  'Otro familiar',
  'No familiar',
] as const;

export type NecesidadBasicaCategoriaFibe =
  | 'ALIMENTOS'
  | 'AGUA'
  | 'ALIMENTACION_LACTANTES'
  | 'COLCHONES_FRAZADAS'
  | 'ARTICULOS_HIGIENE_PERSONAL'
  | 'SOLUCION_HABITACIONAL_TRANSITORIA'
  | 'PANALES'
  | 'VESTUARIO'
  | 'CALEFACCION'
  | 'ARTICULOS_ASEO'
  | 'MATERIALES_COCINA'
  | 'MATERIALES_CONSTRUCCION';

export const NECESIDADES_BASICAS_FIBE: ReadonlyArray<{
  value: NecesidadBasicaCategoriaFibe;
  label: string;
}> = [
  { value: 'ALIMENTOS', label: 'Alimentos' },
  { value: 'AGUA', label: 'Agua' },
  { value: 'ALIMENTACION_LACTANTES', label: 'Alimentación lactantes' },
  { value: 'COLCHONES_FRAZADAS', label: 'Colchones / Frazadas' },
  { value: 'ARTICULOS_HIGIENE_PERSONAL', label: 'Artículos de higiene personal' },
  { value: 'SOLUCION_HABITACIONAL_TRANSITORIA', label: 'Solución habitacional transitoria' },
  { value: 'PANALES', label: 'Pañales' },
  { value: 'VESTUARIO', label: 'Vestuario' },
  { value: 'CALEFACCION', label: 'Calefacción' },
  { value: 'ARTICULOS_ASEO', label: 'Artículos de aseo' },
  { value: 'MATERIALES_COCINA', label: 'Materiales de cocina' },
  { value: 'MATERIALES_CONSTRUCCION', label: 'Materiales de construcción' },
];

export type TipoPanalesFibe = 'ADULTO' | 'NINO' | 'AMBOS';

export type TipoViviendaFibe = 'CASA' | 'DEPARTAMENTO' | 'MEDIAGUA' | 'OTRO';
export const TIPOS_VIVIENDA_FIBE: ReadonlyArray<{ value: TipoViviendaFibe; label: string }> = [
  { value: 'CASA', label: '1. Casa' },
  { value: 'DEPARTAMENTO', label: '2. Departamento' },
  { value: 'MEDIAGUA', label: '3. Mediagua' },
  { value: 'OTRO', label: '4. Otro' },
];

export type OcupacionSitioFibe =
  | 'PROPIO'
  | 'ARRENDADO'
  | 'CEDIDO_O_ALLEGADO'
  | 'OCUPACION_IRREGULAR'
  | 'OTRO';
export const OCUPACION_SITIO_FIBE: ReadonlyArray<{ value: OcupacionSitioFibe; label: string }> = [
  { value: 'PROPIO', label: '1. Propio' },
  { value: 'ARRENDADO', label: '2. Arrendado' },
  { value: 'CEDIDO_O_ALLEGADO', label: '3. Cedido o Allegado' },
  { value: 'OCUPACION_IRREGULAR', label: '4. Ocupación Irregular' },
  { value: 'OTRO', label: '5. Otro' },
];

export type DondeDuermeFibe = 'DOMICILIO' | 'RECINTO_TRANSITORIO' | 'OTRO_DOMICILIO' | 'VIA_PUBLICA';
export const DONDE_DUERME_FIBE: ReadonlyArray<{ value: DondeDuermeFibe; label: string }> = [
  { value: 'DOMICILIO', label: '1. Domicilio' },
  { value: 'RECINTO_TRANSITORIO', label: '2. Albergue' },
  { value: 'OTRO_DOMICILIO', label: '3. Otro domicilio' },
  { value: 'VIA_PUBLICA', label: '4. Vía pública' },
];

export type AfectacionEnseresFibe =
  | 'NO_AFECTADOS'
  | 'POCO_AFECTADOS'
  | 'MEDIANAMENTE_AFECTADOS'
  | 'MUY_AFECTADOS';
export const AFECTACION_ENSERES_FIBE: ReadonlyArray<{
  value: AfectacionEnseresFibe;
  label: string;
}> = [
  { value: 'NO_AFECTADOS', label: '1. No afectados' },
  { value: 'POCO_AFECTADOS', label: '2. Poco afectados' },
  { value: 'MEDIANAMENTE_AFECTADOS', label: '3. Medianamente afectados' },
  { value: 'MUY_AFECTADOS', label: '4. Muy afectados' },
];

export type AfectacionViviendaFibe =
  | 'NO_AFECTADA'
  | 'POCO_AFECTADA'
  | 'MEDIANAMENTE_AFECTADA'
  | 'MUY_AFECTADA'
  | 'DESTRUIDA';
export const AFECTACION_VIVIENDA_FIBE: ReadonlyArray<{
  value: AfectacionViviendaFibe;
  label: string;
}> = [
  { value: 'NO_AFECTADA', label: '1. No afectada' },
  { value: 'POCO_AFECTADA', label: '2. Poco afectada' },
  { value: 'MEDIANAMENTE_AFECTADA', label: '3. Medianamente afectada' },
  { value: 'MUY_AFECTADA', label: '4. Muy afectada' },
  { value: 'DESTRUIDA', label: '5. Destruida' },
];

export type TipoAyudaRedesFibe =
  | 'CUIDADO_INTEGRANTE'
  | 'RECUPERACION_ENSERES'
  | 'REPARACION_VIVIENDA'
  | 'AYUDA_ECONOMICA'
  | 'USO_TECNOLOGIAS'
  | 'EMPLEO';
export const TIPOS_AYUDA_REDES_FIBE: ReadonlyArray<{
  value: TipoAyudaRedesFibe;
  label: string;
}> = [
  { value: 'CUIDADO_INTEGRANTE', label: 'En el cuidado de algún integrante' },
  { value: 'RECUPERACION_ENSERES', label: 'En la recuperación de enseres' },
  { value: 'REPARACION_VIVIENDA', label: 'En la reparación de la vivienda' },
  { value: 'AYUDA_ECONOMICA', label: 'Ayuda económica' },
  { value: 'USO_TECNOLOGIAS', label: 'En el uso de tecnologías' },
  { value: 'EMPLEO', label: 'Con el empleo' },
];

export interface IntegranteFibeDTO {
  id?: string;
  numero: number;
  documentoIdentidad: string;
  nombres: string;
  primerApellido: string;
  segundoApellido: string;
  nacionalidad: NacionalidadFibe;
  genero: GeneroFibe;
  edad: number;
  estudia: boolean;
  trabaja: boolean;
  perdidaTrabajo: boolean;
  rubro: string;
  discapacidad: boolean;
  dependencia: boolean;
  parentesco: string;
  clasificacionSenapred?: ClasificacionAfectacionPersonaSenapred;
}

export interface DatosFichaFibe {
  encabezado: {
    nombreEmergencia?: string | null;
    fechaEvento?: string | null;
    fechaEncuestaje?: string | null;
    fechaDigitacion?: string | null;
  };
  direccionHogar: {
    region: string;
    comuna: string;
    ciudadLocalidad: string;
    poblacionSectorVilla?: string | null;
    unidadVecinal?: string | null;
    calle: string;
    numero: string;
    departamento?: string | null;
    block?: string | null;
    telefono1?: string | null;
    telefono2?: string | null;
    utmHuso?: string | null;
    utmEste?: string | null;
    utmNorte?: string | null;
    zona: ZonaHogarFibe;
  };
  composicionHogar: {
    integrantes: IntegranteFibeDTO[];
    numeroEmbarazadas: number;
    numeroEnfermosCronicos: number;
    observaciones?: string | null;
  };
  necesidadesEspeciales: {
    cuidadoEspecial: {
      noSeRequiere: boolean;
      atencionSaludGeneral: number;
      apoyoSaludMental: number;
      ayudaTecnicaDiscapacidad: number;
      otroCantidad: number;
      otroDetalle?: string | null;
    };
    dependencias: {
      noPresenta: boolean;
      electroDependencia: number;
      oxigenoDependencia: number;
      insulinaDependencia: number;
      otroCantidad: number;
      otroDetalle?: string | null;
    };
    necesidadesBasicasPrioritarias: Array<{
      prioridad: 1 | 2 | 3;
      categoria: NecesidadBasicaCategoriaFibe;
      tipoPanales?: TipoPanalesFibe | null;
    }>;
  };
  informacionVivienda: {
    tipoVivienda: TipoViviendaFibe;
    tipoViviendaOtro?: string | null;
    tieneSeguroHogar: boolean;
    masDeUnaViviendaEnSitio: boolean;
    ocupacionSitio: OcupacionSitioFibe;
    ocupacionSitioOtro?: string | null;
    perdidaServicios: {
      aguaPotable: boolean;
      electricidad: boolean;
      alcantarillado: boolean;
      gas: boolean;
    };
    dondeDuermeActualmente: DondeDuermeFibe;
  };
  apreciacionDano: {
    afectacionEnseres: AfectacionEnseresFibe;
    afectacionVivienda: AfectacionViviendaFibe;
    danoSignificativoVivienda: boolean;
    viviendaPuedeSerHabitada: boolean;
  };
  redesParticipacion: {
    puedeRecibirAyudaCortoPlazo: boolean;
    tiposAyuda: TipoAyudaRedesFibe[];
    participacionOrganizaciones: {
      noHaParticipado: boolean;
      juntaVecinosOTerritorial: boolean;
      clubDeportivoORecreativo: boolean;
      organizacionReligiosaOIglesia: boolean;
      agrupacionJuvenilAdultoMayorOMujeres: boolean;
      otro: boolean;
      otroDetalle?: string | null;
    };
  };
  firmas: {
    encuestadoRut: string;
    encuestadoNombreCompleto: string;
    encuestadoCorreo?: string | null;
    encuestadoDeclaraJuramento: boolean;
    encuestadorRut: string;
    encuestadorNombreCompleto: string;
    encuestadorFirmaConfirmada: boolean;
  };
}

const fechaOpcionalSchema = z
  .string()
  .trim()
  .transform((v) => (v === '' ? null : v))
  .refine(
    (v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v),
    'La fecha debe tener formato YYYY-MM-DD.'
  )
  .nullable()
  .optional();

function crearTelefonoOpcionalSchema() {
  return z
    .string()
    .trim()
    .max(50, 'El teléfono no puede superar 50 caracteres.')
    .transform((v) => (v === '' ? null : v))
    .refine(
      (v) => v === null || validarTelefonoChileno(v),
      'Debe ser un teléfono chileno válido (ej. +56912345678).'
    )
    .transform((v) => (typeof v === 'string' ? normalizarTelefonoParaEnvio(v) : v))
    .nullable()
    .optional();
}

export const integranteFibeSchema = z
  .object({
    id: z.string().trim().max(100).optional(),
    numero: z.number().int().min(1).max(500),
    documentoIdentidad: z
      .string()
      .trim()
      .min(1, 'El documento de identidad es obligatorio.')
      .max(30),
    nombres: z.string().trim().min(1, 'El nombre es obligatorio.').max(100),
    primerApellido: z.string().trim().min(1, 'El primer apellido es obligatorio.').max(80),
    segundoApellido: z.string().trim().min(1, 'El segundo apellido es obligatorio.').max(80),
    nacionalidad: z.enum(['CH', 'EXT']),
    genero: z.enum(['F', 'M', 'OTRO']),
    edad: z.number().int('Debe ser entero.').min(0, 'Mínimo 0').max(120, 'Máximo 120'),
    estudia: z.boolean(),
    trabaja: z.boolean(),
    perdidaTrabajo: z.boolean(),
    rubro: z.string().trim().min(1, 'El rubro es obligatorio.').max(100),
    discapacidad: z.boolean(),
    dependencia: z.boolean(),
    parentesco: z.string().trim().min(1, 'El parentesco es obligatorio.').max(80),
    clasificacionSenapred: z
      .enum([
        'AFECTADAS',
        'AISLADAS',
        'ALBERGADAS',
        'DAMNIFICADAS',
        'DAMNIFICADAS_LABORALES',
        'DESAPARECIDAS',
        'EVACUADAS',
        'EXTRAVIADAS',
        'FALLECIDAS',
        'LESIONADAS',
      ])
      .optional(),
  })
  .superRefine((item, ctx) => {
    if (item.nacionalidad === 'CH') {
      if (!validarRutChileno(item.documentoIdentidad)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['documentoIdentidad'],
          message: 'El RUT ingresado para nacionalidad chilena (CH) no es válido.',
        });
      }
    } else if (item.documentoIdentidad.trim().length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['documentoIdentidad'],
        message: 'El documento de identidad debe tener al menos 3 caracteres.',
      });
    }
  })
  .transform((item) => ({
    ...item,
    documentoIdentidad:
      item.nacionalidad === 'CH'
        ? normalizarRut(item.documentoIdentidad)
        : item.documentoIdentidad.trim(),
  }));

export const datosFichaFibeSchema = z.object({
  encabezado: z.object({
    nombreEmergencia: z
      .string()
      .trim()
      .max(200)
      .transform((v) => (v === '' ? null : v))
      .nullable()
      .optional(),
    fechaEvento: fechaOpcionalSchema,
    fechaEncuestaje: fechaOpcionalSchema,
    fechaDigitacion: fechaOpcionalSchema,
  }),
  direccionHogar: z.object({
    region: z.string().trim().min(1, 'La región es obligatoria.').max(100),
    comuna: z.string().trim().min(1, 'La comuna es obligatoria.').max(100),
    ciudadLocalidad: z.string().trim().min(1, 'La ciudad/localidad es obligatoria.').max(120),
    poblacionSectorVilla: z
      .string()
      .trim()
      .max(120)
      .transform((v) => (v === '' ? null : v))
      .nullable()
      .optional(),
    unidadVecinal: z
      .string()
      .trim()
      .max(60)
      .transform((v) => (v === '' ? null : v))
      .nullable()
      .optional(),
    calle: z.string().trim().min(1, 'La calle/avenida/pasaje es obligatoria.').max(180),
    numero: z.string().trim().min(1, 'El número es obligatorio.').max(30),
    departamento: z
      .string()
      .trim()
      .max(30)
      .transform((v) => (v === '' ? null : v))
      .nullable()
      .optional(),
    block: z
      .string()
      .trim()
      .max(30)
      .transform((v) => (v === '' ? null : v))
      .nullable()
      .optional(),
    telefono1: crearTelefonoOpcionalSchema(),
    telefono2: crearTelefonoOpcionalSchema(),
    utmHuso: z
      .string()
      .trim()
      .max(10)
      .transform((v) => (v === '' ? null : v))
      .nullable()
      .optional(),
    utmEste: z
      .string()
      .trim()
      .max(30)
      .transform((v) => (v === '' ? null : v))
      .nullable()
      .optional(),
    utmNorte: z
      .string()
      .trim()
      .max(30)
      .transform((v) => (v === '' ? null : v))
      .nullable()
      .optional(),
    zona: z.enum(['URBANA', 'RURAL']),
  }),
  composicionHogar: z
    .object({
      integrantes: z
        .array(integranteFibeSchema)
        .min(1, 'Debe registrar al menos 1 integrante en la composición del hogar.')
        .max(500),
      numeroEmbarazadas: z.number().int().min(0),
      numeroEnfermosCronicos: z.number().int().min(0),
      observaciones: z
        .string()
        .trim()
        .max(2000)
        .transform((v) => (v === '' ? null : v))
        .nullable()
        .optional(),
    })
    .superRefine((comp, ctx) => {
      if (comp.numeroEmbarazadas > comp.integrantes.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['numeroEmbarazadas'],
          message: 'El N° de embarazadas no puede superar el total de integrantes.',
        });
      }
      if (comp.numeroEnfermosCronicos > comp.integrantes.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['numeroEnfermosCronicos'],
          message: 'El N° de enfermos crónicos no puede superar el total de integrantes.',
        });
      }
    }),
  necesidadesEspeciales: z.object({
    cuidadoEspecial: z
      .object({
        noSeRequiere: z.boolean(),
        atencionSaludGeneral: z.number().int().min(0).max(500),
        apoyoSaludMental: z.number().int().min(0).max(500),
        ayudaTecnicaDiscapacidad: z.number().int().min(0).max(500),
        otroCantidad: z.number().int().min(0).max(500),
        otroDetalle: z
          .string()
          .trim()
          .max(150)
          .transform((v) => (v === '' ? null : v))
          .nullable()
          .optional(),
      })
      .superRefine((c, ctx) => {
        const suma =
          c.atencionSaludGeneral +
          c.apoyoSaludMental +
          c.ayudaTecnicaDiscapacidad +
          c.otroCantidad;
        if (c.noSeRequiere && suma > 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['noSeRequiere'],
            message: 'Si marca "No se requiere cuidado", las cantidades deben ser 0.',
          });
        }
        if (!c.noSeRequiere && suma === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['noSeRequiere'],
            message:
              'Marque "No se requiere cuidado" o indique al menos una cantidad mayor a 0.',
          });
        }
        if (c.otroCantidad > 0 && !c.otroDetalle) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['otroDetalle'],
            message: 'Especifique el detalle para "Otro" cuidado especial.',
          });
        }
      }),
    dependencias: z
      .object({
        noPresenta: z.boolean(),
        electroDependencia: z.number().int().min(0).max(500),
        oxigenoDependencia: z.number().int().min(0).max(500),
        insulinaDependencia: z.number().int().min(0).max(500),
        otroCantidad: z.number().int().min(0).max(500),
        otroDetalle: z
          .string()
          .trim()
          .max(150)
          .transform((v) => (v === '' ? null : v))
          .nullable()
          .optional(),
      })
      .superRefine((d, ctx) => {
        const suma =
          d.electroDependencia +
          d.oxigenoDependencia +
          d.insulinaDependencia +
          d.otroCantidad;
        if (d.noPresenta && suma > 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['noPresenta'],
            message: 'Si marca "No se presenta dependencia", las cantidades deben ser 0.',
          });
        }
        if (!d.noPresenta && suma === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['noPresenta'],
            message:
              'Marque "No se presenta dependencia" o indique al menos una cantidad mayor a 0.',
          });
        }
        if (d.otroCantidad > 0 && !d.otroDetalle) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['otroDetalle'],
            message: 'Especifique el detalle para "Otra" dependencia.',
          });
        }
      }),
    necesidadesBasicasPrioritarias: z
      .array(
        z
          .object({
            prioridad: z.union([z.literal(1), z.literal(2), z.literal(3)]),
            categoria: z.enum([
              'ALIMENTOS',
              'AGUA',
              'ALIMENTACION_LACTANTES',
              'COLCHONES_FRAZADAS',
              'ARTICULOS_HIGIENE_PERSONAL',
              'SOLUCION_HABITACIONAL_TRANSITORIA',
              'PANALES',
              'VESTUARIO',
              'CALEFACCION',
              'ARTICULOS_ASEO',
              'MATERIALES_COCINA',
              'MATERIALES_CONSTRUCCION',
            ]),
            tipoPanales: z.enum(['ADULTO', 'NINO', 'AMBOS']).nullable().optional(),
          })
          .superRefine((n, ctx) => {
            if (n.categoria === 'PANALES' && !n.tipoPanales) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['tipoPanales'],
                message: 'Debe seleccionar si los pañales son Adulto, Niño o Ambos.',
              });
            }
          })
      )
      .max(3, 'Puede priorizar un máximo de 3 necesidades básicas.')
      .superRefine((lista, ctx) => {
        const prioridades = new Set<number>();
        const categorias = new Set<string>();
        for (const item of lista) {
          if (prioridades.has(item.prioridad)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['necesidadesBasicasPrioritarias'],
              message: 'No puede repetir el mismo número de prioridad (1, 2 o 3).',
            });
            break;
          }
          prioridades.add(item.prioridad);
          if (categorias.has(item.categoria)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['necesidadesBasicasPrioritarias'],
              message: 'No puede seleccionar la misma necesidad básica dos veces.',
            });
            break;
          }
          categorias.add(item.categoria);
        }
      }),
  }),
  informacionVivienda: z
    .object({
      tipoVivienda: z.enum(['CASA', 'DEPARTAMENTO', 'MEDIAGUA', 'OTRO']),
      tipoViviendaOtro: z
        .string()
        .trim()
        .max(120)
        .transform((v) => (v === '' ? null : v))
        .nullable()
        .optional(),
      tieneSeguroHogar: z.boolean(),
      masDeUnaViviendaEnSitio: z.boolean(),
      ocupacionSitio: z.enum([
        'PROPIO',
        'ARRENDADO',
        'CEDIDO_O_ALLEGADO',
        'OCUPACION_IRREGULAR',
        'OTRO',
      ]),
      ocupacionSitioOtro: z
        .string()
        .trim()
        .max(120)
        .transform((v) => (v === '' ? null : v))
        .nullable()
        .optional(),
      perdidaServicios: z.object({
        aguaPotable: z.boolean(),
        electricidad: z.boolean(),
        alcantarillado: z.boolean(),
        gas: z.boolean(),
      }),
      dondeDuermeActualmente: z.enum([
        'DOMICILIO',
        'RECINTO_TRANSITORIO',
        'OTRO_DOMICILIO',
        'VIA_PUBLICA',
      ]),
    })
    .superRefine((v, ctx) => {
      if (v.tipoVivienda === 'OTRO' && !v.tipoViviendaOtro) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['tipoViviendaOtro'],
          message: 'Debe especificar el tipo de vivienda.',
        });
      }
      if (v.ocupacionSitio === 'OTRO' && !v.ocupacionSitioOtro) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['ocupacionSitioOtro'],
          message: 'Debe especificar el tipo de ocupación del sitio.',
        });
      }
    }),
  apreciacionDano: z.object({
    afectacionEnseres: z.enum([
      'NO_AFECTADOS',
      'POCO_AFECTADOS',
      'MEDIANAMENTE_AFECTADOS',
      'MUY_AFECTADOS',
    ]),
    afectacionVivienda: z.enum([
      'NO_AFECTADA',
      'POCO_AFECTADA',
      'MEDIANAMENTE_AFECTADA',
      'MUY_AFECTADA',
      'DESTRUIDA',
    ]),
    danoSignificativoVivienda: z.boolean(),
    viviendaPuedeSerHabitada: z.boolean(),
  }),
  redesParticipacion: z
    .object({
      puedeRecibirAyudaCortoPlazo: z.boolean(),
      tiposAyuda: z.array(
        z.enum([
          'CUIDADO_INTEGRANTE',
          'RECUPERACION_ENSERES',
          'REPARACION_VIVIENDA',
          'AYUDA_ECONOMICA',
          'USO_TECNOLOGIAS',
          'EMPLEO',
        ])
      ),
      participacionOrganizaciones: z.object({
        noHaParticipado: z.boolean(),
        juntaVecinosOTerritorial: z.boolean(),
        clubDeportivoORecreativo: z.boolean(),
        organizacionReligiosaOIglesia: z.boolean(),
        agrupacionJuvenilAdultoMayorOMujeres: z.boolean(),
        otro: z.boolean(),
        otroDetalle: z
          .string()
          .trim()
          .max(150)
          .transform((v) => (v === '' ? null : v))
          .nullable()
          .optional(),
      }),
    })
    .superRefine((r, ctx) => {
      const org = r.participacionOrganizaciones;
      const alguna =
        org.juntaVecinosOTerritorial ||
        org.clubDeportivoORecreativo ||
        org.organizacionReligiosaOIglesia ||
        org.agrupacionJuvenilAdultoMayorOMujeres ||
        org.otro;
      if (org.noHaParticipado && alguna) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['participacionOrganizaciones', 'noHaParticipado'],
          message: 'Si marca "No ha participado", no seleccione organizaciones.',
        });
      }
      if (!org.noHaParticipado && !alguna) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['participacionOrganizaciones', 'noHaParticipado'],
          message:
            'Marque "No ha participado" o seleccione al menos una organización.',
        });
      }
      if (org.otro && !org.otroDetalle) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['participacionOrganizaciones', 'otroDetalle'],
          message: 'Especifique la otra organización.',
        });
      }
    }),
  firmas: z.object({
    encuestadoRut: z
      .string()
      .trim()
      .min(1, 'El RUT del encuestado/a es obligatorio.')
      .refine(validarRutChileno, 'El RUT del encuestado/a no es válido.')
      .transform(normalizarRut),
    encuestadoNombreCompleto: z
      .string()
      .trim()
      .min(2, 'El nombre completo del encuestado/a es obligatorio.')
      .max(150),
    encuestadoCorreo: z
      .string()
      .trim()
      .max(150)
      .transform((v) => (v === '' ? null : v))
      .refine(
        (v) => v === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        'El correo electrónico del encuestado/a no es válido.'
      )
      .nullable()
      .optional(),
    encuestadoDeclaraJuramento: z.boolean().refine((v) => v === true, {
      message: 'Debe confirmar la declaración jurada y firma del encuestado/a.',
    }),
    encuestadorRut: z
      .string()
      .trim()
      .min(1, 'El RUT del encuestador/a es obligatorio.')
      .refine(validarRutChileno, 'El RUT del encuestador/a no es válido.')
      .transform(normalizarRut),
    encuestadorNombreCompleto: z
      .string()
      .trim()
      .min(2, 'El nombre completo del encuestador/a es obligatorio.')
      .max(150),
    encuestadorFirmaConfirmada: z.boolean().refine((v) => v === true, {
      message: 'Debe confirmar la firma del encuestador/a.',
    }),
  }),
}).superRefine((datos, ctx) => {
  const totalIntegrantes = datos.composicionHogar.integrantes.length;
  const ce = datos.necesidadesEspeciales.cuidadoEspecial;
  const dep = datos.necesidadesEspeciales.dependencias;

  const camposCuidado: Array<[keyof typeof ce, string]> = [
    ['atencionSaludGeneral', 'Atención de salud general'],
    ['apoyoSaludMental', 'Apoyo en salud mental'],
    ['ayudaTecnicaDiscapacidad', 'Ayuda técnica por discapacidad'],
    ['otroCantidad', 'Otro cuidado especial'],
  ];
  for (const [campo, etiqueta] of camposCuidado) {
    const val = Number(ce[campo] ?? 0);
    if (val > totalIntegrantes) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['necesidadesEspeciales', 'cuidadoEspecial', campo],
        message: `${etiqueta} (${val}) no puede superar el total de integrantes (${totalIntegrantes}).`,
      });
    }
  }

  const camposDep: Array<[keyof typeof dep, string]> = [
    ['electroDependencia', 'Electro dependencia'],
    ['oxigenoDependencia', 'Oxígeno dependencia'],
    ['insulinaDependencia', 'Insulina dependencia'],
    ['otroCantidad', 'Otra dependencia'],
  ];
  for (const [campo, etiqueta] of camposDep) {
    const val = Number(dep[campo] ?? 0);
    if (val > totalIntegrantes) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['necesidadesEspeciales', 'dependencias', campo],
        message: `${etiqueta} (${val}) no puede superar el total de integrantes (${totalIntegrantes}).`,
      });
    }
  }
});

/**
 * Convierte coordenadas WGS84 (lat, lng) a proyección UTM WGS84.
 */
export function convertirWgs84AUtm(
  lat: number,
  lng: number
): { huso: string; este: string; norte: string } {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return { huso: '', este: '', norte: '' };
  }

  const a = 6378137.0;
  const f = 1 / 298.257223563;
  const k0 = 0.9996;
  const e2 = 2 * f - f * f;
  const ep2 = e2 / (1 - e2);

  const zona = Math.floor((lng + 180) / 6) + 1;
  const letrasBanda = 'CDEFGHJKLMNPQRSTUVWX';
  const idxBanda = Math.max(
    0,
    Math.min(letrasBanda.length - 1, Math.floor((lat + 80) / 8))
  );
  const letraBanda = lat >= -80 && lat <= 84 ? letrasBanda[idxBanda] : '';

  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;
  const lon0 = (((zona - 1) * 6 - 180 + 3) * Math.PI) / 180;

  const sinLat = Math.sin(latRad);
  const cosLat = Math.cos(latRad);
  const tanLat = Math.tan(latRad);

  const N = a / Math.sqrt(1 - e2 * sinLat * sinLat);
  const T = tanLat * tanLat;
  const C = ep2 * cosLat * cosLat;
  const A = cosLat * (lngRad - lon0);

  const M =
    a *
    ((1 - e2 / 4 - (3 * e2 * e2) / 64 - (5 * e2 * e2 * e2) / 256) * latRad -
      ((3 * e2) / 8 + (3 * e2 * e2) / 32 + (45 * e2 * e2 * e2) / 1024) *
        Math.sin(2 * latRad) +
      ((15 * e2 * e2) / 256 + (45 * e2 * e2 * e2) / 1024) * Math.sin(4 * latRad) -
      ((35 * e2 * e2 * e2) / 3072) * Math.sin(6 * latRad));

  const este =
    k0 *
      N *
      (A +
        ((1 - T + C) * A ** 3) / 6 +
        ((5 - 18 * T + T * T + 72 * C - 58 * ep2) * A ** 5) / 120) +
    500000.0;

  let norte =
    k0 *
    (M +
      N *
        tanLat *
        ((A * A) / 2 +
          ((5 - T + 9 * C + 4 * C * C) * A ** 4) / 24 +
          ((61 - 58 * T + T * T + 600 * C - 330 * ep2) * A ** 6) / 720));

  if (lat < 0) {
    norte += 10000000.0;
  }

  return {
    huso: `${zona}${letraBanda}`,
    este: String(Math.round(este)),
    norte: String(Math.round(norte)),
  };
}

export function mapearNivelDanoViviendaAAfectacionFibe(
  nivel?: string | null
): AfectacionViviendaFibe {
  const norm = (nivel ?? '').trim().toUpperCase();
  if (norm === 'NO_AFECTADA' || norm === 'SIN_DANO') return 'NO_AFECTADA';
  if (norm === 'LEVE' || norm === 'POCO_AFECTADA') return 'POCO_AFECTADA';
  if (norm === 'MODERADO' || norm === 'MEDIANAMENTE_AFECTADA') return 'MEDIANAMENTE_AFECTADA';
  if (norm === 'MAYOR_NO_HABITABLE' || norm === 'GRAVE_INHABITABLE' || norm === 'MUY_AFECTADA') {
    return 'MUY_AFECTADA';
  }
  if (norm === 'DESTRUCCION_TOTAL' || norm === 'DESTRUIDA') return 'DESTRUIDA';
  return 'POCO_AFECTADA';
}

export function mapearAfectacionFibeANivelDanoVivienda(
  afectacion: AfectacionViviendaFibe
): NivelDanoViviendaFibe {
  switch (afectacion) {
    case 'NO_AFECTADA':
      return 'NO_AFECTADA';
    case 'POCO_AFECTADA':
      return 'LEVE';
    case 'MEDIANAMENTE_AFECTADA':
      return 'MODERADO';
    case 'MUY_AFECTADA':
      return 'MAYOR_NO_HABITABLE';
    case 'DESTRUIDA':
      return 'DESTRUCCION_TOTAL';
  }
}

function separarCalleYNumero(direccionTexto?: string | null): { calle: string; numero: string } {
  const raw = (direccionTexto ?? '').trim();
  if (!raw) return { calle: '', numero: 'S/N' };
  const partePrincipal = raw.split(',')[0]?.trim() || raw;
  const match = partePrincipal.match(/^(.*?)\s+(\d+[A-Za-z0-9/-]*)$/);
  if (match && match[1]) {
    return { calle: match[1].trim(), numero: match[2]!.trim() };
  }
  return { calle: partePrincipal, numero: 'S/N' };
}

function dividirNombreCompleto(nombre?: string | null): {
  nombres: string;
  primerApellido: string;
  segundoApellido: string;
} {
  const partes = (nombre ?? '').trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) {
    return { nombres: '', primerApellido: '', segundoApellido: '' };
  }
  if (partes.length === 1) {
    return { nombres: partes[0]!, primerApellido: '', segundoApellido: '' };
  }
  if (partes.length === 2) {
    return { nombres: partes[0]!, primerApellido: partes[1]!, segundoApellido: '' };
  }
  return {
    nombres: partes.slice(0, -2).join(' '),
    primerApellido: partes[partes.length - 2]!,
    segundoApellido: partes[partes.length - 1]!,
  };
}

export function construirDatosFibeIniciales(
  evento: EventoAsistenciaSocialItem,
  usuarioSesion?: { rut?: string | null; nombre?: string | null } | null
): DatosFichaFibe {
  if (evento.datosFibe) {
    return {
      ...evento.datosFibe,
      encabezado: { ...evento.datosFibe.encabezado },
      direccionHogar: { ...evento.datosFibe.direccionHogar },
      composicionHogar: {
        ...evento.datosFibe.composicionHogar,
        integrantes: evento.datosFibe.composicionHogar.integrantes.map((i) => ({ ...i })),
      },
      necesidadesEspeciales: {
        cuidadoEspecial: { ...evento.datosFibe.necesidadesEspeciales.cuidadoEspecial },
        dependencias: { ...evento.datosFibe.necesidadesEspeciales.dependencias },
        necesidadesBasicasPrioritarias:
          evento.datosFibe.necesidadesEspeciales.necesidadesBasicasPrioritarias.map((n) => ({
            ...n,
          })),
      },
      informacionVivienda: {
        ...evento.datosFibe.informacionVivienda,
        perdidaServicios: { ...evento.datosFibe.informacionVivienda.perdidaServicios },
      },
      apreciacionDano: { ...evento.datosFibe.apreciacionDano },
      redesParticipacion: {
        ...evento.datosFibe.redesParticipacion,
        tiposAyuda: [...evento.datosFibe.redesParticipacion.tiposAyuda],
        participacionOrganizaciones: {
          ...evento.datosFibe.redesParticipacion.participacionOrganizaciones,
        },
      },
      firmas: { ...evento.datosFibe.firmas },
    };
  }

  const hoy = new Date().toISOString().slice(0, 10);
  const fechaEvento = evento.creadoEn ? evento.creadoEn.slice(0, 10) : hoy;
  const { calle, numero } = separarCalleYNumero(evento.direccionTexto);
  const utm = convertirWgs84AUtm(Number(evento.latitud), Number(evento.longitud));
  const nombreJefe = dividirNombreCompleto(evento.contactoNombre);

  const familiasPrevias = evento.detallesEvaluacion?.familias ?? [];
  const integrantesPrevios = familiasPrevias.flatMap((f) => f.integrantes ?? []);
  const cantidadObjetivo = Math.max(
    1,
    integrantesPrevios.length > 0 ? integrantesPrevios.length : evento.personasAfectadas || 1
  );

  const integrantesIniciales: IntegranteFibeDTO[] = Array.from(
    { length: cantidadObjetivo },
    (_, idx) => {
      const prev = integrantesPrevios[idx];
      const esJefe = idx === 0;
      return {
        ...(prev?.id ? { id: prev.id } : {}),
        numero: idx + 1,
        documentoIdentidad: esJefe ? evento.contactoRut ?? '' : '',
        nombres: esJefe ? nombreJefe.nombres : '',
        primerApellido: esJefe ? nombreJefe.primerApellido : '',
        segundoApellido: esJefe ? nombreJefe.segundoApellido : '',
        nacionalidad: 'CH',
        genero: prev ? (prev.sexo === 'H' ? 'M' : 'F') : 'F',
        edad: prev ? prev.edad : 30,
        estudia: prev ? prev.edad < 18 : false,
        trabaja: prev ? prev.edad >= 18 && prev.edad < 65 : esJefe,
        perdidaTrabajo: false,
        rubro: '1',
        discapacidad: false,
        dependencia: false,
        parentesco: esJefe ? 'Jefatura hogar' : 'Hijo/a',
        ...(prev?.clasificacionSenapred
          ? { clasificacionSenapred: prev.clasificacionSenapred }
          : {}),
      };
    }
  );

  const afectacionVivienda = mapearNivelDanoViviendaAAfectacionFibe(
    evento.nivelDanoVivienda ?? evento.detallesEvaluacion?.nivelCompromisoVivienda
  );

  return {
    encabezado: {
      nombreEmergencia: evento.descripcion?.slice(0, 120) || '',
      fechaEvento,
      fechaEncuestaje: hoy,
      fechaDigitacion: hoy,
    },
    direccionHogar: {
      region: 'Región de Los Ríos',
      comuna: 'Valdivia',
      ciudadLocalidad: 'Valdivia',
      poblacionSectorVilla: evento.cuadranteNombre ?? '',
      unidadVecinal: '',
      calle,
      numero,
      departamento: '',
      block: '',
      telefono1: evento.contactoTelefono ?? '',
      telefono2: '',
      utmHuso: utm.huso,
      utmEste: utm.este,
      utmNorte: utm.norte,
      zona: 'URBANA',
    },
    composicionHogar: {
      integrantes: integrantesIniciales,
      numeroEmbarazadas: 0,
      numeroEnfermosCronicos: 0,
      observaciones: evento.observacionesFibe ?? '',
    },
    necesidadesEspeciales: {
      cuidadoEspecial: {
        noSeRequiere: true,
        atencionSaludGeneral: 0,
        apoyoSaludMental: 0,
        ayudaTecnicaDiscapacidad: 0,
        otroCantidad: 0,
        otroDetalle: '',
      },
      dependencias: {
        noPresenta: true,
        electroDependencia: 0,
        oxigenoDependencia: 0,
        insulinaDependencia: 0,
        otroCantidad: 0,
        otroDetalle: '',
      },
      necesidadesBasicasPrioritarias: [],
    },
    informacionVivienda: {
      tipoVivienda: 'CASA',
      tipoViviendaOtro: '',
      tieneSeguroHogar: false,
      masDeUnaViviendaEnSitio: false,
      ocupacionSitio: 'PROPIO',
      ocupacionSitioOtro: '',
      perdidaServicios: {
        aguaPotable: false,
        electricidad: false,
        alcantarillado: false,
        gas: false,
      },
      dondeDuermeActualmente: 'DOMICILIO',
    },
    apreciacionDano: {
      afectacionEnseres: 'NO_AFECTADOS',
      afectacionVivienda,
      danoSignificativoVivienda:
        afectacionVivienda === 'MUY_AFECTADA' || afectacionVivienda === 'DESTRUIDA',
      viviendaPuedeSerHabitada:
        afectacionVivienda !== 'MUY_AFECTADA' && afectacionVivienda !== 'DESTRUIDA',
    },
    redesParticipacion: {
      puedeRecibirAyudaCortoPlazo: false,
      tiposAyuda: [],
      participacionOrganizaciones: {
        noHaParticipado: true,
        juntaVecinosOTerritorial: false,
        clubDeportivoORecreativo: false,
        organizacionReligiosaOIglesia: false,
        agrupacionJuvenilAdultoMayorOMujeres: false,
        otro: false,
        otroDetalle: '',
      },
    },
    firmas: {
      encuestadoRut: evento.contactoRut ?? '',
      encuestadoNombreCompleto: evento.contactoNombre ?? '',
      encuestadoCorreo: '',
      encuestadoDeclaraJuramento: false,
      encuestadorRut: usuarioSesion?.rut ?? '',
      encuestadorNombreCompleto:
        usuarioSesion?.nombre ?? evento.asistenteSocialNombre ?? '',
      encuestadorFirmaConfirmada: false,
    },
  };
}
