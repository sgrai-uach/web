import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Hash, Info, MapPin } from 'lucide-react';
import {
  DetailDrawer,
  DetailSectionCard,
  DetailKeyValueGrid,
  DetailAlertBanner,
  DetailAuditMeta,
} from '../index';

describe('DetailDrawer y primitivas comunes', () => {
  it('no renderiza nada cuando isOpen es false', () => {
    render(
      <DetailDrawer
        isOpen={false}
        onClose={vi.fn()}
        entityLabel="Incidente"
        title="INC-2026-0001"
        testId="detail-drawer"
      >
        <div>Contenido</div>
      </DetailDrawer>
    );

    expect(screen.queryByTestId('detail-drawer')).toBeNull();
  });

  it('renderiza header, subtítulo, badges, tabs, cuerpo y footer estructurado sin doble botón de cerrar', () => {
    render(
      <DetailDrawer
        isOpen
        onClose={vi.fn()}
        size="lg"
        entityLabel="Incidente"
        entityIcon={<Hash size={12} />}
        title="INC-2026-0001"
        subtitle="Inundación · Centro"
        headerBadges={<span>Estado: Reportado</span>}
        headerMeta={<span>Creada: Hoy</span>}
        tabs={<div role="tablist">Pestañas</div>}
        footerNotice={<DetailAlertBanner variant="warning" title="Aviso contextual" />}
        footerNote={<span>Nota de pie</span>}
        footerActions={<button type="button">Acción Footer</button>}
        testId="detail-drawer"
      >
        <div>Cuerpo del drawer</div>
      </DetailDrawer>
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Incidente')).toBeInTheDocument();
    expect(screen.getByText('INC-2026-0001')).toBeInTheDocument();
    expect(screen.getByText('Inundación · Centro')).toBeInTheDocument();
    expect(screen.getByText('Estado: Reportado')).toBeInTheDocument();
    expect(screen.getByText('Creada: Hoy')).toBeInTheDocument();
    expect(screen.getByRole('tablist')).toBeInTheDocument();
    expect(screen.getByText('Cuerpo del drawer')).toBeInTheDocument();
    expect(screen.getByText('Aviso contextual')).toBeInTheDocument();
    expect(screen.getByText('Nota de pie')).toBeInTheDocument();
    expect(screen.getByText('Acción Footer')).toBeInTheDocument();
    expect(screen.getByTestId('detail-drawer-footer')).toBeInTheDocument();
  });

  it('omite el footer cuando footerNotice, footerNote y footerActions están vacíos', () => {
    render(
      <DetailDrawer
        isOpen
        onClose={vi.fn()}
        entityLabel="Cuadrilla"
        title="Cuadrilla Alpha"
      >
        <div>Contenido</div>
      </DetailDrawer>
    );

    expect(screen.queryByTestId('detail-drawer-footer')).toBeNull();
  });

  it('cierra al hacer clic en botón cerrar, backdrop o Escape, y respeta disableEscapeClose', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <DetailDrawer
        isOpen
        onClose={onClose}
        entityLabel="Cuadrilla"
        title="Cuadrilla Alpha"
        backdropTestId="drawer-backdrop"
        closeButtonTestId="drawer-close-btn"
      >
        <div>Contenido</div>
      </DetailDrawer>
    );

    fireEvent.click(screen.getByTestId('drawer-close-btn'));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('drawer-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(3);

    rerender(
      <DetailDrawer
        isOpen
        onClose={onClose}
        disableEscapeClose
        entityLabel="Cuadrilla"
        title="Cuadrilla Alpha"
      >
        <div>Contenido</div>
      </DetailDrawer>
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('renderiza estados loading, error con Reintentar y forbidden fail-closed sin fugar children', () => {
    const onRetry = vi.fn();
    const { rerender } = render(
      <DetailDrawer
        isOpen
        onClose={vi.fn()}
        entityLabel="Incidente"
        title="INC-2026-0002"
        loading
        loadingText="Cargando ficha..."
        loadingTestId="drawer-loading"
      >
        <div>Dato privado</div>
      </DetailDrawer>
    );

    expect(screen.getByTestId('drawer-loading')).toHaveTextContent('Cargando ficha...');
    expect(screen.queryByText('Dato privado')).toBeNull();

    rerender(
      <DetailDrawer
        isOpen
        onClose={vi.fn()}
        entityLabel="Incidente"
        title="INC-2026-0002"
        error="Fallo de red"
        errorTestId="drawer-error"
        onRetry={onRetry}
      >
        <div>Dato privado</div>
      </DetailDrawer>
    );

    expect(screen.getByTestId('drawer-error')).toHaveTextContent('Fallo de red');
    fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Dato privado')).toBeNull();

    rerender(
      <DetailDrawer
        isOpen
        onClose={vi.fn()}
        entityLabel="Cuadrilla"
        title="Cuadrilla Alpha"
        forbidden
        forbiddenMessage="Sin permisos suficientes"
        forbiddenTestId="drawer-forbidden"
        footerNotice={<div>Aviso secreto</div>}
        tabs={<div>Tab secreto</div>}
      >
        <div>Dato confidencial</div>
      </DetailDrawer>
    );

    expect(screen.getByTestId('drawer-forbidden')).toHaveTextContent('Sin permisos suficientes');
    expect(screen.queryByText('Dato confidencial')).toBeNull();
    expect(screen.queryByText('Aviso secreto')).toBeNull();
    expect(screen.queryByText('Tab secreto')).toBeNull();
  });

  it('soporta DetailSectionCard colapsable, DetailKeyValueGrid, DetailAlertBanner y DetailAuditMeta', () => {
    render(
      <div>
        <DetailSectionCard
          title="Ubicación"
          icon={<MapPin size={14} />}
          badge={2}
          collapsible
          defaultOpen={false}
        >
          <DetailKeyValueGrid
            items={[
              { label: 'Dirección', value: 'Av. Picarte 123', fullWidth: true },
              { label: 'Cuadrante', value: 'Centro' },
            ]}
          />
        </DetailSectionCard>
        <DetailAlertBanner
          variant="warning"
          icon={<Info size={14} />}
          title="Aviso"
          meta="Hoy"
        >
          Detalle del aviso
        </DetailAlertBanner>
        <DetailAuditMeta
          creadoEn="2026-06-01T10:00:00Z"
          actualizadoEn="2026-06-02T12:00:00Z"
          eliminadoEn="2026-06-03T15:00:00Z"
          actualizadoTestId="audit-updated"
          eliminadoTestId="audit-deleted"
        />
      </div>
    );

    const toggleBtn = screen.getByRole('button', { name: /Ubicación/i });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Av. Picarte 123')).toBeNull();

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Av. Picarte 123')).toBeInTheDocument();
    expect(screen.getByText('Centro')).toBeInTheDocument();
    expect(screen.getByText('Detalle del aviso')).toBeInTheDocument();
    expect(screen.getByTestId('audit-updated')).toBeInTheDocument();
    expect(screen.getByTestId('audit-deleted')).toBeInTheDocument();
  });

  it('DetailSectionCard renderiza el footer cuando está expandido y lo oculta al colapsar', () => {
    render(
      <DetailSectionCard
        title="Sección con pie"
        collapsible
        defaultOpen={false}
        footer={<button type="button">Acción de pie</button>}
      >
        <p>Contenido interno</p>
      </DetailSectionCard>
    );

    expect(screen.queryByRole('button', { name: 'Acción de pie' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Sección con pie/i }));
    expect(screen.getByRole('button', { name: 'Acción de pie' })).toBeInTheDocument();
  });
});
