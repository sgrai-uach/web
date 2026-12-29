'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Car,
  Shield,
  Save,
  Check,
  MapPin,
  Truck,
  Users,
  UserCheck,
} from 'lucide-react';
import { Modal, ModalAlertBox, ModalFooterActions, ModalSectionCard, ModalSummaryBox } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { obtenerNombreCuadrante } from '@/lib/utils/cuadranteUtils';
import { traducirNombreCampo } from '@/lib/utils/errorUtils';
import { useEditarPatrullaForm } from '@/hooks/useEditarPatrullaForm';
import PatrullaCuadranteSection from './PatrullaCuadranteSection';
import PatrullaVehiculoSection from './PatrullaVehiculoSection';
import PatrullaDotacionSection from './PatrullaDotacionSection';
import type { PatrullaVerificadoraDTO } from '@/types/patrullas';
import styles from './PatrullaForm.module.css';

export interface PatrullaEditarModalProps {
  isOpen: boolean;
  patrulla: PatrullaVerificadoraDTO | null;
  onClose: () => void;
  onPatrullaActualizada?: (patrulla: PatrullaVerificadoraDTO) => void;
}

export const PatrullaEditarModal: React.FC<PatrullaEditarModalProps> = ({
  isOpen,
  patrulla,
  onClose,
  onPatrullaActualizada,
}) => {
  if (!isOpen || !patrulla) return null;

  return (
    <PatrullaEditarModalInner
      patrulla={patrulla}
      onClose={onClose}
      onPatrullaActualizada={onPatrullaActualizada}
    />
  );
};

interface PatrullaEditarModalInnerProps {
  patrulla: PatrullaVerificadoraDTO;
  onClose: () => void;
  onPatrullaActualizada?: (patrulla: PatrullaVerificadoraDTO) => void;
}

const PatrullaEditarModalInner: React.FC<PatrullaEditarModalInnerProps> = ({
  patrulla,
  onClose,
  onPatrullaActualizada,
}) => {
  const [modalConfirmarAbierto, setModalConfirmarAbierto] = useState(false);

  const {
    formData,
    touched,
    cuadrantes,
    vehiculosDisponibles,
    personalElegible,
    mapaPatrullasPorPersonal,
    mapaPatrullasPorVehiculo,
    cargandoCatalogos,
    errorCatalogos,
    serverError,
    esConflicto,
    serverFieldErrors,
    isSubmitting,
    isValid,
    clientErrors,
    estaBloqueada,
    mensajeBloqueo,
    recargarDatos,
    handleNombreChange,
    handleCuadranteChange,
    handleVehiculoChange,
    handleTogglePersonal,
    handleLiderChange,
    handleBlur,
    handleConfirmSave,
  } = useEditarPatrullaForm(patrulla, (actualizada) => {
    onPatrullaActualizada?.(actualizada);
    setModalConfirmarAbierto(false);
    onClose();
  });

  // Recargar datos actualizados al abrir el modal
  useEffect(() => {
    recargarDatos();
  }, [recargarDatos]);

  // Detección de asignaciones compartidas (deduplicadas por ID)
  const otrasPatrullasVehiculo = React.useMemo(() => {
    if (!formData.vehiculoId) return [];
    const lista = (mapaPatrullasPorVehiculo[formData.vehiculoId] || []).filter((p) => p.id !== patrulla.id);
    const unicas = new Map<string, { id: string; codigo?: string; nombre: string }>();
    for (const p of lista) {
      if (!unicas.has(p.id)) unicas.set(p.id, p);
    }
    return Array.from(unicas.values());
  }, [formData.vehiculoId, mapaPatrullasPorVehiculo, patrulla.id]);

  const integrantesConOtrasPatrullas = React.useMemo(() => {
    return formData.personalIds
      .map((id) => {
        const funcionario = personalElegible.find((p) => p.personal_id === id);
        const asignaciones = (mapaPatrullasPorPersonal[id] || []).filter((p) => p.id !== patrulla.id);
        const unicas = new Map<string, { id: string; codigo?: string; nombre: string }>();
        for (const p of asignaciones) {
          if (!unicas.has(p.id)) unicas.set(p.id, p);
        }
        return {
          id,
          nombre: funcionario ? `${funcionario.nombres} ${funcionario.apellidos}` : id,
          patrullas: Array.from(unicas.values()),
        };
      })
      .filter((item) => item.patrullas.length > 0);
  }, [formData.personalIds, mapaPatrullasPorPersonal, personalElegible, patrulla.id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || estaBloqueada) return;
    setModalConfirmarAbierto(true);
  };

  const cuadranteSeleccionada = cuadrantes.find((d) => d.id === formData.cuadranteId);
  const vehiculoSeleccionado = vehiculosDisponibles.find((v) => v.id === formData.vehiculoId);
  const liderSeleccionado = personalElegible.find((p) => p.usuario_id === formData.usuarioLiderId);

  return (
    <>
      <Modal
        isOpen={true}
        onClose={onClose}
        size="lg"
        bodySurface="light"
        icon={<Car size={20} />}
        title={`Editar Patrulla Verificadora: ${patrulla.codigo || patrulla.nombre}`}
        titleId="patrulla-editar-modal-title"
        testId="modal-editar-patrulla"
        disableEscapeClose={modalConfirmarAbierto}
        closeButtonLabel="Cerrar modal de edición de patrulla"
        onSubmit={handleSubmit}
        formNoValidate
        footerActions={
          <ModalFooterActions>
            <Button type="button" variant="outline" size="md" onClick={onClose}>
              Cancelar
            </Button>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!isValid || isSubmitting || estaBloqueada}
              icon={<Save size={16} />}
              data-testid="btn-guardar-cambios-patrulla"
              title={
                estaBloqueada
                  ? 'No es posible editar la patrulla mientras se encuentre en verificación o en misión activa'
                  : undefined
              }
            >
              {isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
            </Button>
          </ModalFooterActions>
        }
      >
            {/* Bloqueo Operativo Preventivo */}
            {estaBloqueada && (
              <ModalAlertBox
                variant="danger"
                role="alert"
                title="Modificación Bloqueada por Estado Operativo"
              >
                <div data-testid="bloqueo-aviso-edicion">
                  {mensajeBloqueo ||
                    'No es posible editar la patrulla mientras se encuentre en verificación o en misión activa.'}
                </div>
              </ModalAlertBox>
            )}

            {/* Advertencia de Carga de Catálogos */}
            {errorCatalogos && (
              <ModalAlertBox variant="warning" title="Advertencia de Catálogos">
                {errorCatalogos}
              </ModalAlertBox>
            )}

            {/* Error de Servidor o Conflicto (409) */}
            {serverError && (
              <ModalAlertBox
                variant="danger"
                role="alert"
                title={
                  esConflicto
                    ? 'Bloqueo Operativo: Conflicto al Modificar'
                    : 'No fue posible guardar los cambios de la patrulla'
                }
              >
                <div>
                  {serverFieldErrors && serverFieldErrors.length > 0 ? (
                    <span>
                      Se detectaron inconsistencias en la sección:{' '}
                      <strong>
                        {Array.from(
                          new Set(
                            serverFieldErrors
                              .map((err) => traducirNombreCampo(err.campo))
                              .filter(Boolean)
                          )
                        ).join(', ')}
                      </strong>
                      . Por favor revise el campo señalado a continuación.
                    </span>
                  ) : (
                    <span>{serverError}</span>
                  )}
                </div>
              </ModalAlertBox>
            )}

            {/* SECCIÓN 1: Identificación y Código Fijo */}
            <ModalSectionCard
              title="Identificación de la Patrulla"
              icon={<Car size={18} aria-hidden="true" />}
              ariaLabel="Identificación de la Patrulla"
            >
              <div className={styles.fieldGrid}>
                <Input
                  id="patrulla-codigo-fijo"
                  label="Código Identificador (Inmutable)"
                  type="text"
                  value={patrulla.codigo || patrulla.id.slice(0, 8).toUpperCase()}
                  readOnly
                  disabled
                  helperText="El código táctico es inmutable para asegurar la trazabilidad histórica de las misiones."
                />

                <Input
                  id="patrulla-nombre-edit"
                  label="Nombre de la Patrulla"
                  type="text"
                  value={formData.nombre}
                  disabled={estaBloqueada}
                  onChange={(e) => handleNombreChange(e.target.value)}
                  onBlur={() => handleBlur('nombre')}
                  placeholder="Ej. Patrulla Costa 01 - Reforzada"
                  error={touched.nombre ? clientErrors.nombre : undefined}
                  helperText="Denominación legible de la unidad operativa (máx. 100 caracteres)."
                />
              </div>
            </ModalSectionCard>

            {/* SECCIÓN 2: Cuadrante Base */}
            <ModalSectionCard>
              <PatrullaCuadranteSection
                cuadranteId={formData.cuadranteId}
                cuadrantes={cuadrantes}
                cargando={cargandoCatalogos || estaBloqueada}
                errorCuadrante={touched.cuadranteId ? clientErrors.cuadranteId : undefined}
                onChangeCuadrante={handleCuadranteChange}
                onBlurCuadrante={() => handleBlur('cuadranteId')}
              />
            </ModalSectionCard>

            {/* SECCIÓN 3: Vehículo Institucional Asignado */}
            <ModalSectionCard>
              <PatrullaVehiculoSection
                vehiculoId={formData.vehiculoId}
                vehiculos={vehiculosDisponibles}
                cargando={cargandoCatalogos || estaBloqueada}
                mapaPatrullasPorVehiculo={mapaPatrullasPorVehiculo}
                patrullaActualId={patrulla.id}
                errorVehiculo={serverFieldErrors.find((e) => e.campo === 'vehiculoId')?.mensaje}
                onChangeVehiculo={handleVehiculoChange}
              />
            </ModalSectionCard>

            {/* SECCIÓN 4: Dotación y Personal Asignado */}
            <ModalSectionCard>
              <PatrullaDotacionSection
                personalElegible={personalElegible}
                personalSeleccionadoIds={formData.personalIds}
                usuarioLiderId={formData.usuarioLiderId}
                cargando={cargandoCatalogos || estaBloqueada}
                mapaPatrullasPorPersonal={mapaPatrullasPorPersonal}
                patrullaActualId={patrulla.id}
                errorPersonal={
                  (touched.personalIds && clientErrors.personalIds) ||
                  serverFieldErrors.find((e) => e.campo === 'personalIds')?.mensaje
                }
                onTogglePersonal={estaBloqueada ? () => {} : handleTogglePersonal}
                onChangeLider={estaBloqueada ? () => {} : handleLiderChange}
              />
            </ModalSectionCard>
      </Modal>

      {/* Modal de Confirmación de Edición */}
      <Modal
        isOpen={modalConfirmarAbierto}
        onClose={() => setModalConfirmarAbierto(false)}
        size="md"
        icon={<Car size={20} />}
        title="Confirmar Modificación de Patrulla"
        titleId="confirm-editar-modal-title"
        busy={isSubmitting}
        closeButtonLabel="Cerrar modal de confirmación"
        footerActions={
          <ModalFooterActions>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setModalConfirmarAbierto(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>

            <Button
              type="button"
              variant="primary"
              size="md"
              icon={<Check size={16} />}
              onClick={handleConfirmSave}
              loading={isSubmitting}
              disabled={isSubmitting}
              data-testid="btn-confirmar-guardar-edicion"
            >
              {isSubmitting ? 'Guardando Cambios...' : 'Confirmar y Guardar'}
            </Button>
          </ModalFooterActions>
        }
      >
        <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-dark, #2B2B2B)' }}>
          ¿Está seguro de que desea aplicar las modificaciones a la patrulla{' '}
          <strong className={styles.codigoBadge}>{patrulla.codigo || patrulla.nombre}</strong>?
        </p>

        <ModalSummaryBox title="Resumen de Cambios">
                  <div className={styles.confirmRow}>
                    <span className={styles.confirmRowLabel}>
                      <Shield size={15} color="var(--color-primary-teal, #2D5E6E)" aria-hidden="true" />
                      Nombre de la Patrulla:
                    </span>
                    <span className={styles.confirmRowValue}>
                      {formData.nombre.trim() || patrulla.codigo || patrulla.nombre}
                    </span>
                  </div>

                  <div className={styles.confirmRow}>
                    <span className={styles.confirmRowLabel}>
                      <MapPin size={15} color="var(--color-primary-teal, #2D5E6E)" aria-hidden="true" />
                      Cuadrante Base:
                    </span>
                    <span className={styles.confirmRowValue}>
                      {cuadranteSeleccionada
                        ? obtenerNombreCuadrante(
                            cuadranteSeleccionada.nombre || cuadranteSeleccionada.id,
                            cuadranteSeleccionada.nombre
                          )
                        : 'Cuadrante no seleccionada'}
                    </span>
                  </div>

                  <div className={styles.confirmRow}>
                    <span className={styles.confirmRowLabel}>
                      <Truck size={15} color="var(--color-primary-teal, #2D5E6E)" aria-hidden="true" />
                      Vehículo:
                    </span>
                    <span className={styles.confirmRowValue}>
                      {vehiculoSeleccionado
                        ? `${vehiculoSeleccionado.nombre} ${
                            vehiculoSeleccionado.detalles?.patente
                              ? `[Patente: ${vehiculoSeleccionado.detalles.patente}]`
                              : ''
                          }`
                        : 'Sin vehículo (despliegue pedestre / a pie)'}
                    </span>
                  </div>

                  <div className={styles.confirmRow}>
                    <span className={styles.confirmRowLabel}>
                      <Users size={15} color="var(--color-primary-teal, #2D5E6E)" aria-hidden="true" />
                      Dotación:
                    </span>
                    <span className={styles.confirmRowValue}>
                      {formData.personalIds.length}{' '}
                      {formData.personalIds.length === 1 ? 'funcionario' : 'funcionarios'}
                    </span>
                  </div>

                  <div className={styles.confirmRow}>
                    <span className={styles.confirmRowLabel}>
                      <UserCheck size={15} color="var(--color-primary-teal, #2D5E6E)" aria-hidden="true" />
                      Líder Táctico:
                    </span>
                    <span className={styles.confirmRowValue}>
                      {liderSeleccionado
                        ? `${liderSeleccionado.nombres} ${liderSeleccionado.apellidos}`
                        : 'No asignado'}
                    </span>
                  </div>
                </ModalSummaryBox>

                {/* Avisos si hay vehículo o personal compartido */}
                {(otrasPatrullasVehiculo.length > 0 || integrantesConOtrasPatrullas.length > 0) && (
                  <ModalAlertBox
                    variant="warning"
                    title="Asignaciones compartidas detectadas:"
                    icon={<AlertTriangle size={15} />}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px' }}>
                      {otrasPatrullasVehiculo.length > 0 && (
                        <div>
                          • <strong>Vehículo:</strong> asignado también en {otrasPatrullasVehiculo.map((p) => p.nombre).join(', ')}.
                        </div>
                      )}
                      {integrantesConOtrasPatrullas.length > 0 && (
                        <div>
                          • <strong>Personal:</strong>{' '}
                          {integrantesConOtrasPatrullas.map((item, idx) => (
                            <span key={item.id}>
                              {idx > 0 ? '; ' : ''}
                              <strong>{item.nombre}</strong> está en {item.patrullas.map((p) => p.nombre).join(', ')}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </ModalAlertBox>
                )}
      </Modal>
    </>
  );
};

export default PatrullaEditarModal;
