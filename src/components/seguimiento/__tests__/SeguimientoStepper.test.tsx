import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SeguimientoStepper } from '../SeguimientoStepper';

describe('SeguimientoStepper', () => {
  it('debe renderizar los 6 pasos del ciclo de seguimiento ciudadano para PENDIENTE_VERIFICACION', () => {
    const { container } = render(<SeguimientoStepper estado="PENDIENTE_VERIFICACION" />);

    expect(screen.getByText('1. Revisión Call Center')).toBeDefined();
    expect(screen.getByText('2. Pendiente de Derivación')).toBeDefined();
    expect(screen.getByText('3. Derivado a Cuadrante')).toBeDefined();
    expect(screen.getByText('4. En Verificación')).toBeDefined();
    expect(screen.getByText('5. En Atención')).toBeDefined();
    expect(screen.getByText('6. Resuelto')).toBeDefined();

    const stepItems = container.querySelectorAll('[aria-current="step"]');
    expect(stepItems.length).toBe(1);
    expect(stepItems[0].textContent).toContain('1. Revisión Call Center');
  });

  it('debe reflejar la etapa REPORTADO como 2. Pendiente de Derivación', () => {
    const { container } = render(<SeguimientoStepper estado="REPORTADO" />);

    const stepItems = container.querySelectorAll('[aria-current="step"]');
    expect(stepItems.length).toBe(1);
    expect(stepItems[0].textContent).toContain('2. Pendiente de Derivación');
  });

  it('debe reflejar la etapa DERIVADO_CUADRANTE como 3. Derivado a Cuadrante', () => {
    const { container } = render(<SeguimientoStepper estado="DERIVADO_CUADRANTE" />);

    const stepItems = container.querySelectorAll('[aria-current="step"]');
    expect(stepItems.length).toBe(1);
    expect(stepItems[0].textContent).toContain('3. Derivado a Cuadrante');
  });

  it('debe reflejar la etapa VERIFICANDO con el paso 4 activo', () => {
    const { container } = render(<SeguimientoStepper estado="VERIFICANDO" />);

    const stepItems = container.querySelectorAll('[aria-current="step"]');
    expect(stepItems.length).toBe(1);
    expect(stepItems[0].textContent).toContain('4. En Verificación');
  });

  it('debe reflejar la etapa EN_ATENCION con el paso 5 activo', () => {
    const { container } = render(<SeguimientoStepper estado="EN_ATENCION" />);

    const stepItems = container.querySelectorAll('[aria-current="step"]');
    expect(stepItems.length).toBe(1);
    expect(stepItems[0].textContent).toContain('5. En Atención');
  });

  it('debe mostrar "6. Resuelto" con marca de completado cuando el estado es RESUELTO', () => {
    render(<SeguimientoStepper estado="RESUELTO" />);

    expect(screen.getByText('6. Resuelto')).toBeDefined();
    expect(screen.getAllByLabelText('Completado').length).toBe(6);
  });

  it('debe mostrar "6. No Abordable" sin marcar pasos previos como completados cuando el estado es NO_ABORDABLE', () => {
    const { container } = render(<SeguimientoStepper estado="NO_ABORDABLE" />);

    expect(screen.getByText('6. No Abordable')).toBeDefined();
    expect(screen.queryAllByLabelText('Completado').length).toBe(0);
    expect(screen.getByLabelText('No abordable')).toBeDefined();
    const stepItems = container.querySelectorAll('[aria-current="step"]');
    expect(stepItems.length).toBe(1);
    expect(stepItems[0].textContent).toContain('6. No Abordable');
  });
});
