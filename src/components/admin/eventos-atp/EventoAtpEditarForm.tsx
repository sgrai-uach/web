'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowLeft, Save } from 'lucide-react';
import Button from '@/components/ui/Button';
import Heading from '@/components/ui/Heading';
import InlineNotice from '@/components/ui/InlineNotice';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import EventoAtpDatosSection from './EventoAtpDatosSection';
import EventoAtpAlcanceSection from './EventoAtpAlcanceSection';
import EventoAtpCerrarModal from './EventoAtpCerrarModal';
import { useEventoAtpEdicionForm } from '@/hooks/useEventoAtpEdicionForm';
import { traducirCampoEventoAtp } from '@/lib/validations/eventoAtp';
import { ESTADO_EVENTO_ATP_LABEL } from '@/types/eventoAtp';
import type {
  EventoAtpDetalle,
  EventoAtpDetalleCompleto,
} from '@/types/eventoAtp';
import styles from './EventoAtpForm.module.css';

export interface EventoAtpEditarFormProps {
  evento: EventoAtpDetalleCompleto;
  basePath: string;
  onUpdated: (evento: EventoAtpDetalle) => void;
}

/**
 * Formulario de edición de un Evento ATP (H64).
 *
 * Precarga los datos actuales, reutiliza las secciones de H61 y agrega la
 * transición explícita ACTIVO -> FINALIZADO con confirmación y fecha real.
 */
export default function EventoAtpEditarForm({
  evento,
  basePath,
  onUpdated,
}: EventoAtpEditarFormProps) {
  const router = useRouter();

  const {
    formData,
    touched,
    clientErrors,
    serverFieldErrors,
    serverFieldErrorMap,
    serverError,
    isSubmitting,
    bloqueado,
    estadoSeleccionado,
    modalCierreAbierto,
    fechaTerminoReal,
    errorFechaTerminoReal,
    delegaciones,
    cargandoCatalogos,
    todasSeleccionadas,
    handleFieldChange,
    handleBlur,
    toggleDelegacion,
    seleccionarTodasDelegaciones,
    limpiarDelegaciones,
    handleEstadoChange,
    handleFechaTerminoRealChange,
    handleSubmit,
    handleConfirmarCierre,
    cancelarCierre,
  } = useEventoAtpEdicionForm({ evento, onUpdated });

  const errorNombre =
    (touched.nombre ? clientErrors.nombre : undefined) ||
    serverFieldErrorMap.nombre;
  const errorDescripcion =
    (touched.descripcion ? clientErrors.descripcion : undefined) ||
    serverFieldErrorMap.descripcion;
  const errorTipoAmenaza =
    (touched.tipoAmenaza ? clientErrors.tipoAmenaza : undefined) ||
    serverFieldErrorMap.tipoAmenaza ||
    serverFieldErrorMap.tipo_amenaza;
  const errorNivelAlerta =
    (touched.nivelAlerta ? clientErrors.nivelAlerta : undefined) ||
    serverFieldErrorMap.nivelAlerta ||
    serverFieldErrorMap.nivel_alerta;
  const errorFechaInicio =
    (touched.fechaInicio ? clientErrors.fechaInicio : undefined) ||
    serverFieldErrorMap.fechaInicio ||
    serverFieldErrorMap.fecha_inicio;
  const errorFechaTermino =
    (touched.fechaTermino ? clientErrors.fechaTermino : undefined) ||
    serverFieldErrorMap.fechaTermino ||
    serverFieldErrorMap.fecha_termino;
  const errorDelegacionIds =
    serverFieldErrorMap.delegacionIds || serverFieldErrorMap.delegacion_ids;

  const opcionesEstado = [
    {
      value: 'ACTIVO',
      label: `Activo (${ESTADO_EVENTO_ATP_LABEL.ACTIVO})`,
    },
    {
      value: 'FINALIZADO',
      label: 'Finalizar Evento ATP (solo lectura posterior)',
    },
  ];

  return (
    <>
      <form
        className={styles.form}
        onSubmit={handleSubmit}
        noValidate
        autoComplete="off"
        data-testid="form-editar-evento-atp"
      >
        {bloqueado ? (
          <InlineNotice variant="warning" title="Evento ATP en solo lectura">
            {evento.estado === 'FINALIZADO' ||
            evento.estado === 'CANCELADO' ? (
              <>
                El Evento ATP se encuentra en estado{' '}
                <strong>{ESTADO_EVENTO_ATP_LABEL[evento.estado]}</strong>. Los
                eventos finalizados o cancelados no admiten nuevas ediciones.
              </>
            ) : (
              <>
                El Evento ATP fue finalizado o modificado por otro usuario y
                quedó en <strong>solo lectura</strong>. Los eventos finalizados
                o cancelados no admiten nuevas ediciones.
              </>
            )}
          </InlineNotice>
        ) : null}

        {serverError ? (
          <InlineNotice
            variant="error"
            title="No fue posible actualizar el Evento ATP"
          >
            <div className={styles.serverErrorText}>{serverError}</div>
            {serverFieldErrors.length > 0 ? (
              <div className={styles.serverErrorDetails}>
                <div className={styles.serverErrorTitle}>
                  Se detectaron los siguientes campos con errores:
                </div>
                <ul className={styles.serverErrorList}>
                  {serverFieldErrors.map((error, index) => (
                    <li
                      key={`${error.campo ?? 'campo'}-${index}`}
                      className={styles.serverErrorItem}
                    >
                      {error.campo ? (
                        <strong>
                          {traducirCampoEventoAtp(error.campo)}:{' '}
                        </strong>
                      ) : null}
                      {error.mensaje}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </InlineNotice>
        ) : null}

        <fieldset
          className={styles.fieldsetReset}
          disabled={bloqueado || isSubmitting}
        >
          <EventoAtpDatosSection
            codigo={evento.codigo}
            codigoEditable={false}
            nombre={formData.nombre}
            descripcion={formData.descripcion}
            tipoAmenaza={formData.tipoAmenaza}
            nivelAlerta={formData.nivelAlerta}
            fechaInicio={formData.fechaInicio}
            fechaTermino={formData.fechaTermino}
            errorNombre={errorNombre}
            errorDescripcion={errorDescripcion}
            errorTipoAmenaza={errorTipoAmenaza}
            errorNivelAlerta={errorNivelAlerta}
            errorFechaInicio={errorFechaInicio}
            errorFechaTermino={errorFechaTermino}
            onChangeCodigo={() => undefined}
            onChangeNombre={(valor) => handleFieldChange('nombre', valor)}
            onChangeDescripcion={(valor) =>
              handleFieldChange('descripcion', valor)
            }
            onChangeTipoAmenaza={(valor) =>
              handleFieldChange('tipoAmenaza', valor)
            }
            onChangeNivelAlerta={(valor) =>
              handleFieldChange('nivelAlerta', valor)
            }
            onChangeFechaInicio={(valor) =>
              handleFieldChange('fechaInicio', valor)
            }
            onChangeFechaTermino={(valor) =>
              handleFieldChange('fechaTermino', valor)
            }
            onBlur={handleBlur}
          />

          <EventoAtpAlcanceSection
            delegaciones={delegaciones}
            delegacionIds={formData.delegacionIds}
            cargandoCatalogos={cargandoCatalogos}
            errorDelegacionIds={errorDelegacionIds}
            todasSeleccionadas={todasSeleccionadas}
            onToggleDelegacion={toggleDelegacion}
            onSeleccionarTodas={seleccionarTodasDelegaciones}
            onLimpiarDelegaciones={limpiarDelegaciones}
          />

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <AlertTriangle
                size={20}
                color="var(--color-primary-teal, #1B6F7D)"
                aria-hidden="true"
              />
              <div className={styles.sectionHeaderText}>
                <Heading as="h2" variant="h3" color="teal-dark" noMargin>
                  5. Estado y cierre del evento
                </Heading>
                <p className={styles.sectionHint}>
                  Solo se permite la transición explícita de Activo a
                  Finalizado. El cierre oficial exige la fecha real de término.
                </p>
              </div>
            </div>

            {bloqueado ? (
              <Input
                id="evento-atp-estado"
                label="Estado del evento"
                value={
                  evento.estado === 'FINALIZADO' ||
                  evento.estado === 'CANCELADO'
                    ? ESTADO_EVENTO_ATP_LABEL[evento.estado]
                    : 'No editable'
                }
                disabled
                helperText="El evento se encuentra cerrado y no admite nuevas ediciones."
              />
            ) : (
              <Select
                id="evento-atp-estado"
                label="Estado del evento"
                value={estadoSeleccionado}
                onChange={(event) =>
                  handleEstadoChange(
                    event.target.value as 'ACTIVO' | 'FINALIZADO'
                  )
                }
                options={opcionesEstado}
                disabled={isSubmitting}
                helperText="Los eventos finalizados no podrán reabrirse desde este formulario."
              />
            )}
          </section>
        </fieldset>

        <div className={styles.actions}>
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => router.push(`${basePath}/${evento.id}`)}
            disabled={isSubmitting}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{bloqueado ? 'Volver al detalle' : 'Cancelar'}</span>
          </Button>

          {!bloqueado ? (
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSubmitting}
            >
              <Save size={16} aria-hidden="true" />
              <span>
                {isSubmitting
                  ? 'Guardando cambios...'
                  : estadoSeleccionado === 'FINALIZADO'
                    ? 'Finalizar Evento ATP'
                    : 'Guardar cambios'}
              </span>
            </Button>
          ) : null}
        </div>
      </form>

      <EventoAtpCerrarModal
        isOpen={modalCierreAbierto}
        codigo={evento.codigo}
        nombre={formData.nombre}
        fechaTerminoReal={fechaTerminoReal}
        errorFechaTermino={errorFechaTerminoReal}
        serverError={serverError}
        serverFieldErrors={serverFieldErrors}
        bloqueado={bloqueado}
        isSubmitting={isSubmitting}
        onChangeFechaTermino={handleFechaTerminoRealChange}
        onCancel={cancelarCierre}
        onConfirm={handleConfirmarCierre}
      />
    </>
  );
}
