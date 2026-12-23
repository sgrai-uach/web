import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  FilterBar,
  FilterSearchInput,
  SegmentedButtonGroup,
  FilterSelect,
  ActiveFilterChips,
} from '../index';

describe('Componentes de Filtrado Híbridos Reutilizables', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('FilterSearchInput', () => {
    it('debe aplicar debounce antes de emitir onChange', () => {
      const handleChange = vi.fn();
      render(
        <FilterSearchInput
          label="Buscar por texto"
          value=""
          onChange={handleChange}
          debounceMs={300}
        />
      );

      const input = screen.getByLabelText('Buscar por texto');
      fireEvent.change(input, { target: { value: 'Inundación' } });

      // No se debe llamar inmediatamente
      expect(handleChange).not.toHaveBeenCalled();

      // Avanzar el reloj 290ms (aún no debería llamarse)
      act(() => {
        vi.advanceTimersByTime(290);
      });
      expect(handleChange).not.toHaveBeenCalled();

      // Completar los 300ms
      act(() => {
        vi.advanceTimersByTime(20);
      });
      expect(handleChange).toHaveBeenCalledWith('Inundación');
    });

    it('debe limpiar el texto inmediatamente al presionar el botón X', () => {
      const handleChange = vi.fn();
      render(
        <FilterSearchInput
          label="Buscar aviso"
          value="Picarte"
          onChange={handleChange}
        />
      );

      const clearBtn = screen.getByLabelText('Borrar búsqueda');
      fireEvent.click(clearBtn);

      expect(handleChange).toHaveBeenCalledWith('');
    });
  });

  describe('SegmentedButtonGroup', () => {
    it('debe renderizar las opciones y marcar la activa con aria-pressed=true', () => {
      const handleChange = vi.fn();
      const options = [
        { valor: 'TODOS', etiqueta: 'Todos' },
        { valor: 'DISPONIBLE', etiqueta: 'Disponible' },
        { valor: 'EN_MISION', etiqueta: 'En Misión' },
      ];

      render(
        <SegmentedButtonGroup
          label="Estado Operativo"
          options={options}
          value="DISPONIBLE"
          onChange={handleChange}
        />
      );

      const btnDisponible = screen.getByRole('button', { name: 'Disponible' });
      const btnTodos = screen.getByRole('button', { name: 'Todos' });

      expect(btnDisponible.getAttribute('aria-pressed')).toBe('true');
      expect(btnTodos.getAttribute('aria-pressed')).toBe('false');

      fireEvent.click(btnTodos);
      expect(handleChange).toHaveBeenCalledWith('TODOS');
    });
  });

  describe('FilterSelect (Combobox F-07)', () => {
    it('debe emitir el valor seleccionado y trabajar con nombres legibles', () => {
      const handleChange = vi.fn();
      const options = [
        { valor: 'TODAS', etiqueta: 'Todos los cuadrantes' },
        { valor: 'Norte', etiqueta: 'Norte' },
        { valor: 'Sur', etiqueta: 'Sur' },
      ];

      render(
        <FilterSelect
          id="select-cuadrante"
          label="Cuadrante Territorial"
          value="Norte"
          options={options}
          onChange={handleChange}
        />
      );

      const trigger = screen.getByRole('combobox');
      expect(trigger).toHaveTextContent('Norte');

      fireEvent.click(trigger);
      const listbox = screen.getByRole('listbox');
      const optionSur = within(listbox).getByText('Sur');
      fireEvent.click(optionSur);

      expect(handleChange).toHaveBeenCalledWith('Sur');
    });

    it('debe mostrar buscador interno cuando hay más de 8 opciones', () => {
      const options = Array.from({ length: 12 }, (_, i) => ({
        valor: `val-${i}`,
        etiqueta: `Opción ${i + 1}`,
      }));

      render(
        <FilterSelect
          id="select-muchas"
          label="Tipos de Afectación"
          value="val-0"
          options={options}
          onChange={vi.fn()}
        />
      );

      const trigger = screen.getByRole('combobox');
      fireEvent.click(trigger);

      const searchInput = screen.getByLabelText(/Buscar en Tipos de Afectación/i);
      expect(searchInput).toBeInTheDocument();

      fireEvent.change(searchInput, { target: { value: 'Opción 10' } });
      const listbox = screen.getByRole('listbox');
      expect(within(listbox).getByText('Opción 10')).toBeInTheDocument();
      expect(within(listbox).queryByText('Opción 2')).not.toBeInTheDocument();
    });

    it('debe permitir seleccionar opciones usando el teclado (ArrowDown y Enter)', () => {
      const handleChange = vi.fn();
      const options = [
        { valor: 'A', etiqueta: 'Opción A' },
        { valor: 'B', etiqueta: 'Opción B' },
      ];

      render(
        <FilterSelect
          id="select-teclado"
          label="Selector Teclado"
          value="A"
          options={options}
          onChange={handleChange}
        />
      );

      const trigger = screen.getByRole('combobox');
      fireEvent.keyDown(trigger, { key: 'ArrowDown' });

      const listbox = screen.getByRole('listbox');
      fireEvent.keyDown(listbox, { key: 'ArrowDown' });
      fireEvent.keyDown(listbox, { key: 'Enter' });

      expect(handleChange).toHaveBeenCalledWith('B');
    });
  });

  describe('ActiveFilterChips', () => {
    it('debe mostrar los chips con nombres visibles y permitir removerlos o limpiar todos', () => {
      const handleRemove = vi.fn();
      const handleClearAll = vi.fn();

      const chips = [
        {
          id: 'cuadrante',
          etiqueta: 'Cuadrante',
          valorVisible: 'Norte',
          onRemove: handleRemove,
          esCuadrante: true,
        },
      ];

      render(
        <ActiveFilterChips chips={chips} onClearAll={handleClearAll} />
      );

      expect(screen.getByText(/Norte/)).toBeDefined();

      const removeBtn = screen.getByLabelText(/quitar filtro.*cuadrante/i);
      fireEvent.click(removeBtn);
      expect(handleRemove).toHaveBeenCalled();

      const clearAllBtn = screen.getByRole('button', { name: /Limpiar todos los filtros/i });
      fireEvent.click(clearAllBtn);
      expect(handleClearAll).toHaveBeenCalled();
    });
  });

  describe('FilterBar', () => {
    beforeEach(() => {
      localStorage.clear();
    });

    it('debe iniciar colapsado por defecto y alternar entre expandido y colapsado al hacer clic en el botón toggle', () => {
      render(
        <FilterBar titulo="Filtros del Sistema" totalFiltrosActivos={2}>
          <div data-testid="contenido-filtros">Contenido de Filtros</div>
        </FilterBar>
      );

      // Inicialmente está colapsado
      expect(screen.queryByTestId('contenido-filtros')).toBeNull();
      expect(screen.getByText('Filtros del Sistema')).toBeDefined();
      expect(screen.getByTestId('badge-filtros-activos').textContent).toContain('2 activos');

      const toggleBtn = screen.getByTestId('btn-toggle-filtros');
      expect(toggleBtn.textContent).toContain('Expandir filtros');

      // Hacer clic para expandir
      fireEvent.click(toggleBtn);
      expect(screen.getByTestId('contenido-filtros')).toBeDefined();
      expect(toggleBtn.textContent).toContain('Minimizar filtros');

      // Hacer clic para minimizar nuevamente
      fireEvent.click(toggleBtn);
      expect(screen.queryByTestId('contenido-filtros')).toBeNull();
      expect(toggleBtn.textContent).toContain('Expandir filtros');
    });

    it('debe iniciar siempre colapsado aunque exista un valor previo en localStorage', () => {
      const storageKey = 'test:filtros:collapsed';
      localStorage.setItem(storageKey, 'false');

      render(
        <FilterBar storageKey={storageKey}>
          <div data-testid="contenido-siempre-colapsado">Contenido</div>
        </FilterBar>
      );

      expect(screen.queryByTestId('contenido-siempre-colapsado')).toBeNull();
      expect(screen.getByTestId('btn-toggle-filtros').textContent).toContain('Expandir filtros');
    });
  });
});
