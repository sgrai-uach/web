'use client';

import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Inbox, Package } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Chip from '@/components/ui/Chip';
import EmptyState from '@/components/common/EmptyState';
import SortableTableHeader, {
  type SortDirection,
} from '@/components/common/SortableTableHeader';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import tableStyles from '@/components/common/StandardTable.module.css';
import Button from '@/components/ui/Button';
import {
  compararNumero,
  compararTextoEsCl,
  toggleSortDirection,
} from '@/lib/utils/tableSortUtils';
import {
  CONFIG_ESTADOS_RECURSO,
  ModoPanelInventarioEnum,
  ORDEN_ESTADOS_RECURSO,
} from '@/lib/constants/dashboardEnums';
import {
  abreviarNombreCuadrante,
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
  const [ordenCampo, setOrdenCampo] = useState<'nombre' | 'cantidadDisponible' | 'porcentajeUso'>('porcentajeUso');
  const [ordenDir, setOrdenDir] = useState<SortDirection>('desc');

  const handleSortAlertas = (campo: 'nombre' | 'cantidadDisponible' | 'porcentajeUso') => {
    const next = toggleSortDirection(ordenCampo, ordenDir, campo, [
      'porcentajeUso',
      'cantidadDisponible',
    ]);
    setOrdenCampo(next.field);
    setOrdenDir(next.direction);
  };

  const alertasOrdenadas = useMemo(() => {
    return [...inventario.alertasBajoStock].sort((a, b) => {
      switch (ordenCampo) {
        case 'nombre':
          return compararTextoEsCl(a.nombre, b.nombre, ordenDir);
        case 'cantidadDisponible':
          return compararNumero(a.cantidadDisponible, b.cantidadDisponible, ordenDir);
        case 'porcentajeUso':
        default:
          return compararNumero(a.porcentajeUso, b.porcentajeUso, ordenDir);
      }
    });
  }, [inventario.alertasBajoStock, ordenCampo, ordenDir]);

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
          description="No hay recursos logísticos registrados para el cuadrante o búsqueda aplicada."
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

        <div className={styles.inventarioHeaderControls}>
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
                modo === ModoPanelInventarioEnum.CUADRANTE ? styles.panelTabActive : ''
              }`}
              aria-pressed={modo === ModoPanelInventarioEnum.CUADRANTE}
              onClick={() => setModo(ModoPanelInventarioEnum.CUADRANTE)}
            >
              Por cuadrante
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

      <div className={styles.inventarioBarStage}>
        {estadoHover && (
          <div className={`${styles.chartTooltip} ${styles.inventarioBarTooltip}`} role="status">
            <div className={styles.chartTooltipTitle}>{estadoHover.label}</div>
            <div>{pluralizar(estadoHover.count, 'recurso', 'recursos')}</div>
          </div>
        )}
        <svg
          viewBox="0 0 500 22"
          className={styles.inventarioBarSvg}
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
            <div className={tableStyles.tableWrapper}>
              <table className={tableStyles.table} aria-label="Recursos en alerta por bajo stock">
                <thead>
                  <tr>
                    <SortableTableHeader
                      label="Recurso"
                      field="nombre"
                      activeField={ordenCampo}
                      direction={ordenDir}
                      onSort={handleSortAlertas}
                    />
                    <th scope="col">Cuadrante</th>
                    <SortableTableHeader
                      label="Disponible / Mín."
                      field="cantidadDisponible"
                      activeField={ordenCampo}
                      direction={ordenDir}
                      onSort={handleSortAlertas}
                    />
                    <SortableTableHeader
                      label="Uso"
                      field="porcentajeUso"
                      activeField={ordenCampo}
                      direction={ordenDir}
                      onSort={handleSortAlertas}
                    />
                    <th scope="col">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {alertasOrdenadas.map((alerta) => (
                    <tr key={alerta.id}>
                      <td>
                        <div className={tableStyles.cellStack}>
                          <span className={tableStyles.cellPrimaryDark}>{alerta.nombre}</span>
                          <span className={tableStyles.cellSecondary}>
                            {alerta.esIndividual ? 'Vehículo / Maquinaria' : 'Material / Insumo'}
                          </span>
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <TableCuadranteTag
                          nombre={abreviarNombreCuadrante(alerta.cuadranteNombre)}
                          vacioTexto="Sin cuadrante"
                        />
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {alerta.cantidadDisponible} / {alerta.cantidadMinima}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{alerta.porcentajeUso}%</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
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
            <span>Consumo de inventario por cuadrante</span>
          </div>

          {inventario.consumoPorCuadrante.length === 0 ? (
            <div className={styles.cuadranteConsumoMeta}>
              No hay desglose territorial disponible para los recursos filtrados.
            </div>
          ) : (
            <div className={styles.cuadranteConsumoList}>
              {inventario.consumoPorCuadrante.map((item) => {
                const ancho = Math.min(100, Math.max(0, item.porcentajeConsumo));
                return (
                  <div
                    key={item.cuadranteId ?? item.cuadranteNombre}
                    className={styles.cuadranteConsumoItem}
                  >
                    <div className={styles.cuadranteConsumoHeader}>
                      <strong title={item.cuadranteNombre}>
                        {abreviarNombreCuadrante(item.cuadranteNombre)}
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
                    <div className={styles.cuadranteConsumoMeta}>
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
