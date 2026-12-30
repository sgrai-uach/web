import type { ComponentType } from 'react';
import type { LucideProps } from 'lucide-react';
import {
  LayoutDashboard,
  PhoneCall,
  FilePlus2,
  MapPin,
  ClipboardList,
  BarChart3,
  Boxes,
  Car,
  ShieldCheck,
  Users,
  AlertTriangle,
  HardHat,
  Siren,
  Compass,
  FileDown,
  FileSearch,
  Map,
  Settings,
} from 'lucide-react';
import { RUTA_MAPA_SUPERVISOR, RUTA_SUPERVISOR_INCIDENTES } from '@/lib/constants/routes';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: ComponentType<LucideProps>;
  badge?: string;
  disabled?: boolean;
  requiredPermissions?: string[];
  publico?: boolean;
  /** Si es true, solo se muestra a usuarios con rol global (es_global = true) o Administrador. */
  soloGlobal?: boolean;
}

export interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'operaciones',
    title: 'Operaciones',
    items: [
      {
        id: 'gestion-inicio',
        label: 'Inicio Gestión',
        href: '/gestion',
        icon: LayoutDashboard,
      },
      {
        id: 'callcenter',
        label: 'Bandeja de Avisos',
        href: '/gestion/callcenter',
        icon: PhoneCall,
        requiredPermissions: ['incidentes:avisos:leer'],
      },
      {
        id: 'callcenter-manual',
        label: 'Ingreso Manual',
        href: '/gestion/callcenter/manual',
        icon: FilePlus2,
        requiredPermissions: ['crear_incidente_manual'],
      },
      {
        id: 'mando',
        label: 'Centro de Mando',
        href: '/gestion/centro-incidentes',
        icon: MapPin,
        requiredPermissions: ['incidentes:kanban', 'misiones:asignar', 'misiones:leer', 'recuperacion:leer'],
      },
      {
        id: 'asistente-social',
        label: 'Asistencia Social',
        href: '/gestion/asistente-social',
        icon: ClipboardList,
        requiredPermissions: [
          'asistencia_social:leer',
          'asistencia_social:crear',
          'asistencia_social:fibe:gestionar',
          'fibe:gestionar',
        ],
      },
    ],
  },
  {
    id: 'estrategico',
    title: 'Estratégico',
    items: [
      {
        id: 'supervisor-misiones',
        label: 'Supervisión de Misiones',
        href: '/gestion/supervisor/misiones',
        icon: Compass,
        requiredPermissions: ['misiones:leer'],
        soloGlobal: true,
      },
      {
        id: 'supervisor-incidentes',
        label: 'Incidentes Comunales',
        href: RUTA_SUPERVISOR_INCIDENTES,
        icon: FileSearch,
        requiredPermissions: ['incidentes:leer', 'incidentes:kanban'],
        soloGlobal: true,
      },
      {
        id: 'supervisor-mapa',
        label: 'Mapa Integral',
        href: RUTA_MAPA_SUPERVISOR,
        icon: Map,
        requiredPermissions: ['geolocalizacion:mapa:leer'],
        soloGlobal: true,
      },
      {
        id: 'dashboard',
        label: 'Dashboard Estadístico',
        href: '/gestion/dashboard',
        icon: BarChart3,
        requiredPermissions: ['dashboard:estadisticas:leer'],
      },
      {
        id: 'reportes-senapred',
        label: 'Reportes SENAPRED',
        href: '/gestion/reportes',
        icon: FileDown,
        requiredPermissions: ['reportes:senapred:exportar'],
      },
    ],
  },
  {
    id: 'administracion',
    title: 'Administración',
    items: [
      {
        id: 'empleados',
        label: 'Gestión de Personal',
        href: '/gestion/admin/empleados',
        icon: Users,
        requiredPermissions: [
          'personal:gestionar',
          'personal:crear',
          'personal:leer',
          'seguridad:roles:gestionar',
        ],
        soloGlobal: true,
      },
      {
        id: 'recursos',
        label: 'Inventario Logístico',
        href: '/gestion/admin/recursos',
        icon: Boxes,
        requiredPermissions: ['recursos:leer', 'recursos:crear'],
      },
      {
        id: 'cuadrillas',
        label: 'Cuadrillas',
        href: '/gestion/admin/cuadrillas',
        icon: HardHat,
        requiredPermissions: ['cuadrillas:leer', 'recursos:crear', 'recursos:leer'],
      },
      {
        id: 'patrullas-admin',
        label: 'Patrullas Verificadoras',
        href: '/gestion/admin/patrullas',
        icon: Car,
        requiredPermissions: ['recursos:leer', 'recursos:crear', 'misiones:leer'],
      },
      {
        id: 'puntos-criticos',
        label: 'Puntos Críticos',
        href: '/gestion/admin/puntos-criticos',
        icon: AlertTriangle,
        requiredPermissions: ['puntos_criticos:leer', 'puntos_criticos:crear', 'seguridad:roles:gestionar'],
      },
      {
        id: 'eventos-atp',
        label: 'Eventos ATP',
        href: '/gestion/admin/eventos-atp',
        icon: Siren,
        requiredPermissions: ['eventos_atp:leer'],
      },
      {
        id: 'roles-permisos',
        label: 'Roles y Permisos',
        href: '/gestion/admin/roles-permisos',
        icon: ShieldCheck,
        requiredPermissions: ['seguridad:roles:leer', 'seguridad:roles:gestionar'],
      },
      {
        id: 'configuracion-sistema',
        label: 'Configuración del Sistema',
        href: '/gestion/admin/configuracion',
        icon: Settings,
        requiredPermissions: [
          'sistema:configuracion:leer',
          'sistema:configuracion:editar',
          'sistema:auditoria:leer',
        ],
      },
    ],
  },
];
