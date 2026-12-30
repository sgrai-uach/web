'use client';

import React from 'react';
import type { EmpleadoUsuario } from '@/types/empleados';
import { useEmpleadoForm } from '@/hooks/useEmpleadoForm';
import EmpleadoFormHeader from './EmpleadoFormHeader';
import EmpleadoDatosBasicosSection from './EmpleadoDatosBasicosSection';
import EmpleadoCuentaRolSection from './EmpleadoCuentaRolSection';
import EmpleadoDisponibilidadSection from './EmpleadoDisponibilidadSection';
import EmpleadoTerrenoSection from './EmpleadoTerrenoSection';
import EmpleadoFormActions from './EmpleadoFormActions';
import { ModalAlertBox } from '@/components/common/modal';
import InlineNotice from '@/components/ui/InlineNotice';

interface EmpleadoFormularioProps {
  usuario: EmpleadoUsuario;
  onEmpleadoActualizado: (empleado: EmpleadoUsuario) => void;
  onCancelar: () => void;
  onDarDeBaja?: () => void;
  isModal?: boolean;
}

export default function EmpleadoFormulario({
  usuario,
  onEmpleadoActualizado,
  onCancelar,
  onDarDeBaja,
  isModal = false,
}: EmpleadoFormularioProps) {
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
    mensajeExito,
    errorMsg,
    handleSubmit,
  } = useEmpleadoForm({ usuario, onEmpleadoActualizado });

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        backgroundColor: isModal ? 'transparent' : 'var(--color-white, #FFFFFF)',
        border: isModal ? 'none' : '1px solid var(--border-color-neutral, #DFE3E8)',
        padding: isModal ? 0 : '1.5rem',
        marginBottom: isModal ? 0 : '2rem',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4, 16px)',
      }}
    >
      <EmpleadoFormHeader
        usuario={usuario}
        esRolTerreno={esRolTerreno}
        mostrarTitulo={!isModal}
      />

      {!isModal && mensajeExito && (
        <InlineNotice variant="success">{mensajeExito}</InlineNotice>
      )}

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

      <EmpleadoFormActions
        guardando={guardando}
        onCancelar={onCancelar}
        onDarDeBaja={onDarDeBaja}
        deshabilitarBaja={!usuario.usuario_activo || !activo}
      />
    </form>
  );
}
