'use client';

import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, MapPin } from 'lucide-react';
import styles from '@/styles/chatbot.module.css';
import Button from '@/components/ui/Button';
import { formatearRutEnVivo } from '@/lib/validations/rut';
import {
  geocodificacionInversaEnValdivia,
  geocodificarDireccionDetalladaEnValdivia,
  type FuenteGeocodificacion,
} from '@/lib/maps/geocoding';
import type { PasoChat } from '@/hooks/useChatbot';
import { ChatLocationMapModal } from './ChatLocationMapModal';

interface ChatInputProps {
  pasoActual: PasoChat;
  isBotTyping: boolean;
  errorMensaje: string | null;
  onEnviar: (texto: string) => void;
  onUbicacionObtenida?: (lat: number, lng: number) => void;
  onLimpiarUbicacion?: () => void;
  coordenadasActuales?: { latitud: number; longitud: number } | null;
  direccionInicial?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  pasoActual,
  isBotTyping,
  errorMensaje,
  onEnviar,
  onUbicacionObtenida,
  onLimpiarUbicacion,
  coordenadasActuales = null,
  direccionInicial = '',
}) => {
  const esPasoDireccion =
    pasoActual === 'DIRECCION' || pasoActual === 'MODIFICAR_DIRECCION';

  const [valor, setValor] = useState(direccionInicial);
  const [modalMapaAbierto, setModalMapaAbierto] = useState(false);
  const [coordenadasModal, setCoordenadasModal] = useState<{
    latitud: number;
    longitud: number;
  } | null>(coordenadasActuales);
  const [buscandoUbicacion, setBuscandoUbicacion] = useState(false);
  const [pinAjustadoManualmente, setPinAjustadoManualmente] = useState(false);
  const [fuenteUbicacionModal, setFuenteUbicacionModal] = useState<
    FuenteGeocodificacion | 'gps' | null
  >(null);
  const [obteniendoGps, setObteniendoGps] = useState(false);
  const [gpsErrorState, setGpsErrorState] = useState<{
    paso: PasoChat;
    mensaje: string;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const textoAutogeneradoRef = useRef(false);
  const valorRef = useRef(valor);
  const usandoGpsRef = useRef(false);
  const coordenadasGpsRef = useRef<{ latitud: number; longitud: number } | null>(
    coordenadasActuales
  );
  const direccionInicialRef = useRef(direccionInicial.trim());
  const geocodeReqIdRef = useRef(0);

  useEffect(() => {
    valorRef.current = valor;
  }, [valor]);

  const gpsError =
    esPasoDireccion && gpsErrorState?.paso === pasoActual
      ? gpsErrorState.mensaje
      : null;

  // Determinar si el paso actual acepta texto
  const aceptaTexto =
    esPasoDireccion ||
    pasoActual === 'DESCRIPCION' ||
    pasoActual === 'NOMBRE' ||
    pasoActual === 'RUT' ||
    pasoActual === 'TELEFONO' ||
    pasoActual === 'MODIFICAR_DESCRIPCION' ||
    pasoActual === 'MODIFICAR_NOMBRE' ||
    pasoActual === 'MODIFICAR_RUT' ||
    pasoActual === 'MODIFICAR_TELEFONO';

  const permiteVacio =
    pasoActual === 'DESCRIPCION' || pasoActual === 'MODIFICAR_DESCRIPCION';

  // Foco automático cuando cambia de paso y acepta texto
  useEffect(() => {
    if (aceptaTexto && !isBotTyping && !modalMapaAbierto) {
      inputRef.current?.focus();
    }
  }, [aceptaTexto, isBotTyping, pasoActual, modalMapaAbierto]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valor.trim() && !permiteVacio) return;
    setGpsErrorState(null);

    if (!esPasoDireccion || valor.trim().length < 5) {
      textoAutogeneradoRef.current = false;
      onEnviar(valor);
      setValor('');
      return;
    }

    setModalMapaAbierto(true);
    setPinAjustadoManualmente(false);

    const mantieneDireccionPreviaConPin =
      pasoActual === 'MODIFICAR_DIRECCION' &&
      valor.trim() === direccionInicialRef.current &&
      coordenadasGpsRef.current != null;

    if ((usandoGpsRef.current && coordenadasGpsRef.current) || mantieneDireccionPreviaConPin) {
      setCoordenadasModal(coordenadasGpsRef.current);
      setFuenteUbicacionModal(usandoGpsRef.current ? 'gps' : 'nominatim');
      setBuscandoUbicacion(false);
      return;
    }

    const reqId = ++geocodeReqIdRef.current;
    setBuscandoUbicacion(true);
    setCoordenadasModal(null);
    setFuenteUbicacionModal(null);
    try {
      const resultado = await geocodificarDireccionDetalladaEnValdivia(valor.trim());
      if (reqId === geocodeReqIdRef.current) {
        setCoordenadasModal(resultado.coordenadas);
        setFuenteUbicacionModal(resultado.fuente);
        setBuscandoUbicacion(false);
      }
    } catch {
      if (reqId === geocodeReqIdRef.current) {
        setFuenteUbicacionModal('sin_coincidencia');
        setBuscandoUbicacion(false);
      }
    }
  };

  const handleObtenerUbicacion = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsErrorState({
        paso: pasoActual,
        mensaje: 'Tu navegador no soporta geolocalización.',
      });
      return;
    }
    setObteniendoGps(true);
    setGpsErrorState(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        const coords = { latitud: lat, longitud: lng };
        coordenadasGpsRef.current = coords;
        usandoGpsRef.current = true;
        onUbicacionObtenida?.(lat, lng);

        if (!valorRef.current.trim() || textoAutogeneradoRef.current) {
          textoAutogeneradoRef.current = true;
          setValor(`Ubicación GPS actual (${lat}, ${lng})`);
          try {
            const direccionResuelta = await geocodificacionInversaEnValdivia(lat, lng);
            if (
              direccionResuelta &&
              (!valorRef.current.trim() || textoAutogeneradoRef.current)
            ) {
              setValor(direccionResuelta);
              textoAutogeneradoRef.current = true;
            }
          } catch {
            // Se mantiene el texto GPS base si falla la geocodificación inversa
          }
        }
        setObteniendoGps(false);
      },
      () => {
        setGpsErrorState({
          paso: pasoActual,
          mensaje: 'No pudimos obtener tu ubicación actual. Verifica los permisos del navegador.',
        });
        setObteniendoGps(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSeleccionarPinEnMapa = (coords: {
    latitud: number;
    longitud: number;
  }) => {
    geocodeReqIdRef.current += 1;
    setCoordenadasModal(coords);
    setBuscandoUbicacion(false);
    setPinAjustadoManualmente(true);
  };

  const handleConfirmarUbicacion = () => {
    if (coordenadasModal) {
      onUbicacionObtenida?.(coordenadasModal.latitud, coordenadasModal.longitud);
    } else {
      onLimpiarUbicacion?.();
    }
    setModalMapaAbierto(false);
    setCoordenadasModal(null);
    setFuenteUbicacionModal(null);
    setPinAjustadoManualmente(false);
    usandoGpsRef.current = false;
    textoAutogeneradoRef.current = false;
    onEnviar(valor);
    setValor('');
  };

  const handleEditarDireccion = () => {
    geocodeReqIdRef.current += 1;
    setModalMapaAbierto(false);
    setBuscandoUbicacion(false);
    inputRef.current?.focus();
  };

  if (!aceptaTexto) {
    return null;
  }

  let placeholder = 'Escribe tu respuesta...';
  let inputType = 'text';

  if (esPasoDireccion) {
    placeholder = 'Ej: Av. Alemania 550, Valdivia';
  } else if (pasoActual === 'DESCRIPCION' || pasoActual === 'MODIFICAR_DESCRIPCION') {
    placeholder = 'Describe lo que ocurre (mínimo 5 caracteres) o presiona "Omitir detalle"...';
  } else if (pasoActual === 'NOMBRE' || pasoActual === 'MODIFICAR_NOMBRE') {
    placeholder = 'Ej: Juan Pérez González';
  } else if (pasoActual === 'RUT' || pasoActual === 'MODIFICAR_RUT') {
    placeholder = 'Ej: 12.345.678-5';
  } else if (pasoActual === 'TELEFONO' || pasoActual === 'MODIFICAR_TELEFONO') {
    placeholder = 'Ej: +56912345678 o 912345678 (Obligatorio)';
    inputType = 'tel';
  }

  return (
    <div className={styles.inputArea}>
      {esPasoDireccion && (
        <div className={styles.gpsActionBar}>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleObtenerUbicacion}
            disabled={isBotTyping || obteniendoGps}
            icon={<MapPin size={14} />}
          >
            {obteniendoGps ? 'Obteniendo ubicación...' : 'Usar mi ubicación actual'}
          </Button>
        </div>
      )}

      <form className={styles.inputForm} onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type={inputType}
          className={styles.textInput}
          placeholder={placeholder}
          value={valor}
          onChange={(e) => {
            if (gpsErrorState) {
              setGpsErrorState(null);
            }
            textoAutogeneradoRef.current = false;
            usandoGpsRef.current = false;
            const raw = e.target.value;
            if (pasoActual === 'RUT' || pasoActual === 'MODIFICAR_RUT') {
              setValor(formatearRutEnVivo(raw));
            } else {
              setValor(raw);
            }
          }}
          disabled={isBotTyping}
          aria-label="Campo de respuesta"
        />
        <Button
          type="submit"
          variant="primary"
          disabled={isBotTyping || (!valor.trim() && !permiteVacio)}
        >
          Enviar
        </Button>
      </form>
      {(errorMensaje || gpsError) && (
        <div className={styles.errorMessage} role="alert">
          <AlertTriangle size={14} aria-hidden="true" />
          <span>{errorMensaje || gpsError}</span>
        </div>
      )}

      {esPasoDireccion && (
        <ChatLocationMapModal
          isOpen={modalMapaAbierto}
          direccion={valor.trim()}
          coordenadas={coordenadasModal}
          buscandoUbicacion={buscandoUbicacion}
          pinAjustadoManualmente={pinAjustadoManualmente}
          fuenteUbicacion={fuenteUbicacionModal}
          onSelectLocation={handleSeleccionarPinEnMapa}
          onConfirmar={handleConfirmarUbicacion}
          onEditarDireccion={handleEditarDireccion}
        />
      )}
    </div>
  );
};
