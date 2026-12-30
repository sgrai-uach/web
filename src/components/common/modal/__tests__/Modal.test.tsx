import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Car } from 'lucide-react';
import {
  Modal,
  ModalSectionCard,
  ModalSummaryBox,
  ModalAlertBox,
  ModalKeyValueGrid,
  ModalFooterActions,
} from '../index';

describe('Modal estándar SGRAI (web)', () => {
  it('no renderiza nada cuando isOpen es false', () => {
    const { container } = render(
      <Modal isOpen={false} onClose={vi.fn()} title="Modal oculto">
        Contenido
      </Modal>
    );
    expect(container.firstChild).toBeNull();
  });

  it('renderiza diálogo accesible con cabecera, cuerpo, footer y subcomponentes', () => {
    render(
      <Modal
        isOpen={true}
        onClose={vi.fn()}
        title="Asignar Patrulla"
        subtitle="Despacho táctico"
        eyebrow="Operaciones"
        icon={<Car size={18} />}
        headerBadges={<span>INC-001</span>}
        footerNote="Nota de pie"
        footerActions={
          <ModalFooterActions>
            <button type="button">Confirmar</button>
          </ModalFooterActions>
        }
        testId="modal-prueba"
      >
        <ModalSummaryBox title="Incidente INC-001" badges={<span>Alta</span>}>
          <ModalKeyValueGrid
            items={[
              { label: 'Tipología', value: 'Anegamiento' },
              { label: 'Ubicación', value: 'Valdivia', fullWidth: true },
            ]}
          />
        </ModalSummaryBox>
        <ModalAlertBox variant="warning" title="Advertencia">
          Revise disponibilidad.
        </ModalAlertBox>
        <ModalSectionCard title="Dotación" badge={2} accent="teal">
          Contenido sección
        </ModalSectionCard>
      </Modal>
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby');
    expect(screen.getByText('Asignar Patrulla')).toBeInTheDocument();
    expect(screen.getByText('Despacho táctico')).toBeInTheDocument();
    expect(screen.getByText('Operaciones')).toBeInTheDocument();
    expect(screen.getByText('Incidente INC-001')).toBeInTheDocument();
    expect(screen.getByText('Anegamiento')).toBeInTheDocument();
    expect(screen.getByText('Revise disponibilidad.')).toBeInTheDocument();
    expect(screen.getByText('Contenido sección')).toBeInTheDocument();
    expect(screen.getByText('Nota de pie')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument();

    // Verifica que headerBadges se renderiza debajo del título y subtítulo
    const titleEl = screen.getByText('Asignar Patrulla');
    const badgeEl = screen.getByText('INC-001');
    expect(
      titleEl.compareDocumentPosition(badgeEl) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('cierra al presionar Escape y al hacer clic en el backdrop, respetando busy y defaultPrevented', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Modal isOpen={true} onClose={onClose} title="Prueba cierre" backdropTestId="modal-backdrop">
        Cuerpo
      </Modal>
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('modal-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);

    const preventHandler = (e: KeyboardEvent) => e.preventDefault();
    window.addEventListener('keydown', preventHandler, { capture: true });
    fireEvent.keyDown(window, { key: 'Escape' });
    window.removeEventListener('keydown', preventHandler, { capture: true });
    expect(onClose).toHaveBeenCalledTimes(2);

    rerender(
      <Modal
        isOpen={true}
        onClose={onClose}
        title="Prueba busy"
        busy={true}
        backdropTestId="modal-backdrop"
      >
        Cuerpo
      </Modal>
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.click(screen.getByTestId('modal-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('soporta estados loading, error con reintento y forbidden', () => {
    const onRetry = vi.fn();
    const { rerender } = render(
      <Modal isOpen={true} onClose={vi.fn()} title="Estado" loading loadingText="Cargando ficha...">
        Oculto
      </Modal>
    );
    expect(screen.getByText('Cargando ficha...')).toBeInTheDocument();
    expect(screen.queryByText('Oculto')).not.toBeInTheDocument();

    rerender(
      <Modal isOpen={true} onClose={vi.fn()} title="Estado" error="Falla de red" onRetry={onRetry}>
        Oculto
      </Modal>
    );
    expect(screen.getByText('Falla de red')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <Modal isOpen={true} onClose={vi.fn()} title="Estado" forbidden forbiddenMessage="Sin acceso">
        Oculto
      </Modal>
    );
    expect(screen.getByText('Sin acceso')).toBeInTheDocument();
  });

  it('envuelve body y footer en form cuando onSubmit está presente', () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <Modal
        isOpen={true}
        onClose={vi.fn()}
        title="Formulario"
        onSubmit={onSubmit}
        footerActions={<button type="submit">Enviar</button>}
      >
        <input aria-label="Campo" />
      </Modal>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
