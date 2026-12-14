import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/lib/api/client';
import {
  extraerNombreArchivoContentDisposition,
  reportesService,
} from '../reportesService';

vi.mock('@/lib/api/client', () => ({
  default: {
    GET: vi.fn(),
  },
}));

vi.mock('@/lib/utils/cookieUtils', () => ({
  getAuthCookie: vi.fn(() => 'jwt-token-test'),
}));

describe('reportesService (H46)', () => {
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
        'attachment; filename="informe-alfa-37g-valdivia.pdf"',
        'fallback.pdf'
      )
    ).toBe('informe-alfa-37g-valdivia.pdf');

    expect(
      extraerNombreArchivoContentDisposition(
        "attachment; filename*=UTF-8''informe%20alfa.csv",
        'fallback.csv'
      )
    ).toBe('informe alfa.csv');

    expect(
      extraerNombreArchivoContentDisposition(null, 'fallback.pdf')
    ).toBe('fallback.pdf');
  });

  it('exporta PDF exitosamente, dispara descarga de Blob y retorna folio de auditoría', async () => {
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

    vi.mocked(apiClient.GET).mockResolvedValue({
      data: mockBlob,
      error: undefined,
      response: new Response(mockBlob, {
        status: 200,
        headers: {
          'content-disposition':
            'attachment; filename="informe-alfa-37g-comuna-valdivia-2026-10-01_a_2026-10-31.pdf"',
          'x-reporte-auditoria-id': 'aud-uuid-123',
        },
      }),
    } as never);

    const res = await reportesService.exportarInformeAlfa37g({
      fechaDesde: '2026-10-01',
      fechaHasta: '2026-10-31',
      formato: 'pdf',
    });

    expect(apiClient.GET).toHaveBeenCalledWith(
      '/api/reportes/senapred/alfa37g',
      expect.objectContaining({
        parseAs: 'blob',
        params: {
          query: {
            fechaDesde: '2026-10-01',
            fechaHasta: '2026-10-31',
            formato: 'pdf',
          },
        },
        headers: {
          Authorization: 'Bearer jwt-token-test',
        },
      })
    );
    const llamadaOpciones = vi.mocked(apiClient.GET).mock.calls[0]?.[1] as {
      headers?: Record<string, string>;
    };
    expect(llamadaOpciones?.headers).not.toHaveProperty('x-user-id');
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(res.exito).toBe(true);
    expect(res.nombreArchivo).toBe(
      'informe-alfa-37g-comuna-valdivia-2026-10-01_a_2026-10-31.pdf'
    );
    expect(res.auditoriaId).toBe('aud-uuid-123');
  });

  it('maneja errores 403, 400 y fallos de red', async () => {
    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: undefined,
      error: { message: 'Sin permiso' },
      response: new Response(null, { status: 403 }),
    } as never);

    const res403 = await reportesService.exportarInformeAlfa37g({
      fechaDesde: '2026-10-01',
      fechaHasta: '2026-10-31',
      formato: 'csv',
    });
    expect(res403.exito).toBe(false);
    expect(res403.codigoError).toBe(403);

    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: undefined,
      error: {
        message: 'Rango inválido',
        errors: [{ campo: 'fechaHasta', mensaje: 'Máximo 366 días' }],
      },
      response: new Response(null, { status: 400 }),
    } as never);

    const res400 = await reportesService.exportarInformeAlfa37g({
      fechaDesde: '2026-10-01',
      fechaHasta: '2026-10-31',
      formato: 'pdf',
    });
    expect(res400.exito).toBe(false);
    expect(res400.mensaje).toBe('Rango inválido');
    expect(res400.erroresCampo).toEqual([
      { campo: 'fechaHasta', mensaje: 'Máximo 366 días' },
    ]);

    vi.mocked(apiClient.GET).mockRejectedValueOnce(new Error('Network down'));

    const resNet = await reportesService.exportarInformeAlfa37g({
      fechaDesde: '2026-10-01',
      fechaHasta: '2026-10-31',
      formato: 'pdf',
    });
    expect(resNet.exito).toBe(false);
    expect(resNet.codigoError).toBe(500);
  });
});
