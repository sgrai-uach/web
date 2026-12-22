'use client';

import React from 'react';
import { X } from 'lucide-react';
import {
  NECESIDADES_BASICAS_FIBE,
  type DatosFichaFibe,
  type NecesidadBasicaCategoriaFibe,
  type TipoPanalesFibe,
} from '@/types/fibe';
import styles from '../RegistrarFichaFibeModal.module.css';

interface FibeSeccionNecesidadesEspecialesProps {
  datosFibe: DatosFichaFibe;
  onChangeDatos: (updater: (prev: DatosFichaFibe) => DatosFichaFibe) => void;
  erroresCampo: Record<string, string>;
  limpiarErrorCampo: (campo: string) => void;
  guardando: boolean;
}

const CAMPOS_CUIDADO = [
  ['atencionSaludGeneral', 'Atención de salud general'],
  ['apoyoSaludMental', 'Apoyo en salud mental'],
  ['ayudaTecnicaDiscapacidad', 'Ayuda técnica por discapacidad'],
  ['otroCantidad', 'Otro'],
] as const;

const CAMPOS_DEPENDENCIA = [
  ['electroDependencia', 'Electro dependencia'],
  ['oxigenoDependencia', 'Oxígeno dependencia'],
  ['insulinaDependencia', 'Insulina dependencia'],
  ['otroCantidad', 'Otro'],
] as const;

export default function FibeSeccionNecesidadesEspeciales({
  datosFibe,
  onChangeDatos,
  erroresCampo,
  limpiarErrorCampo,
  guardando,
}: FibeSeccionNecesidadesEspecialesProps) {
  const { cuidadoEspecial, dependencias, necesidadesBasicasPrioritarias } =
    datosFibe.necesidadesEspeciales;
  const maxIntegrantes = Math.max(1, datosFibe.composicionHogar.integrantes.length);

  const actualizarCuidadoArea = (
    campo: (typeof CAMPOS_CUIDADO)[number][0],
    cantidadRaw: number
  ) => {
    const val = Math.max(0, Math.min(500, Math.trunc(cantidadRaw || 0)));
    onChangeDatos((prev) => {
      const actual = prev.necesidadesEspeciales.cuidadoEspecial;
      const next = { ...actual, [campo]: val };
      const suma =
        next.atencionSaludGeneral +
        next.apoyoSaludMental +
        next.ayudaTecnicaDiscapacidad +
        next.otroCantidad;
      next.noSeRequiere = suma === 0;
      if (next.otroCantidad === 0) {
        next.otroDetalle = '';
      }
      return {
        ...prev,
        necesidadesEspeciales: {
          ...prev.necesidadesEspeciales,
          cuidadoEspecial: next,
        },
      };
    });
    limpiarErrorCampo(`datosFibe.necesidadesEspeciales.cuidadoEspecial.${campo}`);
    limpiarErrorCampo('datosFibe.necesidadesEspeciales.cuidadoEspecial.noSeRequiere');
  };

  const actualizarDependenciaArea = (
    campo: (typeof CAMPOS_DEPENDENCIA)[number][0],
    cantidadRaw: number
  ) => {
    const val = Math.max(0, Math.min(500, Math.trunc(cantidadRaw || 0)));
    onChangeDatos((prev) => {
      const actual = prev.necesidadesEspeciales.dependencias;
      const next = { ...actual, [campo]: val };
      const suma =
        next.electroDependencia +
        next.oxigenoDependencia +
        next.insulinaDependencia +
        next.otroCantidad;
      next.noPresenta = suma === 0;
      if (next.otroCantidad === 0) {
        next.otroDetalle = '';
      }
      return {
        ...prev,
        necesidadesEspeciales: {
          ...prev.necesidadesEspeciales,
          dependencias: next,
        },
      };
    });
    limpiarErrorCampo(`datosFibe.necesidadesEspeciales.dependencias.${campo}`);
    limpiarErrorCampo('datosFibe.necesidadesEspeciales.dependencias.noPresenta');
  };

  const obtenerPrioridadDe = (cat: NecesidadBasicaCategoriaFibe): 0 | 1 | 2 | 3 => {
    const found = necesidadesBasicasPrioritarias.find((n) => n.categoria === cat);
    return found ? found.prioridad : 0;
  };

  const toggleNecesidadBasica = (cat: NecesidadBasicaCategoriaFibe, marcar: boolean) => {
    onChangeDatos((prev) => {
      const lista = prev.necesidadesEspeciales.necesidadesBasicasPrioritarias;
      if (!marcar) {
        const filtradas = lista.filter((n) => n.categoria !== cat);
        return {
          ...prev,
          necesidadesEspeciales: {
            ...prev.necesidadesEspeciales,
            necesidadesBasicasPrioritarias: filtradas,
          },
        };
      }

      if (lista.some((n) => n.categoria === cat) || lista.length >= 3) {
        return prev;
      }

      const usadas = new Set(lista.map((n) => n.prioridad));
      const libre = ([1, 2, 3] as const).find((p) => !usadas.has(p));
      if (!libre) return prev;

      const nuevaLista = [
        ...lista,
        {
          prioridad: libre,
          categoria: cat,
          ...(cat === 'PANALES' ? { tipoPanales: 'NINO' as TipoPanalesFibe } : {}),
        },
      ].sort((a, b) => a.prioridad - b.prioridad);

      return {
        ...prev,
        necesidadesEspeciales: {
          ...prev.necesidadesEspeciales,
          necesidadesBasicasPrioritarias: nuevaLista,
        },
      };
    });
    limpiarErrorCampo('datosFibe.necesidadesEspeciales.necesidadesBasicasPrioritarias');
  };

  const cambiarPrioridadNecesidad = (
    cat: NecesidadBasicaCategoriaFibe,
    nuevaPrioridad: 0 | 1 | 2 | 3
  ) => {
    onChangeDatos((prev) => {
      const lista = prev.necesidadesEspeciales.necesidadesBasicasPrioritarias;
      const existente = lista.find((n) => n.categoria === cat);

      if (nuevaPrioridad === 0) {
        return {
          ...prev,
          necesidadesEspeciales: {
            ...prev.necesidadesEspeciales,
            necesidadesBasicasPrioritarias: lista.filter((n) => n.categoria !== cat),
          },
        };
      }

      const ocupante = lista.find(
        (n) => n.prioridad === nuevaPrioridad && n.categoria !== cat
      );

      let nuevaLista = lista.map((n) => ({ ...n }));

      if (existente) {
        if (ocupante) {
          nuevaLista = nuevaLista.map((n) =>
            n.categoria === ocupante.categoria
              ? { ...n, prioridad: existente.prioridad }
              : n.categoria === cat
                ? { ...n, prioridad: nuevaPrioridad }
                : n
          );
        } else {
          nuevaLista = nuevaLista.map((n) =>
            n.categoria === cat ? { ...n, prioridad: nuevaPrioridad } : n
          );
        }
      } else {
        if (lista.length >= 3) {
          return prev;
        }
        if (ocupante) {
          const usadas = new Set(lista.map((n) => n.prioridad));
          const libre = ([1, 2, 3] as const).find((p) => !usadas.has(p));
          if (libre) {
            nuevaLista = nuevaLista.map((n) =>
              n.categoria === ocupante.categoria ? { ...n, prioridad: libre } : n
            );
          }
        }
        nuevaLista.push({
          prioridad: nuevaPrioridad,
          categoria: cat,
          ...(cat === 'PANALES' ? { tipoPanales: 'NINO' as TipoPanalesFibe } : {}),
        });
      }

      nuevaLista.sort((a, b) => a.prioridad - b.prioridad);
      return {
        ...prev,
        necesidadesEspeciales: {
          ...prev.necesidadesEspeciales,
          necesidadesBasicasPrioritarias: nuevaLista,
        },
      };
    });
    limpiarErrorCampo('datosFibe.necesidadesEspeciales.necesidadesBasicasPrioritarias');
  };

  const toggleTipoPanales = (tipo: 'ADULTO' | 'NINO', checked: boolean) => {
    onChangeDatos((prev) => {
      const lista = prev.necesidadesEspeciales.necesidadesBasicasPrioritarias;
      const item = lista.find((n) => n.categoria === 'PANALES');
      if (!item) return prev;

      const actual = item.tipoPanales ?? 'NINO';
      let adulto = actual === 'ADULTO' || actual === 'AMBOS';
      let nino = actual === 'NINO' || actual === 'AMBOS';

      if (tipo === 'ADULTO') adulto = checked;
      else nino = checked;

      if (!adulto && !nino) {
        return prev;
      }

      const nuevoTipo: TipoPanalesFibe =
        adulto && nino ? 'AMBOS' : adulto ? 'ADULTO' : 'NINO';

      return {
        ...prev,
        necesidadesEspeciales: {
          ...prev.necesidadesEspeciales,
          necesidadesBasicasPrioritarias: lista.map((n) =>
            n.categoria === 'PANALES' ? { ...n, tipoPanales: nuevoTipo } : n
          ),
        },
      };
    });
  };

  const itemPanales = necesidadesBasicasPrioritarias.find((n) => n.categoria === 'PANALES');
  const panalesAdulto =
    itemPanales?.tipoPanales === 'ADULTO' || itemPanales?.tipoPanales === 'AMBOS';
  const panalesNino =
    itemPanales?.tipoPanales === 'NINO' || itemPanales?.tipoPanales === 'AMBOS';

  return (
    <div className={styles.formGrid}>
      <div className={styles.sectionBox}>
        <div className={styles.sectionHeader}>
          <h4 className={styles.sectionTitle}>3. Necesidades Especiales</h4>
        </div>

        <div className={styles.fieldRow}>
          <div className={styles.fieldGroup}>
            <span className={styles.label}>
              ¿Alguien necesita cuidado especial en alguna(s) de las siguientes áreas?
              <span className={styles.requiredMark}>*</span>
            </span>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={cuidadoEspecial.noSeRequiere}
                disabled={guardando}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onChangeDatos((prev) => ({
                    ...prev,
                    necesidadesEspeciales: {
                      ...prev.necesidadesEspeciales,
                      cuidadoEspecial: {
                        ...prev.necesidadesEspeciales.cuidadoEspecial,
                        noSeRequiere: checked,
                        ...(checked
                          ? {
                              atencionSaludGeneral: 0,
                              apoyoSaludMental: 0,
                              ayudaTecnicaDiscapacidad: 0,
                              otroCantidad: 0,
                              otroDetalle: '',
                            }
                          : {}),
                      },
                    },
                  }));
                  limpiarErrorCampo(
                    'datosFibe.necesidadesEspeciales.cuidadoEspecial.noSeRequiere'
                  );
                }}
              />
              <span>No se requiere cuidado</span>
            </label>
            {erroresCampo['datosFibe.necesidadesEspeciales.cuidadoEspecial.noSeRequiere'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.necesidadesEspeciales.cuidadoEspecial.noSeRequiere']}
              </span>
            )}

            {CAMPOS_CUIDADO.map(([campo, label]) => {
              const cantidad = cuidadoEspecial[campo];
              const errKey = `datosFibe.necesidadesEspeciales.cuidadoEspecial.${campo}`;
              return (
                <div key={campo} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div className={styles.qtyRow}>
                    <label className={styles.checkboxLabel} style={{ fontSize: '13px' }}>
                      <input
                        type="checkbox"
                        checked={cantidad > 0}
                        disabled={guardando}
                        onChange={(e) =>
                          actualizarCuidadoArea(campo, e.target.checked ? Math.max(1, cantidad) : 0)
                        }
                      />
                      <span>{label}</span>
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span className={styles.helperText}>N°</span>
                      <input
                        aria-label={`N° ${label}`}
                        type="number"
                        min={0}
                        max={maxIntegrantes}
                        disabled={guardando}
                        value={cantidad}
                        onChange={(e) => actualizarCuidadoArea(campo, Number(e.target.value))}
                        className={`${styles.qtyInput} ${erroresCampo[errKey] ? styles.inputError : ''}`}
                      />
                    </div>
                  </div>
                  {erroresCampo[errKey] && (
                    <span role="alert" className={styles.fieldError}>
                      {erroresCampo[errKey]}
                    </span>
                  )}
                </div>
              );
            })}

            {cuidadoEspecial.otroCantidad > 0 && (
              <input
                type="text"
                placeholder="Especifique otro cuidado especial*"
                value={cuidadoEspecial.otroDetalle ?? ''}
                disabled={guardando}
                onChange={(e) => {
                  const val = e.target.value;
                  onChangeDatos((prev) => ({
                    ...prev,
                    necesidadesEspeciales: {
                      ...prev.necesidadesEspeciales,
                      cuidadoEspecial: {
                        ...prev.necesidadesEspeciales.cuidadoEspecial,
                        otroDetalle: val,
                      },
                    },
                  }));
                  limpiarErrorCampo('datosFibe.necesidadesEspeciales.cuidadoEspecial.otroDetalle');
                }}
                className={styles.input}
              />
            )}
            {erroresCampo['datosFibe.necesidadesEspeciales.cuidadoEspecial.otroDetalle'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.necesidadesEspeciales.cuidadoEspecial.otroDetalle']}
              </span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <span className={styles.label}>
              ¿Alguien presenta alguna de las siguientes dependencias?
              <span className={styles.requiredMark}>*</span>
            </span>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={dependencias.noPresenta}
                disabled={guardando}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onChangeDatos((prev) => ({
                    ...prev,
                    necesidadesEspeciales: {
                      ...prev.necesidadesEspeciales,
                      dependencias: {
                        ...prev.necesidadesEspeciales.dependencias,
                        noPresenta: checked,
                        ...(checked
                          ? {
                              electroDependencia: 0,
                              oxigenoDependencia: 0,
                              insulinaDependencia: 0,
                              otroCantidad: 0,
                              otroDetalle: '',
                            }
                          : {}),
                      },
                    },
                  }));
                  limpiarErrorCampo('datosFibe.necesidadesEspeciales.dependencias.noPresenta');
                }}
              />
              <span>No se presenta dependencia</span>
            </label>
            {erroresCampo['datosFibe.necesidadesEspeciales.dependencias.noPresenta'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.necesidadesEspeciales.dependencias.noPresenta']}
              </span>
            )}

            {CAMPOS_DEPENDENCIA.map(([campo, label]) => {
              const cantidad = dependencias[campo];
              const errKey = `datosFibe.necesidadesEspeciales.dependencias.${campo}`;
              return (
                <div key={campo} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div className={styles.qtyRow}>
                    <label className={styles.checkboxLabel} style={{ fontSize: '13px' }}>
                      <input
                        type="checkbox"
                        checked={cantidad > 0}
                        disabled={guardando}
                        onChange={(e) =>
                          actualizarDependenciaArea(
                            campo,
                            e.target.checked ? Math.max(1, cantidad) : 0
                          )
                        }
                      />
                      <span>{label}</span>
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span className={styles.helperText}>N°</span>
                      <input
                        aria-label={`N° ${label}`}
                        type="number"
                        min={0}
                        max={maxIntegrantes}
                        disabled={guardando}
                        value={cantidad}
                        onChange={(e) => actualizarDependenciaArea(campo, Number(e.target.value))}
                        className={`${styles.qtyInput} ${erroresCampo[errKey] ? styles.inputError : ''}`}
                      />
                    </div>
                  </div>
                  {erroresCampo[errKey] && (
                    <span role="alert" className={styles.fieldError}>
                      {erroresCampo[errKey]}
                    </span>
                  )}
                </div>
              );
            })}

            {dependencias.otroCantidad > 0 && (
              <input
                type="text"
                placeholder="Especifique otra dependencia*"
                value={dependencias.otroDetalle ?? ''}
                disabled={guardando}
                onChange={(e) => {
                  const val = e.target.value;
                  onChangeDatos((prev) => ({
                    ...prev,
                    necesidadesEspeciales: {
                      ...prev.necesidadesEspeciales,
                      dependencias: {
                        ...prev.necesidadesEspeciales.dependencias,
                        otroDetalle: val,
                      },
                    },
                  }));
                  limpiarErrorCampo('datosFibe.necesidadesEspeciales.dependencias.otroDetalle');
                }}
                className={styles.input}
              />
            )}
            {erroresCampo['datosFibe.necesidadesEspeciales.dependencias.otroDetalle'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.necesidadesEspeciales.dependencias.otroDetalle']}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className={styles.sectionBox}>
        <div className={styles.sectionHeader}>
          <h4 className={styles.sectionTitle}>
            Enumere según su prioridad un máximo de tres necesidades básicas producto de la emergencia
          </h4>
          <span className={styles.helperText} style={{ fontWeight: 700, color: '#14505A' }}>
            Seleccionadas: {necesidadesBasicasPrioritarias.length} / 3
          </span>
        </div>

        {necesidadesBasicasPrioritarias.length > 0 && (
          <div className={styles.prioridadSummaryBar}>
            {necesidadesBasicasPrioritarias.map((n) => {
              const label =
                NECESIDADES_BASICAS_FIBE.find((c) => c.value === n.categoria)?.label ||
                n.categoria;
              return (
                <span key={n.categoria} className={styles.prioridadChip}>
                  <strong>{n.prioridad}°</strong> {label}
                  <button
                    type="button"
                    aria-label={`Quitar necesidad ${label}`}
                    className={styles.prioridadChipRemove}
                    disabled={guardando}
                    onClick={() => toggleNecesidadBasica(n.categoria, false)}
                  >
                    <X size={12} />
                  </button>
                </span>
              );
            })}
          </div>
        )}

        {erroresCampo['datosFibe.necesidadesEspeciales.necesidadesBasicasPrioritarias'] && (
          <span role="alert" className={styles.fieldError}>
            {erroresCampo['datosFibe.necesidadesEspeciales.necesidadesBasicasPrioritarias']}
          </span>
        )}

        <div className={styles.checkGrid}>
          {NECESIDADES_BASICAS_FIBE.map((item) => {
            const prioActual = obtenerPrioridadDe(item.value);
            const seleccionada = prioActual !== 0;
            const bloqueadaPorLimite =
              !seleccionada && necesidadesBasicasPrioritarias.length >= 3;

            return (
              <div
                key={item.value}
                className={`${styles.qtyRow} ${seleccionada ? styles.qtyRowSelected : ''}`}
              >
                <label className={styles.checkboxLabel} style={{ fontSize: '13px', flex: 1 }}>
                  <input
                    type="checkbox"
                    aria-label={`Seleccionar ${item.label}`}
                    checked={seleccionada}
                    disabled={guardando || bloqueadaPorLimite}
                    onChange={(e) => toggleNecesidadBasica(item.value, e.target.checked)}
                  />
                  <span>{item.label}</span>
                </label>
                <select
                  aria-label={`Prioridad ${item.label}`}
                  value={prioActual}
                  disabled={guardando || bloqueadaPorLimite}
                  onChange={(e) =>
                    cambiarPrioridadNecesidad(
                      item.value,
                      Number(e.target.value) as 0 | 1 | 2 | 3
                    )
                  }
                  className={styles.qtyInput}
                >
                  <option value={0}>—</option>
                  <option value={1}>1°</option>
                  <option value={2}>2°</option>
                  <option value={3}>3°</option>
                </select>
              </div>
            );
          })}
        </div>

        {itemPanales && (
          <div className={styles.radioGroup}>
            <span className={styles.label}>
              Tipo de pañales<span className={styles.requiredMark}>*</span>:
            </span>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={panalesAdulto}
                disabled={guardando}
                onChange={(e) => toggleTipoPanales('ADULTO', e.target.checked)}
              />
              <span>Adulto</span>
            </label>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={panalesNino}
                disabled={guardando}
                onChange={(e) => toggleTipoPanales('NINO', e.target.checked)}
              />
              <span>Niño</span>
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
