'use client';

import { useState } from 'react';
import type { EmpleadoUsuario, EstadoOperativo } from '@/types/empleados';
import { useCatalogos } from '@/hooks/useCatalogos';
import { empleadosService } from '@/services/empleadosService';
import { getErrorMessage } from '@/lib/utils/errorUtils';
import {
  validarRutChileno,
  formatearRut,
  formatearRutVisual,
  normalizarRut,
} from '@/lib/validations/rut';
import {
  validarTelefonoChileno,
  normalizarTelefonoParaEnvio,
  formatearTelefonoVisual,
} from '@/lib/validations/telefono';

export interface UseEmpleadoFormProps {
  usuario: EmpleadoUsuario;
  onEmpleadoActualizado: (empleado: EmpleadoUsuario) => void;
}

export interface EmpleadoFormData {
  rut: string;
  nombres: string;
  apellidos: string;
  email: string;
  telefono: string;
  rolId: string;
  cuadranteId: string;
  activo: boolean;
  fechaIngreso: string;
  fechaSalida: string;
  especialidad: string;
  cargo: string;
  estadoOperativo: EstadoOperativo;
  disponibleTerreno: boolean;
}

/**
 * Custom Hook para gestionar el formulario de modificación de empleados.
 * Conforme a docs/ARCHITECTURE.md (use{Dominio}Form.ts).
 */
export function useEmpleadoForm({ usuario, onEmpleadoActualizado }: UseEmpleadoFormProps) {
  const { catalogos, cargando: cargandoCatalogos } = useCatalogos();

  const [rut, setRut] = useState(formatearRutVisual(usuario.rut));
  const [nombres, setNombres] = useState(usuario.nombres);
  const [apellidos, setApellidos] = useState(usuario.apellidos);
  const [email, setEmail] = useState(usuario.email);
  const [telefono, setTelefono] = useState(formatearTelefonoVisual(usuario.telefono));
  const [rolId, setRolId] = useState(usuario.rol_id);
  const [cuadranteId, setCuadranteId] = useState(usuario.cuadrante_id || '');
  const [activo, setActivo] = useState(usuario.usuario_activo);
  const [fechaIngreso, setFechaIngreso] = useState(usuario.fecha_ingreso ? usuario.fecha_ingreso.slice(0, 10) : '');
  const [fechaSalida, setFechaSalida] = useState(usuario.fecha_salida ? usuario.fecha_salida.slice(0, 10) : '');
  const [especialidad, setEspecialidad] = useState(usuario.especialidad || '');
  const [cargo, setCargo] = useState(usuario.cargo || '');
  // H11: la disponibilidad vive en `usuario.estado_operativo` y siempre está presente
  const [estadoOperativo, setEstadoOperativo] = useState<EstadoOperativo>(
    usuario.estado_operativo || 'disponible'
  );
  const [disponibleTerreno, setDisponibleTerreno] = useState(usuario.disponible_terreno ?? true);

  const [guardando, setGuardando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Sincronizar formulario si cambia el usuario seleccionado sin provocar renders en cascada
  const [prevUsuario, setPrevUsuario] = useState(usuario);
  if (usuario !== prevUsuario) {
    setPrevUsuario(usuario);
    setRut(formatearRutVisual(usuario.rut));
    setNombres(usuario.nombres);
    setApellidos(usuario.apellidos);
    setEmail(usuario.email);
    setTelefono(formatearTelefonoVisual(usuario.telefono));
    setRolId(usuario.rol_id);
    setCuadranteId(usuario.cuadrante_id || '');
    setActivo(usuario.usuario_activo);
    setFechaIngreso(usuario.fecha_ingreso ? usuario.fecha_ingreso.slice(0, 10) : '');
    setFechaSalida(usuario.fecha_salida ? usuario.fecha_salida.slice(0, 10) : '');
    setEspecialidad(usuario.especialidad || '');
    setCargo(usuario.cargo || '');
    setEstadoOperativo(usuario.estado_operativo || 'disponible');
    setDisponibleTerreno(usuario.disponible_terreno ?? true);
    setMensajeExito('');
    setErrorMsg('');
  }

  const rolSeleccionado = catalogos.roles.find((r) => r.id === rolId);
  const esRolGlobal = Boolean(rolSeleccionado?.esGlobal);
  const esRolTerreno = Boolean(
    rolSeleccionado
      ? ['PATRULLA_VERIFICADORA', 'DELEGADO_CUADRILLA', 'BRIGADISTA'].includes(rolSeleccionado.codigo)
      : usuario.es_personal
  );

  const handleSetRolId = (nuevoRolId: string) => {
    setRolId(nuevoRolId);
    const rolObj = catalogos.roles.find((r) => r.id === nuevoRolId);
    if (rolObj?.esGlobal) {
      setCuadranteId('');
    }
    setErrorMsg('');
  };

  const formData: EmpleadoFormData = {
    rut,
    nombres,
    apellidos,
    email,
    telefono,
    rolId,
    cuadranteId,
    activo,
    fechaIngreso,
    fechaSalida,
    especialidad,
    cargo,
    estadoOperativo,
    disponibleTerreno,
  };

  const updateField = <K extends keyof EmpleadoFormData>(field: K, value: EmpleadoFormData[K]) => {
    switch (field) {
      case 'rut': setRut(formatearRut(value as string, true)); break;
      case 'nombres': setNombres(value as string); break;
      case 'apellidos': setApellidos(value as string); break;
      case 'email': setEmail(value as string); break;
      case 'telefono': setTelefono(value as string); break;
      case 'rolId': setRolId(value as string); break;
      case 'cuadranteId': setCuadranteId(value as string); break;
      case 'activo': setActivo(value as boolean); break;
      case 'fechaIngreso': setFechaIngreso(value as string); break;
      case 'fechaSalida': setFechaSalida(value as string); break;
      case 'especialidad': setEspecialidad(value as string); break;
      case 'cargo': setCargo(value as string); break;
      case 'estadoOperativo': setEstadoOperativo(value as EstadoOperativo); break;
      case 'disponibleTerreno': setDisponibleTerreno(value as boolean); break;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setMensajeExito('');

    if (!validarRutChileno(rut)) {
      setErrorMsg('El RUT ingresado no es válido (verifique cuerpo y dígito verificador Módulo 11).');
      return;
    }

    if (!validarTelefonoChileno(telefono)) {
      setErrorMsg('El teléfono debe ser un número chileno válido (ej. +56 9 1234 5678 o +56 63 228 8600).');
      return;
    }

    if (!esRolGlobal && !cuadranteId) {
      setErrorMsg('Debe seleccionar un cuadrante asignado antes de guardar los cambios para este rol.');
      return;
    }

    setGuardando(true);

    try {
      const payload = {
        rut: normalizarRut(rut),
        nombres,
        apellidos,
        email,
        telefono: normalizarTelefonoParaEnvio(telefono),
        rol_id: rolId,
        cuadrante_id: esRolGlobal ? null : cuadranteId || null,
        activo,
        fecha_ingreso: fechaIngreso || null,
        fecha_salida: fechaSalida || null,
        // H11: la disponibilidad se envía siempre (reside en `usuario.estado_operativo`)
        estado_operativo: activo ? estadoOperativo : ('inactivo' as EstadoOperativo),
        ...(esRolTerreno && {
          especialidad: especialidad.trim() || null,
          cargo: cargo.trim() || null,
          // La capacidad de terreno sólo aplica al perfil de terreno
          disponible_terreno: disponibleTerreno,
        }),
      };

      const targetId = usuario.personal_id || usuario.usuario_id;
      const dataActualizada = await empleadosService.updateEmpleado(targetId, payload);

      onEmpleadoActualizado({
        ...usuario,
        ...dataActualizada,
        es_personal: esRolTerreno,
      });
    } catch (err: unknown) {
      setErrorMsg(getErrorMessage(err, 'Error al conectar con la API para actualizar los datos'));
    } finally {
      setGuardando(false);
    }
  };

  return {
    catalogos,
    cargandoCatalogos,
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
    setRolId: handleSetRolId,
    cuadranteId,
    setCuadranteId,
    esRolGlobal,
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
    formData,
    updateField,
    esRolTerreno,
    guardando,
    mensajeExito,
    errorMsg,
    handleSubmit,
  };
}
