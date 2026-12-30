import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  UI_SCALE_STORAGE_KEY,
  UiScaleProvider,
  parseUiScale,
  useUiScale,
} from '../UiScaleContext';

function Consumer() {
  const { scale, setScale, resetScale, isDefault } = useUiScale();
  return (
    <div>
      <span data-testid="scale-value">{scale}</span>
      <span data-testid="scale-default">{String(isDefault)}</span>
      <button type="button" onClick={() => setScale(1.25)}>
        Set 125%
      </button>
      <button type="button" onClick={resetScale}>
        Reset
      </button>
    </div>
  );
}

describe('UiScaleContext', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.style.removeProperty('--ui-scale');
    delete document.documentElement.dataset.uiScale;
  });

  it('valida presets permitidos con parseUiScale', () => {
    expect(parseUiScale('0.9')).toBe(0.9);
    expect(parseUiScale('1.1')).toBe(1.1);
    expect(parseUiScale('1.25')).toBe(1.25);
    expect(parseUiScale('1.4')).toBe(1.4);
    expect(parseUiScale('2.5')).toBe(1);
    expect(parseUiScale('invalido')).toBe(1);
    expect(parseUiScale(null)).toBe(1);
  });

  it('persiste cambios en localStorage y actualiza --ui-scale y data-ui-scale', () => {
    render(
      <UiScaleProvider>
        <Consumer />
      </UiScaleProvider>
    );

    expect(screen.getByTestId('scale-value')).toHaveTextContent('1');
    expect(screen.getByTestId('scale-default')).toHaveTextContent('true');

    fireEvent.click(screen.getByRole('button', { name: 'Set 125%' }));
    expect(screen.getByTestId('scale-value')).toHaveTextContent('1.25');
    expect(screen.getByTestId('scale-default')).toHaveTextContent('false');
    expect(window.localStorage.getItem(UI_SCALE_STORAGE_KEY)).toBe('1.25');
    expect(document.documentElement.style.getPropertyValue('--ui-scale')).toBe('1.25');
    expect(document.documentElement.dataset.uiScale).toBe('1.25');

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByTestId('scale-value')).toHaveTextContent('1');
    expect(window.localStorage.getItem(UI_SCALE_STORAGE_KEY)).toBe('1');
    expect(document.documentElement.style.getPropertyValue('--ui-scale')).toBe('1');
  });

  it('restaura la escala guardada en localStorage al montar y sincroniza evento storage', async () => {
    window.localStorage.setItem(UI_SCALE_STORAGE_KEY, '1.4');

    render(
      <UiScaleProvider>
        <Consumer />
      </UiScaleProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('scale-value')).toHaveTextContent('1.4');
    });
    expect(document.documentElement.style.getPropertyValue('--ui-scale')).toBe('1.4');

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: UI_SCALE_STORAGE_KEY, newValue: '0.9' })
      );
    });
    expect(screen.getByTestId('scale-value')).toHaveTextContent('0.9');
  });
});
