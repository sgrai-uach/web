'use client';

import React from 'react';
import { Save, UserCog } from 'lucide-react';
import Modal, { ModalAlertBox, ModalFooterActions } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { useEmpleadoForm } from '@/hooks/useEmpleadoForm';
import { formatearRutVisual } from '@/lib/validations/rut';
import type { EmpleadoUsuario } from '@/types/empleados';
import EmpleadoDatosBasicosSection from './EmpleadoDatosBasicosSection';
import EmpleadoCuentaRolSection from './EmpleadoCuentaRolSection';
import EmpleadoDisponibilidadSection from './EmpleadoDisponibilidadSection';
import EmpleadoTerrenoSection from './EmpleadoTerrenoSection';

export interface EmpleadoModificarModalProps {
  usuario: EmpleadoUsuario | null;
  isOpen?: boolean;
  onClose: () => void;
  onEmpleadoActualizado: (empleado: EmpleadoUsuario) => void;
  onDarDeBaja?: () => void;
}

interface EmpleadoModificarModalInnerProps {
  usuario: EmpleadoUsuario;
  onClose: () => void;
  onEmpleadoActualizado: (empleado: EmpleadoUsuario) => void;
  onDarDeBaja?: () => void;
}

function EmpleadoModificarModalInner({
  usuario,
  onClose,
  onEmpleadoActualizado,
  onDarDeBaja,
}: EmpleadoModificarModalInnerProps) {
  const {
    catalogos,
    rut,
    setRut,
    nombres,
    setNombres,
    apellidos,
    setApellidos,
    email,
    setEmail,
    telefono,
    setTelefono,
    rolId,
    setRolId,
    cuadranteId,
    setCuadranteId,
    activo,
    setActivo,
    fechaIngreso,
    setFechaIngreso,
    fechaSalida,
    setFechaSalida,
    especialidad,
    setEspecialidad,
    cargo,
    setCargo,
    estadoOperativo,
    setEstadoOperativo,
    disponibleTerreno,
    setDisponibleTerreno,
    esRolGlobal,
    esRolTerreno,
    guardando,
    errorMsg,
    handleSubmit,
  } = useEmpleadoForm({ usuario, onEmpleadoActualizado });

  const deshabilitarBaja = !usuario.usuario_activo || !activo;

  return (
    <Modal
      isOpen={true}
      icon={<UserCog size={20} />}
      eyebrow={`RUT ${formatearRutVisual(usuario.rut)}`}
      title={`Ficha de Modificación: ${usuario.nombres} ${usuario.apellidos}`}
      headerBadges={
        <>
          <Chip size="sm" variant={activo ? 'sage' : 'danger'}>
            {activo ? 'Cuenta Activa' : 'Cuenta Inactiva'}
          </Chip>
          {esRolTerreno && (
            <Chip size="sm" variant="inverse">
              Personal Operativo Terreno
            </Chip>
          )}
        </>
      }
      onClose={onClose}
      size="lg"
      bodySurface="light"
      busy={guardando}
      onSubmit={handleSubmit}
      footerNote={
        onDarDeBaja ? (
          <Button
            type="button"
            variant="destructive"
            size="md"
            onClick={onDarDeBaja}
            disabled={guardando || deshabilitarBaja}
            title={
              deshabilitarBaja
                ? 'El funcionario ya se encuentra inactivo / dado de baja'
                : 'Dar de baja al funcionario'
            }
          >
            Dar de baja
          </Button>
        ) : undefined
      }
      footerActions={
        <ModalFooterActions>
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={guardando}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={guardando}
            disabled={guardando}
            icon={<Save size={16} />}
          >
            {guardando ? 'Guardando...' : 'Guardar Cambios'}
          </Button>
        </ModalFooterActions>
      }
    >
      {errorMsg && (
        <ModalAlertBox variant="danger" role="alert">
          {errorMsg}
        </ModalAlertBox>
      )}

      <EmpleadoDatosBasicosSection
        rut={rut}
        setRut={setRut}
        nombres={nombres}
        setNombres={setNombres}
        apellidos={apellidos}
        setApellidos={setApellidos}
        email={email}
        setEmail={setEmail}
        telefono={telefono}
        setTelefono={setTelefono}
        disabled={guardando}
      />

      <EmpleadoCuentaRolSection
        rolId={rolId}
        setRolId={setRolId}
        cuadranteId={cuadranteId}
        setCuadranteId={setCuadranteId}
        esRolGlobal={esRolGlobal}
        teniaCuadrante={Boolean(usuario.cuadrante_id)}
        fechaIngreso={fechaIngreso}
        setFechaIngreso={setFechaIngreso}
        activo={activo}
        setActivo={setActivo}
        fechaSalida={fechaSalida}
        setFechaSalida={setFechaSalida}
        roles={catalogos.roles}
        cuadrantes={catalogos.cuadrantes}
        disabled={guardando}
      />

      <EmpleadoDisponibilidadSection
        estadoOperativo={estadoOperativo}
        setEstadoOperativo={setEstadoOperativo}
        esRolTerreno={esRolTerreno}
        disponibleTerreno={disponibleTerreno}
        setDisponibleTerreno={setDisponibleTerreno}
        disabled={guardando}
      />

      {esRolTerreno && (
        <EmpleadoTerrenoSection
          especialidad={especialidad}
          setEspecialidad={setEspecialidad}
          cargo={cargo}
          setCargo={setCargo}
          especialidades={catalogos.especialidades}
          cargos={catalogos.cargos}
          disabled={guardando}
        />
      )}
    </Modal>
  );
}

/**
 * Modal accesible de modificación de funcionarios (HU-12).
 * Conforme a docs/diseno/components-web.md y sistema de diseño municipal.
 */
export default function EmpleadoModificarModal({
  usuario,
  isOpen,
  onClose,
  onEmpleadoActualizado,
  onDarDeBaja,
}: EmpleadoModificarModalProps) {
  const abierto = isOpen !== undefined ? isOpen && Boolean(usuario) : Boolean(usuario);

  if (!usuario || !abierto) return null;

  return (
    <EmpleadoModificarModalInner
      key={usuario.usuario_id}
      usuario={usuario}
      onClose={onClose}
      onEmpleadoActualizado={onEmpleadoActualizado}
      onDarDeBaja={onDarDeBaja}
    />
  );
}
