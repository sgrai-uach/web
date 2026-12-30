'use client';

import React from 'react';
import { MapPin, Building2, CheckCircle2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import Heading from '@/components/ui/Heading';
import { obtenerNombreCuadrante } from '@/lib/utils/cuadranteUtils';
import type { CuadranteEventoAtpOption } from '@/types/eventoAtp';
import styles from './EventoAtpForm.module.css';

export interface EventoAtpAlcanceSectionProps {
  cuadrantes: CuadranteEventoAtpOption[];
  cuadranteIds: string[];
  cargandoCatalogos?: boolean;
  errorCuadranteIds?: string;
  todasSeleccionadas: boolean;
  onToggleCuadrante: (cuadranteId: string) => void;
  onSeleccionarTodas: () => void;
  onLimpiarCuadrantes: () => void;
}

export default function EventoAtpAlcanceSection({
  cuadrantes,
  cuadranteIds,
  cargandoCatalogos = false,
  errorCuadranteIds,
  todasSeleccionadas,
  onToggleCuadrante,
  onSeleccionarTodas,
  onLimpiarCuadrantes,
}: EventoAtpAlcanceSectionProps) {
  const nombresSeleccionados = cuadrantes
    .filter((cuadrante) => cuadranteIds.includes(cuadrante.id))
    .map((cuadrante) =>
      obtenerNombreCuadrante(cuadrante.nombre || cuadrante.codigo, cuadrante.nombre)
    );

  return (
    <section
      className={styles.section}
      aria-labelledby="evento-atp-alcance-title"
    >
      <div className={styles.sectionHeader}>
        <MapPin
          size={20}
          color="var(--color-primary-teal, #1B6F7D)"
          aria-hidden="true"
        />
        <div className={styles.sectionHeaderText}>
          <Heading as="h2" variant="h3" color="teal-dark" noMargin>
            <span id="evento-atp-alcance-title">
              4. Alcance territorial del evento
            </span>
          </Heading>
          <p className={styles.sectionHint}>
            Seleccione una o varias cuadrantes afectadas. Si no selecciona
            ninguna, el evento tendrá alcance comunal centralizado.
          </p>
        </div>
      </div>

      <div className={styles.alcanceToolbar}>
        <div className={styles.alcanceAcciones}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSeleccionarTodas}
            disabled={cargandoCatalogos || cuadrantes.length === 0}
          >
            Seleccionar todas
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onLimpiarCuadrantes}
            disabled={cuadranteIds.length === 0}
          >
            Limpiar selección
          </Button>
        </div>
        <span className={styles.alcanceContador}>
          {cuadranteIds.length} de {cuadrantes.length} cuadrantes
          seleccionadas
        </span>
      </div>

      {cargandoCatalogos ? (
        <p className={styles.sectionHint} role="status">
          Cargando cuadrantes municipales...
        </p>
      ) : (
        <div className={styles.cuadrantes}>
          {cuadrantes.map((cuadrante) => {
            const seleccionada = cuadranteIds.includes(cuadrante.id);
            const nombre = obtenerNombreCuadrante(
              cuadrante.nombre || cuadrante.codigo,
              cuadrante.nombre
            );
            return (
              <label
                key={cuadrante.id}
                className={`${styles.cuadranteOpcion} ${
                  seleccionada ? styles.cuadranteOpcionSeleccionada : ''
                }`}
              >
                <input
                  type="checkbox"
                  value={cuadrante.id}
                  checked={seleccionada}
                  onChange={() => onToggleCuadrante(cuadrante.id)}
                />
                <span className={styles.cuadranteTexto}>
                  <span className={styles.cuadranteNombre}>{nombre}</span>
                  {cuadrante.codigo && (
                    <span className={styles.cuadranteCodigo}>
                      {cuadrante.codigo}
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      )}

      {errorCuadranteIds && (
        <p className={styles.errorGeneral} role="alert">
          {errorCuadranteIds}
        </p>
      )}

      <div className={styles.alcanceResumen}>
        {todasSeleccionadas ? (
          <CheckCircle2
            size={18}
            color="var(--color-primary-teal, #1B6F7D)"
            aria-hidden="true"
          />
        ) : (
          <Building2
            size={18}
            color="var(--color-primary-teal, #1B6F7D)"
            aria-hidden="true"
          />
        )}
        <span>
          {nombresSeleccionados.length > 0 ? (
            <>
              <strong>Territorio afectado:</strong>{' '}
              {nombresSeleccionados.join(', ')}.
            </>
          ) : (
            <>
              <strong>Alcance comunal centralizado:</strong> el evento no se
              restringe a un cuadrante y aplica a todo el territorio de
              Valdivia.
            </>
          )}
        </span>
      </div>
    </section>
  );
}
