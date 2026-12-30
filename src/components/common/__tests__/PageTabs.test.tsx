import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PageTabs, { type PageTabItem } from '../PageTabs';

const TABS_EJEMPLO: PageTabItem<'a' | 'b' | 'c' | 'd'>[] = [
  { id: 'a', label: 'Primera' },
  { id: 'b', label: 'Segunda', badge: 4 },
  { id: 'c', label: 'Deshabilitada', disabled: true },
  { id: 'd', label: 'Con error', hasError: true, errorAriaLabel: 'Sección con errores' },
];

describe('PageTabs', () => {
  it('renderiza tablist y pestañas con aria-selected y roving tabIndex', () => {
    render(
      <PageTabs
        tabs={TABS_EJEMPLO}
        activeTab="b"
        onChange={vi.fn()}
        ariaLabel="Secciones de prueba"
      />
    );

    const tablist = screen.getByRole('tablist', { name: 'Secciones de prueba' });
    expect(tablist).toBeInTheDocument();

    const tabA = screen.getByRole('tab', { name: 'Primera' });
    const tabB = screen.getByRole('tab', { name: /Segunda/i });
    const tabC = screen.getByRole('tab', { name: 'Deshabilitada' });

    expect(tabA).toHaveAttribute('aria-selected', 'false');
    expect(tabA).toHaveAttribute('tabindex', '-1');
    expect(tabB).toHaveAttribute('aria-selected', 'true');
    expect(tabB).toHaveAttribute('tabindex', '0');
    expect(tabB).toHaveTextContent('4');
    expect(tabC).toBeDisabled();
    expect(screen.getByLabelText('Sección con errores')).toBeInTheDocument();
  });

  it('dispara onChange al hacer clic en una pestaña inactiva habilitada', () => {
    const onChange = vi.fn();
    render(
      <PageTabs
        tabs={TABS_EJEMPLO}
        activeTab="a"
        onChange={onChange}
        ariaLabel="Secciones de prueba"
      />
    );

    fireEvent.click(screen.getByRole('tab', { name: /Segunda/i }));
    expect(onChange).toHaveBeenCalledWith('b');

    onChange.mockClear();
    fireEvent.click(screen.getByRole('tab', { name: 'Primera' }));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('tab', { name: 'Deshabilitada' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('soporta navegación por teclado ArrowRight, ArrowLeft, Home y End saltando deshabilitadas', () => {
    const onChange = vi.fn();

    function ControlledTabs() {
      const [active, setActive] = React.useState<'a' | 'b' | 'c' | 'd'>('b');
      return (
        <PageTabs
          tabs={TABS_EJEMPLO}
          activeTab={active}
          onChange={(next) => {
            onChange(next);
            setActive(next);
          }}
          ariaLabel="Secciones de prueba"
        />
      );
    }

    render(<ControlledTabs />);

    const tabB = screen.getByRole('tab', { name: /Segunda/i });
    const tabD = screen.getByRole('tab', { name: /Con error/i });
    const tabA = screen.getByRole('tab', { name: 'Primera' });

    tabB.focus();
    fireEvent.keyDown(tabB, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith('d');
    expect(tabD).toHaveFocus();

    fireEvent.keyDown(tabD, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith('b');
    expect(tabB).toHaveFocus();

    fireEvent.keyDown(tabB, { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith('a');
    expect(tabA).toHaveFocus();

    fireEvent.keyDown(tabA, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith('d');
    expect(tabD).toHaveFocus();
  });

  it('mantiene contraste explícito entre recuadro de contador y fondo del botón en variante compacta y hover', () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, '../PageTabs.module.css'),
      'utf8'
    );

    expect(css).toMatch(/\.badge\s*\{[^}]*border:\s*1px\s+solid/s);
    expect(css).toMatch(
      /\.compact\s+\.tab:not\(\.tabActive\)\s+\.badge\s*\{[^}]*background-color:\s*var\(--color-white,\s*#FFFFFF\)/s
    );
    expect(css).toMatch(
      /\.tab:hover:not\(:disabled\):not\(\.tabActive\)\s+\.badge\s*\{[^}]*background-color:\s*var\(--color-white,\s*#FFFFFF\)/s
    );
  });
});
