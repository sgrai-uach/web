import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import AvisosTableRow from '../AvisosTableRow';
import type { AvisoItem } from '@/types/avisos';

function crearAviso(cuadranteNombre: string): AvisoItem {
  return {
    id: 'aviso-1',
    codigo: 'AV-2026-001',
    tipoIncidenteNombre: 'Inundación',
    descripcion: 'Agua acumulada en calle',
    latitud: -39.8142,
    longitud: -73.2459,
    direccionTexto: 'Av. Picarte 123',
    cuadranteNombre,
    fuenteOrigen: 'WEB',
    estado: 'PENDIENTE',
    creadoEn: new Date().toISOString(),
  } as AvisoItem;
}

describe('AvisosTableRow - Terminología Cuadrante', () => {
  it('muestra "Cuadrante Norte" en lugar de "Del. Norte"', () => {
    render(
      <table>
        <tbody>
          <AvisosTableRow
            aviso={crearAviso('Norte')}
            onSeleccionarAviso={vi.fn()}
          />
        </tbody>
      </table>
    );

    expect(screen.getByText('Cuadrante Norte')).toBeInTheDocument();
    expect(screen.queryByText(/Del\./i)).not.toBeInTheDocument();
  });

  it('no duplica el prefijo cuando el nombre ya incluye "Cuadrante"', () => {
    render(
      <table>
        <tbody>
          <AvisosTableRow
            aviso={crearAviso('Cuadrante Sur')}
            onSeleccionarAviso={vi.fn()}
          />
        </tbody>
      </table>
    );

    expect(screen.getByText('Cuadrante Sur')).toBeInTheDocument();
    expect(screen.queryByText('Cuadrante Cuadrante Sur')).not.toBeInTheDocument();
  });
});
