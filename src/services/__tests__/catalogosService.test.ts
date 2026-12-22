import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  catalogosService,
  normalizarNombreCuadrante,
  CUADRANTES_FALLBACK,
} from '../catalogosService';
import apiClient from '@/lib/api/client';

vi.mock('@/lib/api/client', () => ({
  default: {
    GET: vi.fn(),
  },
}));

describe('catalogosService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    catalogosService.limpiarCacheParaPruebas();
  });

  describe('normalizarNombreCuadrante', () => {
    it('preserva los nombres oficiales de cuadrantes sin truncar el prefijo', () => {
      expect(normalizarNombreCuadrante('Cuadrante Norte')).toBe('Cuadrante Norte');
      expect(normalizarNombreCuadrante('CUA_SUR')).toBe('CUA_SUR');
      expect(normalizarNombreCuadrante('Calle Calle')).toBe('Calle Calle');
      expect(normalizarNombreCuadrante(null)).toBe('');
    });
  });

  describe('getCatalogos', () => {
    it('debe obtener y normalizar catálogos desde la API', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: {
          data: {
            cuadrantes: [
              { id: 'uuid-1', codigo: 'CUA_NORTE', nombre: 'Cuadrante Norte' },
              { id: 'uuid-2', codigo: 'CUA_SUR', nombre: 'Cuadrante Sur' },
            ],
            roles: [{ id: 'rol-1', codigo: 'ADMIN', nombre: 'Administrador' }],
            especialidades: ['Salud', 'Social'],
            cargos: ['Operario'],
          },
        },
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await catalogosService.getCatalogos(true);
      expect(res.cuadrantes).toHaveLength(2);
      expect(res.cuadrantes[0].nombre).toBe('Cuadrante Norte');
      expect(res.cuadrantes[1].nombre).toBe('Cuadrante Sur');
      expect(res.especialidades).toContain('Salud');
    });

    it('debe retornar fallback seguro si la API falla', async () => {
      vi.mocked(apiClient.GET).mockRejectedValueOnce(new Error('Network error'));

      const res = await catalogosService.getCatalogos(true);
      expect(res.cuadrantes).toEqual(CUADRANTES_FALLBACK);
    });
  });

  describe('resolverCuadranteId y resolverCuadranteNombre', () => {
    it('debe resolver UUID a partir de nombre legible y viceversa', () => {
      const id = catalogosService.resolverCuadranteId('Norte');
      expect(id).toBe('30000000-0000-4000-8000-000000000001');

      const nombre = catalogosService.resolverCuadranteNombre('30000000-0000-4000-8000-000000000001');
      expect(nombre).toBe('Cuadrante Norte');
    });

    it('debe obtener el objeto cuadrante completo por UUID o código usando obtenerCuadrantePorId', () => {
      const cuadrante = catalogosService.obtenerCuadrantePorId('30000000-0000-4000-8000-000000000003');
      expect(cuadrante).toBeDefined();
      expect(cuadrante?.nombre).toBe('Cuadrante Costa');
      expect(cuadrante?.codigo).toBe('CUA_COSTA');

      const cuadrantePorCodigo = catalogosService.obtenerCuadrantePorId('CUA_SUR');
      expect(cuadrantePorCodigo?.nombre).toBe('Cuadrante Sur');

      expect(catalogosService.obtenerCuadrantePorId(undefined)).toBeUndefined();
    });
  });
});
