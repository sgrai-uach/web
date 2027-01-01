import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import UiScaleWidget from '../UiScaleWidget';
import { UI_SCALE_STORAGE_KEY, UiScaleProvider } from '@/context/UiScaleContext';

function renderScaleWidget() {
  return render(
    <UiScaleProvider>
      <UiScaleWidget />
    </UiScaleProvider>
  );
}

describe('UiScaleWidget', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.style.removeProperty('--ui-scale');
    document.documentElement.removeAttribute('data-ui-scale');
  });

  it('permite abrir el control de escala, elegir 110% y persistir en localStorage', () => {
    renderScaleWidget();

    const trigger = screen.getByTestId('ui-scale-btn');
    expect(trigger).toHaveTextContent('100%');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu', { name: /Opciones de escala/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('menuitemradio', { name: /110%/i }));
    expect(window.localStorage.getItem(UI_SCALE_STORAGE_KEY)).toBe('1.1');
    expect(document.documentElement.style.getPropertyValue('--ui-scale')).toBe('1.1');
    expect(trigger).toHaveTextContent('110%');
  });

  it('cierra el menú con Escape y permite restablecer a 100%', () => {
    renderScaleWidget();

    const trigger = screen.getByTestId('ui-scale-btn');
    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu', { name: /Opciones de escala/i })).not.toBeInTheDocument();

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('menuitemradio', { name: /125%/i }));
    expect(trigger).toHaveTextContent('125%');

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('button', { name: /Restablecer \(100%\)/i }));
    expect(trigger).toHaveTextContent('100%');
    expect(window.localStorage.getItem(UI_SCALE_STORAGE_KEY)).toBe('1');
  });
});
