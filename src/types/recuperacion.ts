import type { paths } from '@/types/api-generated';
import type { EstadoPatrullaEnum } from '@/types/patrullas';

/**
 * Tipos TypeScript para el flujo de Creación de Eventos de Recuperación (HU-29).
 * Conforme a la especificación OpenAPI de sgrai-api y HANDOVER_HU29_CREAR_EVENTO_RECUPERACION_FRONTEND.md.
 */

export type PrioridadRecuperacion = 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA';

export type EstadoRecuperacion = 'PLANIFICADA' | 'EN_EJECUCION' | 'COMPLETADA' | 'CANCELADA';

export interface ItemRecursoSolicitado {
  recursoId: string; // UUID
  cantidad: number;  // Entero > 0
}

export interface CrearEventoRecuperacionInput {
  nombre: string;
  descripcion?: string | null;
  sector: string;
  direccionTexto?: string | null;
  prioridad?: PrioridadRecuperacion;
  contactoNombre?: string | null;
  contactoTelefono?: string | null;
  latitud: number;
  longitud: number;
  delegacionId?: string | null;
  patrullaId: string;
  familiasAfectadas?: number;
  recursos: ItemRecursoSolicitado[];
  eventoAtpId?: string | null;
}

export interface RecursoAsignadoItem {
  recursoId: string;
  nombre: string;
  esIndividual?: boolean;
  cantidadAsignada: number;
  cantidadConsumida?: number | null;
  cantidadDevuelta?: number | null;
  devueltoEn?: string | null;
  misionId?: string | null;
}

export interface ReportePatrullaRecuperacion {
  resumen: string;
  consumos: Array<{
    recursoId: string;
    cantidadConsumida: number;
  }>;
  reportadoEn: string;
  reportadoPor: {
    id: string;
    nombre: string;
  } | null;
}

export interface EventoRecuperacionResponse {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  sector: string;
  direccionTexto: string | null;
  prioridad: PrioridadRecuperacion;
  contactoNombre: string | null;
  contactoTelefono: string | null;
  latitud: number;
  longitud: number;
  estado: EstadoRecuperacion;
  familiasAfectadas: number;
  delegacion?: {
    id: string;
    codigo: string;
    nombre: string;
  } | null;
  mision?: {
    id: string;
    codigo: string;
    titulo: string;
    estado: string;
    tipoMision: string;
  } | null;
  misiones?: MisionRecuperacionItem[];
  patrulla?: {
    id: string;
    nombre: string;
    estado: string;
  } | null;
  recursos: RecursoAsignadoItem[];
  eventoAtpId?: string | null;
  recursosAsignados?: RecursoAsignadoItem[];
  creadoPorId?: string;
  fechaEstimadaFin?: string | null;
  actualizadoPorId?: string | null;
  fechaCierre?: string | null;
  observacionesCierre?: string | null;
  cerradoPorId?: string | null;
  reportePatrulla?: ReportePatrullaRecuperacion | null;
  creadoEn: string;
  actualizadoEn: string;
}

export interface CrearEventoRecuperacionApiResponse {
  message: string;
  data: EventoRecuperacionResponse;
}

export interface PatrullaVerificadoraItem {
  id: string;
  nombre: string;
  estado: EstadoPatrullaEnum;
  delegacionId?: string | null;
  delegacionNombre?: string | null;
}

/** Patrullas sembradas oficiales del sistema (sgrai-api) */
export const PATRULLAS_OFICIALES_SEED: PatrullaVerificadoraItem[] = [
  {
    id: 'f1000000-0000-4000-8000-000000000002',
    nombre: 'Patrulla Rápida Centro-Sur',
    estado: 'DISPONIBLE',
    delegacionId: '30000000-0000-4000-8000-000000000002',
    delegacionNombre: 'Delegación Sur',
  },
  {
    id: 'f1000000-0000-4000-8000-000000000001',
    nombre: 'Patrulla Rápida Costa-1',
    estado: 'EN_VERIFICACION',
    delegacionId: '30000000-0000-4000-8000-000000000003',
    delegacionNombre: 'Delegación Costa',
  },
];

/* -------------------------------------------------------------------------- */
/* HU-73: Listado paginado y detalle de operativos de recuperación             */
/* Derivados directamente del spec OpenAPI generado (api-generated.d.ts)       */
/* -------------------------------------------------------------------------- */

export type ListarOperativosRecuperacionQuery = NonNullable<
  paths['/api/eventos-atp/recuperacion']['get']['parameters']['query']
>;

export type OrdenarPorRecuperacion = NonNullable<
  ListarOperativosRecuperacionQuery['ordenarPor']
>;

export type DireccionOrdenRecuperacion = NonNullable<
  ListarOperativosRecuperacionQuery['orden']
>;

export type ListarOperativosRecuperacionApiResponse =
  paths['/api/eventos-atp/recuperacion']['get']['responses'][200]['content']['application/json'];

export type OperativoRecuperacionListadoItem =
  ListarOperativosRecuperacionApiResponse['data'][number];

export type PaginacionMetaH34 = NonNullable<ListarOperativosRecuperacionApiResponse['meta']>;

export type DetalleOperativoRecuperacionApiResponse =
  paths['/api/eventos-atp/recuperacion/{id}']['get']['responses'][200]['content']['application/json'];

export type OperativoRecuperacionDetalle =
  DetalleOperativoRecuperacionApiResponse['data'];

export type OperativoRecuperacionRecursoDetalle =
  NonNullable<OperativoRecuperacionDetalle['recursos']>[number];

export type OperativoRecuperacionHistorialItem =
  NonNullable<OperativoRecuperacionDetalle['historial']>[number];

/* -------------------------------------------------------------------------- */
/* HU-74: Edición de planificación de operativos de recuperación               */
/* Derivados directamente del spec OpenAPI generado (api-generated.d.ts)       */
/* -------------------------------------------------------------------------- */

export type EditarOperativoRecuperacionInput = NonNullable<
  paths['/api/eventos-atp/recuperacion/{id}']['patch']['requestBody']
>['content']['application/json'];

export type EditarOperativoRecuperacionApiResponse =
  paths['/api/eventos-atp/recuperacion/{id}']['patch']['responses'][200]['content']['application/json'];

export type EditarOperativoRecuperacionData =
  EditarOperativoRecuperacionApiResponse['data'];

/* -------------------------------------------------------------------------- */
/* HU-75: Conclusión formal de operativos de recuperación                     */
/* Derivados directamente del spec OpenAPI generado (api-generated.d.ts)      */
/* -------------------------------------------------------------------------- */

export type CerrarOperativoRecuperacionInput = NonNullable<
  paths['/api/eventos-atp/recuperacion/{id}/cerrar']['post']['requestBody']
>['content']['application/json'];

export type ConsumoRecursoCierreItem = NonNullable<
  CerrarOperativoRecuperacionInput['consumos']
>[number];

export type CerrarOperativoRecuperacionApiResponse =
  paths['/api/eventos-atp/recuperacion/{id}/cerrar']['post']['responses'][200]['content']['application/json'];

export type CerrarOperativoRecuperacionData =
  CerrarOperativoRecuperacionApiResponse['data'];

export type RecursoReintegradoCierreItem =
  CerrarOperativoRecuperacionData['recursosReintegrados'][number];

/**
 * Modelos para Detalle y Asignación de Recursos a Evento de Recuperación (HU-32).
 */
export type DetalleEventoRecuperacionDTO =
  paths['/api/eventos-atp/recuperacion/{id}']['get']['responses'][200]['content']['application/json']['data'];

export type AsignarRecursosRecuperacionInputDTO =
  NonNullable<paths['/api/eventos-atp/recuperacion/{id}/asignar']['post']['requestBody']>['content']['application/json'];

export type AsignarRecursosRecuperacionResponseDTO =
  paths['/api/eventos-atp/recuperacion/{id}/asignar']['post']['responses'][200]['content']['application/json'];

export type EventoRecuperacionListadoItemDTO =
  paths['/api/eventos-atp/recuperacion']['get']['responses'][200]['content']['application/json']['data'][number];

export type EventoRecuperacionListadoResponseDTO =
  paths['/api/eventos-atp/recuperacion']['get']['responses'][200]['content']['application/json'];

export interface MisionRecuperacionItem {
  id: string;
  codigo: string;
  titulo: string;
  estado: string;
  tipoMision: string;
  creadoEn: string;
  patrulla?: {
    id: string;
    nombre: string;
    estado: string;
  } | null;
  recursos?: Array<{
    recursoId: string;
    nombre: string;
    cantidadAsignada: number;
  }>;
}

export interface DetalleEventoRecuperacionResponse {
  id: string;
  codigo: string;
  nombre: string;
  descripcion?: string | null;
  sector: string;
  direccionTexto?: string | null;
  prioridad: PrioridadRecuperacion;
  contactoNombre?: string | null;
  contactoTelefono?: string | null;
  latitud: number;
  longitud: number;
  estado: EstadoRecuperacion;
  familiasAfectadas: number;
  delegacion?: {
    id: string;
    codigo: string;
    nombre: string;
  } | null;
  mision?: {
    id: string;
    codigo: string;
    titulo: string;
    estado: string;
    tipoMision: string;
  } | null;
  misiones: MisionRecuperacionItem[];
  patrulla?: {
    id: string;
    nombre: string;
    estado: string;
  } | null;
  recursosAsignados: RecursoAsignadoItem[];
  recursos: RecursoAsignadoItem[];
  creadoPorId?: string;
  creadoEn: string;
  actualizadoEn: string;
}

export interface GetEventoRecuperacionApiResponse {
  message?: string;
  data: DetalleEventoRecuperacionResponse;
}

export type AsignarRecursoItemInput = AsignarRecursosRecuperacionInputDTO['recursos'][number];

export type AsignarRecursosRecuperacionInput = AsignarRecursosRecuperacionInputDTO;

export type AsignarRecursosRecuperacionResponse = AsignarRecursosRecuperacionResponseDTO;
