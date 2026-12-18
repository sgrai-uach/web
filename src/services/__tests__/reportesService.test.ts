import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/lib/api/client';
import {
  extraerNombreArchivoContentDisposition,
  reportesService,
} from '../reportesService';
import { crearMatrizAfectacionVacia } from '@/types/reportesSenapred';

vi.mock('@/lib/api/client', () => ({
  default: {
    GET: vi.fn(),
    POST: vi.fn(),
  },
}));

vi.mock('@/lib/utils/cookieUtils', () => ({
  getAuthCookie: vi.fn(() => 'jwt-token-test'),
}));

describe('reportesService (H46 — Informe ALFA oficial)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(() => 'blob:mock-url'),
      revokeObjectURL: vi.fn(),
    });
  });

  it('extrae correctamente filename desde Content-Disposition', () => {
    expect(
      extraerNombreArchivoContentDisposition(
        'attachment; filename="informe-alfa-36-a-2026.pdf"',
        'fallback.pdf'
      )
    ).toBe('informe-alfa-36-a-2026.pdf');

    expect(
      extraerNombreArchivoContentDisposition(null, 'fallback.pdf')
    ).toBe('fallback.pdf');
  });

  it('consulta GET /borrador con eventoAtpId obligatorio', async () => {
    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: {
        message: 'OK',
        data: { numeroInformeSugerido: '36 A/2026' },
      },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);

    const res = await reportesService.obtenerBorradorInformeAlfa({
      eventoAtpId: '50000000-0000-4000-8000-000000000001',
    });

    expect(apiClient.GET).toHaveBeenCalledWith(
      '/api/reportes/senapred/alfa37g/borrador',
      expect.objectContaining({
        params: { query: { eventoAtpId: '50000000-0000-4000-8000-000000000001' } },
      })
    );
    expect(res.exito).toBe(true);
    expect(res.data?.numeroInformeSugerido).toBe('36 A/2026');
  });

  it('emite POST /alfa37g exitosamente, dispara descarga y retorna numeroInforme y auditoriaId', async () => {
    const mockBlob = new Blob(['%PDF-1.4'], { type: 'application/pdf' });
    const clickSpy = vi.fn();
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const el = originalCreateElement(tag);
      if (tag === 'a') {
        el.click = clickSpy;
      }
      return el;
    });

    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: mockBlob,
      error: undefined,
      response: new Response(mockBlob, {
        status: 200,
        headers: {
          'content-disposition':
            'attachment; filename="informe-alfa-36-a-2026-atp-2026-0001.pdf"',
          'x-reporte-auditoria-id': 'aud-uuid-123',
          'x-reporte-numero-informe': '36 A/2026',
        },
      }),
    } as never);

    const res = await reportesService.emitirInformeAlfaSenapred({
      eventoAtpId: '50000000-0000-4000-8000-000000000001',
      formato: 'pdf',
      numeroInforme: '36 A/2026',
      contacto: 'Rodrigo Gutiérrez - 63288600',
      fechaOcurrencia: '7/7/2026',
      horaOcurrencia: '5:00 AM',
      tipoEvento: 'METEOROLOGICO',
      afectacionPersonas: crearMatrizAfectacionVacia(),
      danoViviendas: { danoMenor: 36, danoMayor: 4, destruida: 1 },
      decisiones: 'Despliegue equipos',
      recursosInvolucrados: 'Cuadrillas',
      evaluacionNecesidades: 'Kits',
      observaciones: 'Alerta Amarilla',
      responsableNombre: 'Rodrigo Gutiérrez',
    });

    expect(apiClient.POST).toHaveBeenCalledWith(
      '/api/reportes/senapred/alfa37g',
      expect.objectContaining({
        parseAs: 'blob',
        headers: { Authorization: 'Bearer jwt-token-test' },
      })
    );
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(res.exito).toBe(true);
    expect(res.numeroInforme).toBe('36 A/2026');
    expect(res.auditoriaId).toBe('aud-uuid-123');
  });

  it('maneja errores 403 en POST /alfa37g', async () => {
    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: undefined,
      error: { message: 'Sin permiso' },
      response: new Response(null, { status: 403 }),
    } as never);

    const res = await reportesService.emitirInformeAlfaSenapred({
      eventoAtpId: '50000000-0000-4000-8000-000000000001',
      formato: 'pdf',
      numeroInforme: '36 A/2026',
      contacto: '',
      fechaOcurrencia: '7/7/2026',
      horaOcurrencia: '5:00 AM',
      tipoEvento: 'METEOROLOGICO',
      afectacionPersonas: crearMatrizAfectacionVacia(),
      danoViviendas: { danoMenor: 0, danoMayor: 0, destruida: 0 },
      decisiones: '',
      recursosInvolucrados: '',
      evaluacionNecesidades: '',
      observaciones: '',
      responsableNombre: 'Sup',
    });

    expect(res.exito).toBe(false);
    expect(res.codigoError).toBe(403);
  });
});
