import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  listarRolesYPermisos,
  obtenerDetalleRol,
  obtenerCatalogoPermisos,
  actualizarPermisosRol,
  agruparPermisosPorModulo,
  agruparCatalogoPorModulo,
  loginUsuario,
  obtenerUsuarioActivo,
  solicitarRecuperacionContrasena,
  restablecerContrasena,
  PERMISOS_DEFAULT_SISTEMA,
  SeguridadServiceError,
} from '../seguridadService';
import { PERMISOS_SISTEMA } from '@/types/seguridad';
import apiClient from '@/lib/api/client';
import type { PermisoAsignado, PermisoCatalogoItem } from '@/types/seguridad';

vi.mock('@/lib/api/client', () => ({
  default: {
    GET: vi.fn(),
    PUT: vi.fn(),
    POST: vi.fn(),
  },
}));

describe('Servicio de Seguridad (Roles y Permisos)', () => {
  const userId = '00000000-0000-4000-8000-000000000001';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('listarRolesYPermisos', () => {
    it('debe retornar listado de roles con status 200', async () => {
      const mockRoles = {
        data: [{ id: 'rol-1', nombre: 'Administrador', permisos: [] }],
        total: 1,
      };

      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: mockRoles,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await listarRolesYPermisos(userId);
      expect(res.data).toHaveLength(1);
      expect(res.data[0].nombre).toBe('Administrador');
    });

    it('debe lanzar SeguridadServiceError con status 403 y mensaje requerido en acceso denegado', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: undefined,
        error: undefined,
        response: { ok: false, status: 403 } as Response,
      });

      await expect(listarRolesYPermisos(userId)).rejects.toThrow(
        'Acceso denegado. Se requieren permisos de gestión de roles para acceder.'
      );
    });
  });

  describe('obtenerDetalleRol', () => {
    it('debe retornar el detalle de un rol existente', async () => {
      const mockDetalle = {
        data: {
          id: 'rol-1',
          nombre: 'Encargado',
          permisos: [],
          cantidadPermisos: 0,
        },
      };

      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: mockDetalle,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await obtenerDetalleRol('rol-1', userId);
      expect(res.data.nombre).toBe('Encargado');
    });

    it('debe lanzar SeguridadServiceError con status 404 si el rol no existe', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'Not found' },
        response: { ok: false, status: 404 } as Response,
      });

      await expect(obtenerDetalleRol('rol-inexistente', userId)).rejects.toThrow(
        SeguridadServiceError
      );
    });
  });

  describe('obtenerCatalogoPermisos (HU-5)', () => {
    it('debe obtener y retornar el array de permisos disponibles', async () => {
      const mockCatalogo: PermisoCatalogoItem[] = [
        {
          id: 'p-1',
          codigo: 'recursos:crear',
          nombre: 'Crear Recursos',
          descripcion: 'Permite crear recursos',
          modulo: 'Recursos',
        },
        {
          id: 'p-2',
          codigo: 'misiones:asignar',
          nombre: 'Asignar Misiones',
          descripcion: 'Permite asignar misiones',
          modulo: 'Misiones',
        },
      ];

      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: { data: mockCatalogo },
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const items = await obtenerCatalogoPermisos(userId);
      expect(items).toHaveLength(2);
      expect(items[0].codigo).toBe('recursos:crear');
    });

    it('debe soportar respuestas donde data sea directamente el array', async () => {
      const mockCatalogo: PermisoCatalogoItem[] = [
        {
          id: 'p-1',
          codigo: 'recursos:crear',
          nombre: 'Crear Recursos',
          descripcion: null,
          modulo: 'Recursos',
        },
      ];

      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: mockCatalogo,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const items = await obtenerCatalogoPermisos(userId);
      expect(items).toHaveLength(1);
    });

    it('debe lanzar SeguridadServiceError si la API retorna 403 Forbidden', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'No autorizado' },
        response: { ok: false, status: 403 } as Response,
      });

      await expect(obtenerCatalogoPermisos(userId)).rejects.toThrow(
        SeguridadServiceError
      );
    });
  });

  describe('actualizarPermisosRol (HU-5)', () => {
    it('debe enviar PUT con los permisoIds y retornar mensaje de éxito', async () => {
      const mockResponse = {
        message: 'Permisos actualizados correctamente',
      };

      vi.mocked(apiClient.PUT).mockResolvedValueOnce({
        data: mockResponse,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await actualizarPermisosRol('rol-1', ['p-1', 'p-2'], userId);
      expect(res.message).toBe('Permisos actualizados correctamente');
      expect(apiClient.PUT).toHaveBeenCalledWith(
        '/api/seguridad/roles/{id}/permisos',
        expect.objectContaining({
          params: expect.objectContaining({
            path: { id: 'rol-1' },
            header: { 'x-user-id': userId },
          }),
          body: {
            permisoIds: ['p-1', 'p-2'],
          },
        })
      );
    });

    it('debe lanzar SeguridadServiceError con status 400 si los IDs son inválidos', async () => {
      vi.mocked(apiClient.PUT).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'UUIDs de permisos inválidos' },
        response: { ok: false, status: 400 } as Response,
      });

      await expect(
        actualizarPermisosRol('rol-1', ['invalido'], userId)
      ).rejects.toThrow(SeguridadServiceError);
    });
  });

  describe('agrupadores por módulo', () => {
    it('agruparPermisosPorModulo debe agrupar permisos por su propiedad modulo', () => {
      const permisos: PermisoAsignado[] = [
        {
          id: '1',
          codigo: 'a',
          nombre: 'A',
          modulo: 'Módulo 1',
          descripcion: '',
          asignadoEn: '',
          asignadoPorId: null,
        },
        {
          id: '2',
          codigo: 'b',
          nombre: 'B',
          modulo: 'Módulo 1',
          descripcion: '',
          asignadoEn: '',
          asignadoPorId: null,
        },
        {
          id: '3',
          codigo: 'c',
          nombre: 'C',
          modulo: 'Módulo 2',
          descripcion: '',
          asignadoEn: '',
          asignadoPorId: null,
        },
      ];

      const agrupados = agruparPermisosPorModulo(permisos);
      expect(Object.keys(agrupados)).toEqual(['Módulo 1', 'Módulo 2']);
      expect(agrupados['Módulo 1']).toHaveLength(2);
      expect(agrupados['Módulo 2']).toHaveLength(1);
    });

    it('agruparCatalogoPorModulo debe clasificar ítems del catálogo correctamente', () => {
      const catalogo: PermisoCatalogoItem[] = [
        { id: '1', codigo: 'a', nombre: 'A', modulo: 'Seguridad', descripcion: null },
        { id: '2', codigo: 'b', nombre: 'B', modulo: 'Incidentes', descripcion: null },
      ];

      const agrupados = agruparCatalogoPorModulo(catalogo);
      expect(agrupados['Seguridad']).toHaveLength(1);
      expect(agrupados['Incidentes']).toHaveLength(1);
    });
  });

  describe('loginUsuario (H59)', () => {
    it('debe autenticar exitosamente y retornar token y datos de usuario', async () => {
      const mockLoginResponse = {
        data: {
          token: 'jwt-token-123',
          expiraEn: '2026-10-01T04:00:00.000Z',
          usuario: {
            id: 'usr-1',
            rut: '11111111-1',
            nombre: 'Administrador General',
            email: 'admin@valdivia.cl',
            rolId: 'rol-admin',
            rolNombre: 'Administrador',
            rolCodigo: 'ADMIN',
            delegacionId: 'del-1',
            permisos: ['seguridad:roles:leer', 'recursos:crear'],
          },
        },
      };

      vi.mocked(apiClient.POST as unknown as () => Promise<unknown>).mockResolvedValueOnce({
        data: mockLoginResponse,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await loginUsuario({
        identificador: 'admin@valdivia.cl',
        password: 'Valdivia2026!',
      });

      expect(res.token).toBe('jwt-token-123');
      expect(res.usuario.nombre).toBe('Administrador General');
      expect(res.usuario.rolCodigo).toBe('ADMIN');
      expect(res.usuario.permisos).toContain('recursos:crear');
    });

    it('debe lanzar SeguridadServiceError con 401 y mensaje genérico ante credenciales inválidas', async () => {
      vi.mocked(apiClient.POST as unknown as () => Promise<unknown>).mockResolvedValueOnce({
        data: undefined,
        error: { error: 'Credenciales inválidas. Verifique su identificador o contraseña.' },
        response: { ok: false, status: 401 } as Response,
      });

      await expect(
        loginUsuario({ identificador: 'admin@valdivia.cl', password: 'err' })
      ).rejects.toThrow('Credenciales inválidas. Verifique su identificador o contraseña.');
    });

    it('debe lanzar SeguridadServiceError con 403 y mensaje de cuenta inactiva', async () => {
      vi.mocked(apiClient.POST as unknown as () => Promise<unknown>).mockResolvedValueOnce({
        data: undefined,
        error: { error: 'El usuario se encuentra inactivo en el sistema.' },
        response: { ok: false, status: 403 } as Response,
      });

      await expect(
        loginUsuario({ identificador: 'inactivo@valdivia.cl', password: 'pass' })
      ).rejects.toThrow('El usuario se encuentra inactivo en el sistema. Contacte al Administrador.');
    });

    it('debe ofuscar la cantidad de minutos ante bloqueo por fuerza bruta (403)', async () => {
      vi.mocked(apiClient.POST as unknown as () => Promise<unknown>).mockResolvedValueOnce({
        data: undefined,
        error: {
          error:
            'Cuenta temporalmente bloqueada por múltiples intentos fallidos. Intente nuevamente en 14 minuto(s) o contacte al Administrador.',
        },
        response: { ok: false, status: 403 } as Response,
      });

      await expect(
        loginUsuario({ identificador: 'bloqueado@valdivia.cl', password: 'pass' })
      ).rejects.toThrow(
        'Cuenta bloqueada temporalmente por seguridad debido a múltiples intentos fallidos. Intente más tarde o contacte al Administrador.'
      );
    });

    it('debe lanzar SeguridadServiceError con 500 ante error interno', async () => {
      vi.mocked(apiClient.POST as unknown as () => Promise<unknown>).mockResolvedValueOnce({
        data: undefined,
        error: { error: 'Internal Server Error' },
        response: { ok: false, status: 500 } as Response,
      });

      await expect(
        loginUsuario({ identificador: 'admin@valdivia.cl', password: 'pass' })
      ).rejects.toThrow('Error interno del servidor al procesar el inicio de sesión.');
    });
  });

  describe('obtenerUsuarioActivo (H59)', () => {
    it('debe consultar y retornar el perfil activo del usuario', async () => {
      const mockDetalle = {
        data: {
          id: 'usr-1',
          rut: '11111111-1',
          nombre: 'Administrador General',
          email: 'admin@valdivia.cl',
          activo: true,
          rol: {
            id: 'rol-1',
            nombre: 'Administrador',
            codigo: 'ADMIN',
            permisos: ['seguridad:roles:leer'],
          },
          permisos: ['seguridad:roles:leer'],
        },
      };

      vi.mocked(apiClient.GET as unknown as () => Promise<unknown>).mockResolvedValueOnce({
        data: mockDetalle,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await obtenerUsuarioActivo();
      expect(res.id).toBe('usr-1');
      expect(res.nombre).toBe('Administrador General');
      expect(res.permisos).toContain('seguridad:roles:leer');
    });
  });

  describe('solicitarRecuperacionContrasena (HU-65)', () => {
    it('debe llamar a POST /api/seguridad/recuperar-contrasena con el identificador saneado y retornar mensaje', async () => {
      const mockResponse = {
        message: 'Si el identificador corresponde a una cuenta registrada, se enviará un enlace de recuperación.',
      };

      vi.mocked(apiClient.POST as unknown as () => Promise<unknown>).mockResolvedValueOnce({
        data: mockResponse,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await solicitarRecuperacionContrasena('  carlos.miranda@valdivia.cl  ');

      expect(apiClient.POST).toHaveBeenCalledWith('/api/seguridad/recuperar-contrasena', {
        body: { identificador: 'carlos.miranda@valdivia.cl' },
      });
      expect(res.message).toBe(mockResponse.message);
    });

    it('debe lanzar SeguridadServiceError con status 400 ante error del servidor', async () => {
      vi.mocked(apiClient.POST as unknown as () => Promise<unknown>).mockResolvedValueOnce({
        data: undefined,
        error: { error: 'Identificador inválido' },
        response: { ok: false, status: 400 } as Response,
      });

      await expect(solicitarRecuperacionContrasena('invalido')).rejects.toThrow(
        'Identificador inválido'
      );
    });

    it('debe lanzar SeguridadServiceError con status 500 ante fallo inesperado', async () => {
      vi.mocked(apiClient.POST as unknown as () => Promise<unknown>).mockRejectedValueOnce(
        new Error('Fallo de red')
      );

      await expect(solicitarRecuperacionContrasena('test@valdivia.cl')).rejects.toThrow(
        'Fallo de red'
      );
    });
  });

  describe('catálogo H64 de permisos de Eventos ATP', () => {
    it('registra eventos_atp:editar en PERMISOS_SISTEMA y PERMISOS_DEFAULT_SISTEMA', () => {
      expect(PERMISOS_SISTEMA.EVENTOS_ATP_EDITAR).toBe('eventos_atp:editar');

      const permisoEdicion = PERMISOS_DEFAULT_SISTEMA.find(
        (permiso) => permiso.codigo === 'eventos_atp:editar'
      );
      expect(permisoEdicion).toBeDefined();
      expect(permisoEdicion?.modulo).toBe('Eventos ATP');
      expect(permisoEdicion?.descripcion).toMatch(/cierre oficial/i);
    });

    it('registra prevencion:eventos:cerrar en PERMISOS_SISTEMA y PERMISOS_DEFAULT_SISTEMA (H78)', () => {
      expect(PERMISOS_SISTEMA.PREVENCION_EVENTOS_CERRAR).toBe('prevencion:eventos:cerrar');

      const permisoCierre = PERMISOS_DEFAULT_SISTEMA.find(
        (permiso) => permiso.codigo === 'prevencion:eventos:cerrar'
      );
      expect(permisoCierre).toBeDefined();
      expect(permisoCierre?.modulo).toBe('Eventos ATP');
      expect(permisoCierre?.descripcion).toMatch(/declarar concluido un evento de prevención/i);
    });
  });

  describe('restablecerContrasena (HU-65)', () => {
    const payload = {
      token: 'token-valido-123',
      nuevaPassword: 'NuevaPassword2026!',
      confirmacionPassword: 'NuevaPassword2026!',
    };

    it('debe llamar a POST /api/seguridad/restablecer-contrasena con payload y retornar confirmación', async () => {
      const mockResponse = {
        message: 'Contraseña restablecida correctamente. Ya puede iniciar sesión.',
      };

      vi.mocked(apiClient.POST as unknown as () => Promise<unknown>).mockResolvedValueOnce({
        data: mockResponse,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await restablecerContrasena(payload);

      expect(apiClient.POST).toHaveBeenCalledWith('/api/seguridad/restablecer-contrasena', {
        body: payload,
      });
      expect(res.message).toBe(mockResponse.message);
    });

    it('debe lanzar SeguridadServiceError con status 400 ante token inválido o expirado', async () => {
      vi.mocked(apiClient.POST as unknown as () => Promise<unknown>).mockResolvedValueOnce({
        data: undefined,
        error: { error: 'El enlace de recuperación es inválido o ha expirado.' },
        response: { ok: false, status: 400 } as Response,
      });

      await expect(restablecerContrasena(payload)).rejects.toThrow(
        'El enlace de recuperación es inválido o ha expirado.'
      );
    });

    it('debe lanzar SeguridadServiceError con status 500 ante error de conexión', async () => {
      vi.mocked(apiClient.POST as unknown as () => Promise<unknown>).mockRejectedValueOnce(
        new Error('Network error')
      );

      await expect(restablecerContrasena(payload)).rejects.toThrow('Network error');
    });
  });
});
