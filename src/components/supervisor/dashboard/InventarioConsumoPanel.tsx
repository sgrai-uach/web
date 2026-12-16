'use client';

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Inbox, Package } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Chip from '@/components/ui/Chip';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/ui/Button';
import {
  CONFIG_ESTADOS_RECURSO,
  ModoPanelInventarioEnum,
  ORDEN_ESTADOS_RECURSO,
} from '@/lib/constants/dashboardEnums';
import {
  abreviarNombreDelegacion,
  pluralizar,
  type ResumenInventarioDashboard,
} from '@/types/dashboard';
import styles from './DashboardEstadistico.module.css';

export interface InventarioConsumoPanelProps {
  inventario: ResumenInventarioDashboard;
  onLimpiarFiltros?: () => void;
}

export const InventarioConsumoPanel: React.FC<InventarioConsumoPanelProps> = ({
  inventario,
  onLimpiarFiltros,
}) => {
  const [modo, setModo] = useState<ModoPanelInventarioEnum>(
    ModoPanelInventarioEnum.ALERTAS
  );
  const [estadoHover, setEstadoHover] = useState<{
    label: string;
    count: number;
  } | null>(null);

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
              Estado de dotación municipal y monitoreo de stock mínimo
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
  const segmentosBarra = ORDEN_ESTADOS_RECURSO.reduce<
    Array<{
      key: (typeof ORDEN_ESTADOS_RECURSO)[number];
      label: string;
      color: string;
      count: number;
      x: number;
      width: number;
    }>
  >((acc, estadoKey) => {
    const cfg = CONFIG_ESTADOS_RECURSO[estadoKey];
    const count = inventario.porEstado[estadoKey] ?? 0;
    if (count <= 0) return acc;
    const prev = acc[acc.length - 1];
    const x = prev ? prev.x + prev.width : 0;
    const width = (count / totalRecursos) * 500;
    acc.push({ key: estadoKey, label: cfg.label, color: cfg.color, count, x, width });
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
            {pluralizar(inventario.totalRecursos, 'recurso activo', 'recursos activos')} ·{' '}
            {inventario.porcentajeConsumo}% de unidades en uso
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <Chip variant={inventario.alertasBajoStock.length > 0 ? 'warning' : 'success'} size="md">
            {inventario.alertasBajoStock.length > 0
              ? `${inventario.alertasBajoStock.length} en Bajo Stock`
              : 'Stock Saludable'}
          </Chip>

          <div className={styles.panelTabs} role="group" aria-label="Vista de inventario">
            <button
              type="button"
              className={`${styles.panelTabBtn} ${
                modo === ModoPanelInventarioEnum.ALERTAS ? styles.panelTabActive : ''
              }`}
              aria-pressed={modo === ModoPanelInventarioEnum.ALERTAS}
              onClick={() => setModo(ModoPanelInventarioEnum.ALERTAS)}
            >
              Alertas ({inventario.alertasBajoStock.length})
            </button>
            <button
              type="button"
              className={`${styles.panelTabBtn} ${
                modo === ModoPanelInventarioEnum.DELEGACION ? styles.panelTabActive : ''
              }`}
              aria-pressed={modo === ModoPanelInventarioEnum.DELEGACION}
              onClick={() => setModo(ModoPanelInventarioEnum.DELEGACION)}
            >
              Por delegación
            </button>
          </div>
        </div>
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

      <div style={{ position: 'relative' }}>
        {estadoHover && (
          <div className={styles.chartTooltip} style={{ top: '-46px', right: 0 }} role="status">
            <div className={styles.chartTooltipTitle}>{estadoHover.label}</div>
            <div>{pluralizar(estadoHover.count, 'recurso', 'recursos')}</div>
          </div>
        )}
        <svg
          viewBox="0 0 500 22"
          style={{ width: '100%', height: '22px', display: 'block' }}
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
              tabIndex={0}
              onMouseEnter={() => setEstadoHover({ label: seg.label, count: seg.count })}
              onMouseLeave={() => setEstadoHover(null)}
              onFocus={() => setEstadoHover({ label: seg.label, count: seg.count })}
              onBlur={() => setEstadoHover(null)}
            />
          ))}
        </svg>
      </div>

      <ul className={styles.legendList} aria-label="Estados de inventario municipal">
        {ORDEN_ESTADOS_RECURSO.map((estadoKey) => {
          const cfg = CONFIG_ESTADOS_RECURSO[estadoKey];
          return (
            <li key={estadoKey} className={styles.legendItem}>
              <span
                className={styles.legendSwatch}
                style={{ backgroundColor: cfg.color }}
                aria-hidden="true"
              />
              <span>{`${cfg.label}: ${inventario.porEstado[estadoKey] ?? 0}`}</span>
            </li>
          );
        })}
      </ul>

      {modo === ModoPanelInventarioEnum.ALERTAS ? (
        <>
          <div className={styles.subSectionTitle}>
            <span>Recursos en alerta por bajo stock</span>
          </div>

          {inventario.alertasBajoStock.length === 0 ? (
            <div className={styles.sinAlertasBox} role="status">
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>
                Todos los recursos se encuentran por encima de su umbral mínimo configurado.
              </span>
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
                        <div className={styles.recursoMeta}>
                          {alerta.esIndividual ? 'Vehículo / Maquinaria' : 'Material / Insumo'}
                        </div>
                      </td>
                      <td
                        className={styles.celdaDelegacion}
                        title={alerta.delegacionNombre || 'Sin delegación'}
                      >
                        {abreviarNombreDelegacion(alerta.delegacionNombre)}
                      </td>
                      <td>
                        {alerta.cantidadDisponible} / {alerta.cantidadMinima}
                      </td>
                      <td>{alerta.porcentajeUso}%</td>
                      <td>
                        <Chip variant="warning" size="sm" icon={<AlertTriangle size={11} />}>
                          Bajo Stock
                        </Chip>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <>
          <div className={styles.subSectionTitle}>
            <span>Consumo de inventario por delegación</span>
          </div>

          {inventario.consumoPorDelegacion.length === 0 ? (
            <div className={styles.delegacionConsumoMeta}>
              No hay desglose territorial disponible para los recursos filtrados.
            </div>
          ) : (
            <div className={styles.delegacionConsumoList}>
              {inventario.consumoPorDelegacion.map((item) => {
                const ancho = Math.min(100, Math.max(0, item.porcentajeConsumo));
                return (
                  <div
                    key={item.delegacionId ?? item.delegacionNombre}
                    className={styles.delegacionConsumoItem}
                  >
                    <div className={styles.delegacionConsumoHeader}>
                      <strong title={item.delegacionNombre}>
                        {abreviarNombreDelegacion(item.delegacionNombre)}
                      </strong>
                      <span>
                        {item.porcentajeConsumo}% ({item.unidadesEnUso}/{item.unidadesInventario}{' '}
                        u.)
                      </span>
                    </div>
                    <div className={styles.tipologiaTrack}>
                      <div
                        className={styles.tipologiaFill}
                        style={{
                          width: `${Math.max(ancho > 0 ? 4 : 0, ancho)}%`,
                          backgroundColor:
                            item.recursosBajoStock > 0 ? '#E65100' : '#1B6F7D',
                        }}
                      />
                    </div>
                    <div className={styles.delegacionConsumoMeta}>
                      {pluralizar(item.totalRecursos, 'recurso', 'recursos')} ·{' '}
                      {item.recursosBajoStock > 0
                        ? pluralizar(
                            item.recursosBajoStock,
                            'alerta de bajo stock',
                            'alertas de bajo stock'
                          )
                        : 'Sin alertas de stock'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </article>
  );
};

export default InventarioConsumoPanel;
