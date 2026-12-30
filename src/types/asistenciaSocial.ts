import { z } from 'zod';
import { validarRutChileno } from '@/lib/validations/rut';
import { validarTelefonoChileno } from '@/lib/validations/telefono';
import { datosFichaFibeSchema, type DatosFichaFibe } from '@/types/fibe';

export type PrioridadEventoSocial = 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA';

export type EstadoEventoSocial =
  | 'PENDIENTE'
  | 'ASIGNADO'
  | 'EN_EVALUACION_FIBE'
  | 'FINALIZADO'
  | 'DESCARTADO';

export type TipoAfectacionSocial =
  | 'VIVIENDA_ANEGADA'
  | 'DANO_ESTRUCTURAL'
  | 'AISLAMIENTO_HOGAR'
  | 'INCENDIO_HABITACIONAL'
  | 'REMOCION_MASA'
  | 'OTRO_EXCEPCIONAL';

export type NivelCompromisoViviendaSocial =
  | 'SIN_DANO'
  | 'LEVE'
  | 'MODERADO'
  | 'GRAVE_INHABITABLE';

export interface NivelCompromisoOption {
  value: NivelCompromisoViviendaSocial;
  label: string;
}

export const NIVELES_COMPROMISO_VIVIENDA: NivelCompromisoOption[] = [
  { value: 'SIN_DANO', label: 'Sin daño estructural' },
  { value: 'LEVE', label: 'Daño leve (habitable)' },
  { value: 'MODERADO', label: 'Daño moderado (afectación parcial)' },
  { value: 'GRAVE_INHABITABLE', label: 'Daño grave / Inhabitable' },
];

export type NivelDanoViviendaFibe =
  | 'NO_AFECTADA'
  | 'LEVE'
  | 'MODERADO'
  | 'MAYOR_NO_HABITABLE'
  | 'DESTRUCCION_TOTAL';

export interface NivelDanoViviendaFibeOption {
  value: NivelDanoViviendaFibe;
  label: string;
}

export const NIVELES_DANO_VIVIENDA_FIBE: NivelDanoViviendaFibeOption[] = [
  { value: 'NO_AFECTADA', label: 'No afectada' },
  { value: 'LEVE', label: 'Leve' },
  { value: 'MODERADO', label: 'Moderado' },
  { value: 'MAYOR_NO_HABITABLE', label: 'Mayor no habitable' },
  { value: 'DESTRUCCION_TOTAL', label: 'Destrucción total' },
];

/**
 * Mapea un nivel de daño preliminar o histórico al catálogo oficial FIBE (CA-2).
 */
export function mapearNivelDanoPreliminarAFibe(
  nivel?: string | null
): NivelDanoViviendaFibe | '' {
  if (!nivel) return '';
  const norm = nivel.trim().toUpperCase();
  if (norm === 'NO_AFECTADA' || norm === 'SIN_DANO') return 'NO_AFECTADA';
  if (norm === 'LEVE') return 'LEVE';
  if (norm === 'MODERADO') return 'MODERADO';
  if (norm === 'MAYOR_NO_HABITABLE' || norm === 'GRAVE_INHABITABLE') {
    return 'MAYOR_NO_HABITABLE';
  }
  if (norm === 'DESTRUCCION_TOTAL') return 'DESTRUCCION_TOTAL';
  return '';
}

export type SexoPersonaSocial = 'H' | 'M';

export type ClasificacionAfectacionPersonaSenapred =
  | 'AFECTADAS'
  | 'AISLADAS'
  | 'ALBERGADAS'
  | 'DAMNIFICADAS'
  | 'DAMNIFICADAS_LABORALES'
  | 'DESAPARECIDAS'
  | 'EVACUADAS'
  | 'EXTRAVIADAS'
  | 'FALLECIDAS'
  | 'LESIONADAS';

export const OPCIONES_CLASIFICACION_SENAPRED: ReadonlyArray<{
  value: ClasificacionAfectacionPersonaSenapred;
  label: string;
}> = [
  { value: 'AFECTADAS', label: 'Afectadas' },
  { value: 'DAMNIFICADAS', label: 'Damnificadas' },
  { value: 'ALBERGADAS', label: 'Albergadas' },
  { value: 'EVACUADAS', label: 'Evacuadas' },
  { value: 'AISLADAS', label: 'Aisladas' },
  { value: 'DAMNIFICADAS_LABORALES', label: 'Damnificadas laborales' },
  { value: 'LESIONADAS', label: 'Lesionadas' },
  { value: 'DESAPARECIDAS', label: 'Desaparecidas' },
  { value: 'EXTRAVIADAS', label: 'Extraviadas' },
  { value: 'FALLECIDAS', label: 'Fallecidas' },
];

export interface IntegranteFamiliaSocialDTO {
  id?: string;
  sexo: SexoPersonaSocial;
  edad: number;
  clasificacionSenapred?: ClasificacionAfectacionPersonaSenapred;
}

export const integranteFamiliaSocialSchema = z.object({
  id: z.string().trim().max(100).optional(),
  sexo: z.enum(['H', 'M']),
  edad: z.number().int().min(0, 'Mínimo 0').max(120, 'Máximo 120'),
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
});

export function resumirIntegrantesSocial(integrantes?: IntegranteFamiliaSocialDTO[] | null) {
  const lista = Array.isArray(integrantes) ? integrantes : [];
  let ninos = 0;
  let adultosMayores = 0;
  let adultasH = 0;
  let adultasM = 0;
  let nnaH = 0;
  let nnaM = 0;

  for (const item of lista) {
    if (item.edad < 18) {
      ninos += 1;
      if (item.sexo === 'H') nnaH += 1;
      else nnaM += 1;
    } else {
      if (item.edad >= 65) adultosMayores += 1;
      if (item.sexo === 'H') adultasH += 1;
      else adultasM += 1;
    }
  }

  return {
    total: lista.length,
    ninos,
    adultosMayores,
    adultasH,
    adultasM,
    nnaH,
    nnaM,
  };
}

export const MAX_INTEGRANTES_SOCIAL_SINCRONIZADOS = 500;

export function crearIntegranteSocialPorDefecto(
  edad = 30,
  prefijo = 'int'
): IntegranteFamiliaSocialDTO {
  return {
    id: `${prefijo}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sexo: 'H',
    edad,
  };
}

function materializarIntegrantesSociales(
  total: number,
  cantidadNinos: number,
  cantidadAdultosMayores: number
): IntegranteFamiliaSocialDTO[] {
  const limite = Math.max(
    0,
    Math.min(MAX_INTEGRANTES_SOCIAL_SINCRONIZADOS, Math.trunc(total))
  );
  const ninos = Math.max(0, Math.min(limite, Math.trunc(cantidadNinos)));
  const mayores = Math.max(
    0,
    Math.min(limite - ninos, Math.trunc(cantidadAdultosMayores))
  );
  const adultos = Math.max(0, limite - ninos - mayores);

  const lista: IntegranteFamiliaSocialDTO[] = [];
  for (let i = 0; i < adultos; i++) lista.push(crearIntegranteSocialPorDefecto(30));
  for (let i = 0; i < ninos; i++) lista.push(crearIntegranteSocialPorDefecto(10));
  for (let i = 0; i < mayores; i++) lista.push(crearIntegranteSocialPorDefecto(70));
  return lista;
}

export function ajustarListaIntegrantesSocialPorCantidad(
  integrantesActuales: IntegranteFamiliaSocialDTO[] | undefined | null,
  nuevaCantidad: number,
  prefijo = 'int'
): IntegranteFamiliaSocialDTO[] {
  const objetivo = Math.max(
    0,
    Math.min(MAX_INTEGRANTES_SOCIAL_SINCRONIZADOS, Math.trunc(nuevaCantidad))
  );
  const base = Array.isArray(integrantesActuales)
    ? integrantesActuales.map((item) => ({ ...item }))
    : [];

  while (base.length < objetivo) {
    base.push(crearIntegranteSocialPorDefecto(30, prefijo));
  }

  while (base.length > objetivo) {
    let idxEliminar = -1;
    for (let i = base.length - 1; i >= 0; i--) {
      const edad = base[i]?.edad ?? 30;
      if (edad >= 18 && edad < 65) {
        idxEliminar = i;
        break;
      }
    }
    if (idxEliminar === -1) {
      idxEliminar = base.length - 1;
    }
    base.splice(idxEliminar, 1);
  }

  return base;
}

export function sincronizarIntegrantesSocialPorTotal(
  fam: Pick<
    FamiliaAfectadaSocialDTO,
    'integrantes' | 'nucleoFamiliarTotal' | 'cantidadNinos' | 'cantidadAdultosMayores'
  >,
  nuevoTotal: number
): Pick<
  FamiliaAfectadaSocialDTO,
  'integrantes' | 'nucleoFamiliarTotal' | 'cantidadNinos' | 'cantidadAdultosMayores'
> {
  const totalEntero = Math.max(0, Math.trunc(nuevoTotal));
  const objetivo = Math.min(MAX_INTEGRANTES_SOCIAL_SINCRONIZADOS, totalEntero);

  if (objetivo === 0) {
    return {
      integrantes: [],
      nucleoFamiliarTotal: 0,
      cantidadNinos: 0,
      cantidadAdultosMayores: 0,
    };
  }

  const semilla =
    Array.isArray(fam.integrantes) && fam.integrantes.length > 0
      ? fam.integrantes
      : materializarIntegrantesSociales(
          Math.min(Math.max(0, fam.nucleoFamiliarTotal), objetivo),
          fam.cantidadNinos ?? 0,
          fam.cantidadAdultosMayores ?? 0
        );

  const ajustados = ajustarListaIntegrantesSocialPorCantidad(semilla, objetivo);
  const resumen = resumirIntegrantesSocial(ajustados);

  return {
    integrantes: ajustados,
    nucleoFamiliarTotal: totalEntero,
    cantidadNinos: resumen.ninos,
    cantidadAdultosMayores: resumen.adultosMayores,
  };
}

export function sincronizarIntegrantesSocialPorEtario(
  fam: Pick<
    FamiliaAfectadaSocialDTO,
    'integrantes' | 'nucleoFamiliarTotal' | 'cantidadNinos' | 'cantidadAdultosMayores'
  >,
  campo: 'cantidadNinos' | 'cantidadAdultosMayores',
  nuevoValor: number
): Partial<FamiliaAfectadaSocialDTO> {
  const valorEntero = Math.max(0, Math.trunc(nuevoValor));
  if (fam.nucleoFamiliarTotal <= 0) {
    return { [campo]: valorEntero };
  }

  const base =
    Array.isArray(fam.integrantes) && fam.integrantes.length > 0
      ? fam.integrantes.map((item) => ({ ...item }))
      : materializarIntegrantesSociales(
          fam.nucleoFamiliarTotal,
          fam.cantidadNinos ?? 0,
          fam.cantidadAdultosMayores ?? 0
        );

  const esNinos = campo === 'cantidadNinos';
  const actualesEnGrupo = base.filter((item) =>
    esNinos ? item.edad < 18 : item.edad >= 65
  ).length;
  const diff = valorEntero - actualesEnGrupo;

  if (diff > 0) {
    let pendientes = diff;
    for (let i = base.length - 1; i >= 0 && pendientes > 0; i--) {
      const edad = base[i]?.edad ?? 30;
      if (edad >= 18 && edad < 65) {
        base[i] = { ...base[i]!, edad: esNinos ? 10 : 70 };
        pendientes -= 1;
      }
    }
  } else if (diff < 0) {
    let pendientes = Math.abs(diff);
    for (let i = base.length - 1; i >= 0 && pendientes > 0; i--) {
      const edad = base[i]?.edad ?? 30;
      const pertenece = esNinos ? edad < 18 : edad >= 65;
      if (pertenece) {
        base[i] = { ...base[i]!, edad: 30 };
        pendientes -= 1;
      }
    }
  }

  return {
    integrantes: base,
    [campo]: valorEntero,
  };
}

export interface FamiliaAfectadaSocialDTO {
  id?: string;
  referencia?: string;
  nucleoFamiliarTotal: number;
  cantidadNinos?: number;
  cantidadAdultosMayores?: number;
  personasDiscapacitadas?: number;
  personasElectrodependientes?: number;
  mascotasAfectadas?: number;
  nivelCompromisoVivienda?: NivelCompromisoViviendaSocial | null;
  contactoNombre?: string | null;
  contactoTelefono?: string | null;
  contactoRut?: string | null;
  integrantes?: IntegranteFamiliaSocialDTO[];
}

export interface DetallesEvaluacionSocialDTO {
  familias?: FamiliaAfectadaSocialDTO[];
  nucleoFamiliarTotal?: number;
  familiasAfectadas?: number;
  cantidadNinos?: number;
  cantidadAdultosMayores?: number;
  personasDiscapacitadas?: number;
  personasElectrodependientes?: number;
  mascotasAfectadas?: number;
  nivelCompromisoVivienda?: NivelCompromisoViviendaSocial | null;
  danosEstimados?: string | null;
}

export interface TipoAfectacionOption {
  value: TipoAfectacionSocial;
  label: string;
  descripcion: string;
}

export const TIPOS_AFECTACION_SOCIAL: TipoAfectacionOption[] = [
  {
    value: 'VIVIENDA_ANEGADA',
    label: 'Anegamiento de Vivienda',
    descripcion: 'Ingreso o saturación severa de agua en el patio o habitaciones por napas o desborde',
  },
  {
    value: 'DANO_ESTRUCTURAL',
    label: 'Daño Estructural / Techumbre',
    descripcion: 'Desprendimiento de cubierta, colapso de muros o daño severo en la estructura',
  },
  {
    value: 'AISLAMIENTO_HOGAR',
    label: 'Aislamiento de Hogar / Inaccesibilidad',
    descripcion: 'Pérdida de conectividad vial o corte de accesos peatonales al inmueble',
  },
  {
    value: 'INCENDIO_HABITACIONAL',
    label: 'Pérdida Habitacional por Fuego',
    descripcion: 'Afectación grave o total de enseres y vivienda por siniestro ígneo',
  },
  {
    value: 'REMOCION_MASA',
    label: 'Derrumbe o Remoción en Masa',
    descripcion: 'Deslizamiento de tierra, socavón o riesgo inminente de ladera sobre la vivienda',
  },
  {
    value: 'OTRO_EXCEPCIONAL',
    label: 'Otro Caso Excepcional',
    descripcion: 'Situación de vulnerabilidad social de emergencia que no clasifica en las categorías anteriores',
  },
];

export interface CrearEventoAsistenciaSocialDTO {
  descripcion: string;
  tipoAfectacion: TipoAfectacionSocial | string;
  direccionTexto: string;
  latitud: number;
  longitud: number;
  personasAfectadas?: number;
  familiasAfectadas?: number;
  prioridad?: PrioridadEventoSocial;
  contactoNombre?: string | null;
  contactoTelefono?: string | null;
  contactoRut?: string | null;
  cuadranteId?: string | null;
  incidenteId?: string | null;
  asistenteSocialId?: string | null;
  detallesEvaluacion?: DetallesEvaluacionSocialDTO | null;
  eventoAtpId?: string | null;
}

export interface EventoAsistenciaSocialItem {
  id: string;
  codigo: string;
  descripcion: string;
  tipoAfectacion: string;
  personasAfectadas: number;
  familiasAfectadas: number;
  direccionTexto: string;
  latitud: number;
  longitud: number;
  prioridad: PrioridadEventoSocial;
  estado: EstadoEventoSocial;
  fechaCierre?: string | null;
  observacionesCierre?: string | null;
  contactoNombre: string | null;
  contactoTelefono: string | null;
  contactoRut: string | null;
  cuadranteId: string | null;
  cuadranteNombre: string | null;
  incidenteId: string | null;
  eventoAtpId: string | null;
  asistenteSocialId: string | null;
  asistenteSocialNombre: string | null;
  detallesEvaluacion?: DetallesEvaluacionSocialDTO | null;
  datosFibe?: DatosFichaFibe | null;
  folioFibe?: string | null;
  nivelDanoVivienda?: NivelDanoViviendaFibe | NivelCompromisoViviendaSocial | null;
  observacionesFibe?: string | null;
  fibeRegistradaEn?: string | null;
  fibeRegistradaPorId?: string | null;
  creadoPor: {
    id: string;
    nombre: string;
  };
  asignadoPor?: {
    id: string;
    nombre: string;
  } | null;
  asignadoEn?: string | null;
  creadoEn: string;
  actualizadoEn: string;
}

export interface ListarEventosAsistenciaSocialResponse {
  data: EventoAsistenciaSocialItem[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}

export type CampoOrdenAsistenciaSocial =
  | 'codigo'
  | 'prioridad'
  | 'personasAfectadas'
  | 'estado'
  | 'creadoEn';

export interface FiltrosEventosAsistenciaSocialState {
  pagina: number;
  limite: number;
  busqueda?: string;
  cuadranteId?: string;
  prioridad?: PrioridadEventoSocial;
  estado?: EstadoEventoSocial;
  incidenteId?: string;
  eventoAtpId?: string;
  ordenarPor?: CampoOrdenAsistenciaSocial;
  orden?: 'asc' | 'desc';
}

export function validarRutChilenoSocial(rut: string): boolean {
  return validarRutChileno(rut);
}

export const familiaAfectadaSocialSchema = z
  .object({
    id: z.string().optional(),
    referencia: z.string().trim().max(120, 'Máximo 120 caracteres.').optional(),
    nucleoFamiliarTotal: z
      .number()
      .int('Debe ser un número entero.')
      .min(1, 'Cada familia debe registrar al menos 1 integrante.'),
    cantidadNinos: z.number().int().min(0, 'No puede ser negativo.').default(0),
    cantidadAdultosMayores: z.number().int().min(0, 'No puede ser negativo.').default(0),
    personasDiscapacitadas: z.number().int().min(0, 'No puede ser negativo.').default(0),
    personasElectrodependientes: z.number().int().min(0, 'No puede ser negativo.').default(0),
    mascotasAfectadas: z.number().int().min(0, 'No puede ser negativo.').default(0),
    nivelCompromisoVivienda: z.string().optional(),
    contactoNombre: z.string().trim().max(150, 'Máximo 150 caracteres.').nullable().optional(),
    contactoTelefono: z.string().trim().max(50, 'Máximo 50 caracteres.').nullable().optional(),
    contactoRut: z.string().trim().max(20, 'Máximo 20 caracteres.').nullable().optional(),
    integrantes: z.array(integranteFamiliaSocialSchema).max(500).optional(),
  })
  .superRefine((f, ctx) => {
    const total = f.nucleoFamiliarTotal;
    if ((f.cantidadNinos ?? 0) + (f.cantidadAdultosMayores ?? 0) > total) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['cantidadNinos'],
        message:
          'La suma de niños y adultos mayores no puede superar el total de integrantes del hogar.',
      });
    }
    if ((f.personasDiscapacitadas ?? 0) > total) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['personasDiscapacitadas'],
        message:
          'La cantidad de personas con discapacidad no puede superar el total de integrantes del hogar.',
      });
    }
    if ((f.personasElectrodependientes ?? 0) > total) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['personasElectrodependientes'],
        message:
          'La cantidad de personas electrodependientes no puede superar el total de integrantes del hogar.',
      });
    }
    if (f.contactoRut && f.contactoRut.trim().length > 0 && !validarRutChileno(f.contactoRut)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['contactoRut'],
        message: 'El RUT preliminar ingresado no es válido.',
      });
    }
    if (
      f.contactoTelefono &&
      f.contactoTelefono.trim().length > 0 &&
      !validarTelefonoChileno(f.contactoTelefono)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['contactoTelefono'],
        message: 'El teléfono preliminar debe ser un número chileno válido.',
      });
    }
  });

export const detallesEvaluacionSocialSchema = z.object({
  familias: z.array(familiaAfectadaSocialSchema).optional(),
  nucleoFamiliarTotal: z.number().int().min(0).optional(),
  familiasAfectadas: z.number().int().min(0).optional(),
  cantidadNinos: z.number().int().min(0).optional(),
  cantidadAdultosMayores: z.number().int().min(0).optional(),
  personasDiscapacitadas: z.number().int().min(0).optional(),
  personasElectrodependientes: z.number().int().min(0).optional(),
  mascotasAfectadas: z.number().int().min(0).optional(),
  nivelCompromisoVivienda: z.string().nullable().optional(),
  danosEstimados: z.string().trim().max(500).nullable().optional(),
});

export const crearEventoAsistenciaSocialSchema = z.object({
  descripcion: z
    .string()
    .trim()
    .min(5, 'La descripción debe tener al menos 5 caracteres.'),
  tipoAfectacion: z
    .string()
    .min(1, 'Debe seleccionar un tipo de afectación.'),
  direccionTexto: z
    .string()
    .trim()
    .min(3, 'La dirección debe tener al menos 3 caracteres.'),
  latitud: z
    .number({ message: 'Debe fijar la ubicación en el mapa o ingresar una dirección.' })
    .min(-90, 'Latitud inválida.')
    .max(90, 'Latitud inválida.'),
  longitud: z
    .number({ message: 'Debe fijar la ubicación en el mapa o ingresar una dirección.' })
    .min(-180, 'Longitud inválida.')
    .max(180, 'Longitud inválida.'),
  personasAfectadas: z
    .number()
    .int('Debe ser un número entero.')
    .min(0, 'Las personas afectadas no pueden ser negativas.')
    .default(0),
  familiasAfectadas: z
    .number()
    .int('Debe ser un número entero.')
    .min(0, 'Las familias afectadas no pueden ser negativas.')
    .default(0),
  prioridad: z.enum(['BAJA', 'MEDIA', 'ALTA', 'CRITICA'], {
    message: 'Debe seleccionar una prioridad de atención.',
  }),
  contactoNombre: z.string().trim().nullable().optional(),
  contactoTelefono: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine(
      (val) => !val || val.trim() === '' || validarTelefonoChileno(val),
      { message: 'El teléfono debe ser un número chileno válido (ej. +56912345678).' }
    ),
  contactoRut: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine(
      (val) => !val || val.trim() === '' || validarRutChileno(val),
      { message: 'El RUT ingresado no es válido según Módulo 11.' }
    ),
  cuadranteId: z.string().nullable().optional(),
  incidenteId: z.string().trim().nullable().optional(),
  asistenteSocialId: z.string().trim().nullable().optional(),
  detallesEvaluacion: detallesEvaluacionSocialSchema.nullable().optional(),
});

export type CrearEventoAsistenciaSocialFormInput = z.infer<typeof crearEventoAsistenciaSocialSchema>;

export interface AsignarAsistenteSocialDTO {
  asistenteSocialId: string;
}

export const asignarAsistenteSocialSchema = z.object({
  asistenteSocialId: z
    .string({ message: 'Debe seleccionar un asistente social disponible.' })
    .trim()
    .min(1, 'Debe seleccionar un asistente social disponible.'),
});

export type AsignarAsistenteSocialFormInput = z.infer<typeof asignarAsistenteSocialSchema>;

export interface ResumenAsistenciaSocialIncidente {
  id: string;
  codigo: string;
  estado: EstadoEventoSocial | string;
  asistenteSocialId?: string | null;
  asistenteSocialNombre?: string | null;
  asignadoEn?: string | null;
  creadoEn?: string | null;
  actualizadoEn?: string | null;
}

export interface DerivarAsistenciaSocialDTO {
  incidenteId: string;
  asistenteSocialId: string;
  observaciones?: string | null;
}

export interface DerivarAsistenciaSocialResponse {
  evento: EventoAsistenciaSocialItem;
  accion: 'CREADO' | 'ACTUALIZADO';
  hitoRegistrado?: {
    id?: string;
    hito: string;
    descripcion: string;
    creadoEn?: string;
  } | null;
}

export const derivarAsistenciaSocialSchema = z.object({
  incidenteId: z
    .string({ message: 'Identificador de incidente no válido.' })
    .trim()
    .min(1, 'Identificador de incidente no válido.'),
  asistenteSocialId: z
    .string({ message: 'Debe seleccionar un asistente social disponible.' })
    .trim()
    .min(1, 'Debe seleccionar un asistente social disponible.'),
  observaciones: z
    .string()
    .trim()
    .max(1000, 'Las observaciones no pueden superar los 1000 caracteres.')
    .optional()
    .or(z.literal('')),
});

export type DerivarAsistenciaSocialFormInput = z.infer<typeof derivarAsistenciaSocialSchema>;

export interface FamiliaFibeIntegrantesDTO {
  id?: string;
  referencia?: string;
  integrantes: IntegranteFamiliaSocialDTO[];
}

export const familiaFibeIntegrantesSchema = z.object({
  id: z.string().trim().max(100).optional(),
  referencia: z.string().trim().max(120).optional(),
  integrantes: z.array(integranteFamiliaSocialSchema).max(500),
});

export interface RegistrarFichaFibeDTO {
  folioFibe: string;
  personasAfectadas?: number;
  nivelDanoVivienda?: NivelDanoViviendaFibe;
  observacionesSociales?: string | null;
  integrantes?: IntegranteFamiliaSocialDTO[];
  familias?: FamiliaFibeIntegrantesDTO[];
  datosFibe?: DatosFichaFibe | null;
}

export const FOLIO_FIBE_REGEX = /^(?=.*[A-Za-z0-9])[A-Za-z0-9.-]+$/;

export const registrarFichaFibeSchema = z
  .object({
    folioFibe: z
      .string({ message: 'El folio oficial de la Ficha FIBE es obligatorio.' })
      .trim()
      .min(1, 'El folio oficial de la Ficha FIBE es obligatorio.')
      .max(50, 'El folio FIBE no puede superar los 50 caracteres.')
      .regex(
        FOLIO_FIBE_REGEX,
        'El folio FIBE solo puede contener letras, números, puntos y guiones (al menos un carácter alfanumérico, sin espacios).'
      )
      .transform((val) => val.toUpperCase()),
    personasAfectadas: z
      .number({ message: 'Debe ingresar un número entero válido.' })
      .int('Debe ser un número entero.')
      .min(1, 'La cantidad de integrantes evaluados debe ser al menos 1.')
      .max(5000, 'La cantidad de integrantes evaluados no puede superar 5000.')
      .optional(),
    nivelDanoVivienda: z
      .enum(['NO_AFECTADA', 'LEVE', 'MODERADO', 'MAYOR_NO_HABITABLE', 'DESTRUCCION_TOTAL'], {
        message: 'Debe seleccionar un nivel de daño en vivienda válido.',
      })
      .optional(),
    observacionesSociales: z
      .string()
      .trim()
      .max(2000, 'Las observaciones sociales no pueden superar los 2000 caracteres.')
      .nullable()
      .optional(),
    integrantes: z.array(integranteFamiliaSocialSchema).max(500).optional(),
    familias: z.array(familiaFibeIntegrantesSchema).max(50).optional(),
    datosFibe: datosFichaFibeSchema.nullable().optional(),
  })
  .superRefine((datos, ctx) => {
    if (datos.familias !== undefined) {
      const total = datos.familias.reduce((acc, fam) => acc + fam.integrantes.length, 0);
      if (total > 500) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['familias'],
          message: 'El total acumulado de integrantes entre familias no puede superar 500.',
        });
      }
      if (
        datos.personasAfectadas !== undefined &&
        total > 0 &&
        datos.personasAfectadas !== total
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['personasAfectadas'],
          message:
            'La cantidad de integrantes evaluados debe coincidir con la suma de integrantes de las familias.',
        });
      }
    }
    if (
      datos.integrantes !== undefined &&
      datos.integrantes.length > 0 &&
      datos.personasAfectadas !== undefined &&
      datos.personasAfectadas < datos.integrantes.length
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['personasAfectadas'],
        message:
          'La cantidad de integrantes evaluados no puede ser menor al desglose de integrantes.',
      });
    }
  });

export type RegistrarFichaFibeFormInput = z.infer<typeof registrarFichaFibeSchema>;
