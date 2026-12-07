'use client';

import React from 'react';
import { AlertTriangle, CheckCircle2, Inbox, Package } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Chip from '@/components/ui/Chip';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/ui/Button';
import type { ResumenInventarioDashboard } from '@/types/dashboard';
import styles from './DashboardEstadistico.module.css';

const ESTADOS_INVENTARIO = [
  { key: 'DISPONIBLE', label: 'Disponible', color: '#2E7D32' },
  { key: 'ASIGNADO', label: 'Asignado', color: '#1B6F7D' },
  { key: 'BAJO_STOCK', label: 'Bajo Stock', color: '#E65100' },
  { key: 'EN_MANTENCION', label: 'Mantención', color: '#4FAE9B' },
  { key: 'NO_DISPONIBLE', label: 'No Disponible', color: '#D32F2F' },
] as const;

export interface InventarioConsumoPanelProps {
  inventario: ResumenInventarioDashboard;
  onLimpiarFiltros?: () => void;
}

export const InventarioConsumoPanel: React.FC<InventarioConsumoPanelProps> = ({
  inventario,
  onLimpiarFiltros,
}) => {
  if (inventario.totalRecursos === 0) {
    return (
      <article className={styles.panelCard}>
        <div className={styles.panelHeader}>
          <div className={styles.panelTitleGroup}>
            <div className={styles.panelTitleRow}>
              <Package size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
              <Heading as="h2" variant="h4" color="teal-dark" noMargin>
                Consumo de Inventario y Alertas
              </Heading>
            </div>
            <p className={styles.panelSubtitle}>
              Estado de dotación municipal y monitoreo de umbral BAJO_STOCK
            </p>
          </div>
        </div>
        <EmptyState
          icon={<Inbox size={28} />}
          title="Sin recursos coincidentes"
          description="No hay recursos logísticos registrados para la delegación o búsqueda aplicada."
          action={
            onLimpiarFiltros ? (
              <Button variant="outline" size="sm" onClick={onLimpiarFiltros}>
                Limpiar Filtros
              </Button>
            ) : undefined
          }
        />
      </article>
    );
  }

  const totalRecursos = Math.max(inventario.totalRecursos, 1);
  const segmentosBarra = ESTADOS_INVENTARIO.reduce<
    Array<{
      key: (typeof ESTADOS_INVENTARIO)[number]['key'];
      label: string;
      color: string;
      count: number;
      x: number;
      width: number;
    }>
  >((acc, est) => {
    const count = inventario.porEstado[est.key] ?? 0;
    if (count <= 0) return acc;
    const prev = acc[acc.length - 1];
    const x = prev ? prev.x + prev.width : 0;
    const width = (count / totalRecursos) * 500;
    acc.push({ ...est, count, x, width });
    return acc;
  }, []);

  return (
    <article className={styles.panelCard}>
      <div className={styles.panelHeader}>
        <div className={styles.panelTitleGroup}>
          <div className={styles.panelTitleRow}>
            <Package size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
            <Heading as="h2" variant="h4" color="teal-dark" noMargin>
              Consumo de Inventario y Alertas
            </Heading>
          </div>
          <p className={styles.panelSubtitle}>
            {inventario.totalRecursos} recursos activos · {inventario.porcentajeConsumo}% de
            unidades en uso
          </p>
        </div>
        <Chip variant={inventario.alertasBajoStock.length > 0 ? 'warning' : 'success'} size="md">
          {inventario.alertasBajoStock.length > 0
            ? `${inventario.alertasBajoStock.length} en Bajo Stock`
            : 'Stock Saludable'}
        </Chip>
      </div>

      <div className={styles.inventarioResumenRow}>
        <div className={styles.inventarioStatBox}>
          <div className={styles.inventarioStatLabel}>Inventario Total</div>
          <div className={styles.inventarioStatValue}>{inventario.totalUnidadesInventario} u.</div>
        </div>
        <div className={styles.inventarioStatBox}>
          <div className={styles.inventarioStatLabel}>En Uso / Terreno</div>
          <div className={styles.inventarioStatValue}>{inventario.totalUnidadesEnUso} u.</div>
        </div>
        <div className={styles.inventarioStatBox}>
          <div className={styles.inventarioStatLabel}>Disponible</div>
          <div className={styles.inventarioStatValue}>{inventario.totalUnidadesDisponible} u.</div>
        </div>
      </div>

      <div>
        <svg
          viewBox="0 0 500 22"
          className={styles.chartSvg}
          role="img"
          aria-label="Distribución proporcional de recursos por estado operativo"
        >
          {segmentosBarra.map((seg) => (
            <rect
              key={seg.key}
              x={seg.x}
              y={0}
              width={seg.width}
              height={22}
              fill={seg.color}
            >
              <title>{`${seg.label}: ${seg.count} recurso(s)`}</title>
            </rect>
          ))}
        </svg>
      </div>

      <ul className={styles.legendList} aria-label="Estados de inventario municipal">
        {ESTADOS_INVENTARIO.map((est) => (
          <li key={est.key} className={styles.legendItem}>
            <span
              className={styles.legendSwatch}
              style={{ backgroundColor: est.color }}
              aria-hidden="true"
            />
            <span>{`${est.label}: ${inventario.porEstado[est.key] ?? 0}`}</span>
          </li>
        ))}
      </ul>

      <div className={styles.subSectionTitle}>
        <span>Recursos en Alerta por Bajo Stock (BAJO_STOCK)</span>
      </div>

      {inventario.alertasBajoStock.length === 0 ? (
        <div className={styles.sinAlertasBox} role="status">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>Todos los recursos se encuentran por encima de su umbral mínimo configurado.</span>
        </div>
      ) : (
        <div className={styles.tablaWrapper}>
          <table className={styles.tablaAlertas}>
            <thead>
              <tr>
                <th>Recurso</th>
                <th>Delegación</th>
                <th>Disponible / Mín.</th>
                <th>Uso</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {inventario.alertasBajoStock.map((alerta) => (
                <tr key={alerta.id}>
                  <td>
                    <strong>{alerta.nombre}</strong>
                  </td>
                  <td>{alerta.delegacionNombre || 'Sin delegación'}</td>
                  <td>
                    {alerta.cantidadDisponible} / {alerta.cantidadMinima}
                  </td>
                  <td>{alerta.porcentajeUso}%</td>
                  <td>
                    <Chip
                      variant="warning"
                      size="sm"
                      icon={<AlertTriangle size={11} />}
                    >
                      Bajo Stock
                    </Chip>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
};

export default InventarioConsumoPanel;
