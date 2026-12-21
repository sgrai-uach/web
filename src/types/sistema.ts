export interface SistemaInfo {
  sistema: {
    nombre: string;
    version: string;
    entorno: string;
    nodeVersion: string;
    uptimeSegundos: number;
    timestamp: string;
  };
  servicios: {
    baseDatos: {
      estado: 'OK' | 'ERROR';
      motor: string;
    };
    redis: {
      estado: 'OK' | 'ERROR' | 'NO_CONFIGURADO';
    };
  };
  resumen: {
    totalRoles: number;
    totalPermisos: number;
    tiposAfectacionActivos: number;
    tiposAfectacionTotales: number;
  };
}

export interface TipoAfectacionConfigItem {
  id: string;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  creadoEn: string;
}

export interface CrearTipoAfectacionPayload {
  nombre: string;
  descripcion?: string | null;
  activo?: boolean;
}

export interface ActualizarTipoAfectacionPayload {
  nombre?: string;
  descripcion?: string | null;
  activo?: boolean;
}
