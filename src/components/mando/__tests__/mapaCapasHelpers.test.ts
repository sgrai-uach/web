import { describe, it, expect } from 'vitest';
import {
  createPrevencionPopupHtml,
  createRecuperacionPopupHtml,
} from '../mapaCapasHelpers';
import type { DetalleEventoPrevencionResponse } from '@/types/evento-prevencion';
import type { DetalleEventoRecuperacionResponse } from '@/types/recuperacion';

describe('mapaCapasHelpers — formato legible sin enums crudos', () => {
  it('formatea prioridad, estado de patrulla y estado de misión en createPrevencionPopupHtml', () => {
    const prev = {
      id: 'prev-1',
      codigo: 'PREV-2026-0001',
      nombre: 'Limpieza de sumideros',
      descripcion: 'Despeje preventivo.',
      sector: 'Las Ánimas',
      direccionTexto: 'Av. Pedro Aguirre Cerda 100',
      prioridad: 'ALTA',
      estado: 'EN_EJECUCION',
      patrulla: {
        id: 'pat-1',
        nombre: 'Patrulla Norte',
        estado: 'EN_PREVENCION',
      },
      mision: {
        id: 'mis-1',
        codigo: 'MIS-2026-0010',
        estado: 'EN_CURSO',
      },
      recursos: [],
      puntoCritico: null,
    } as unknown as DetalleEventoPrevencionResponse;

    const html = createPrevencionPopupHtml(prev);

    expect(html).toContain('Alta');
    expect(html).toContain('En prevención');
    expect(html).toContain('En curso');
    expect(html).not.toContain('ALTA');
    expect(html).not.toContain('EN_PREVENCION');
    expect(html).not.toContain('EN_CURSO');
  });

  it('formatea prioridad, estado de patrulla (incluido fallback) y misión en createRecuperacionPopupHtml', () => {
    const rec = {
      id: 'rec-1',
      codigo: 'REC-2026-0002',
      nombre: 'Despeje de calzada',
      descripcion: 'Retiro de ramas.',
      sector: 'Centro',
      direccionTexto: 'Picarte 500',
      prioridad: 'CRITICA',
      estado: 'EN_EJECUCION',
      patrulla: {
        id: 'pat-2',
        nombre: 'Patrulla Centro',
        estado: undefined,
      },
      mision: {
        id: 'mis-2',
        codigo: 'MIS-2026-0020',
        estado: 'DESPACHADA',
      },
      recursos: [],
    } as unknown as DetalleEventoRecuperacionResponse;

    const html = createRecuperacionPopupHtml(rec);

    expect(html).toContain('Crítica');
    expect(html).toContain('En recuperación');
    expect(html).toContain('Despachada');
    expect(html).not.toContain('CRITICA');
    expect(html).not.toContain('EN_RECUPERACION');
    expect(html).not.toContain('DESPACHADA');
  });
});
