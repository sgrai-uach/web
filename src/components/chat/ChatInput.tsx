'use client';

import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, MapPin } from 'lucide-react';
import styles from '@/styles/chatbot.module.css';
import Button from '@/components/ui/Button';
import { formatearRutEnVivo } from '@/lib/validations/rut';
import type { PasoChat } from '@/hooks/useChatbot';

interface ChatInputProps {
  pasoActual: PasoChat;
  isBotTyping: boolean;
  errorMensaje: string | null;
  onEnviar: (texto: string) => void;
  onUbicacionObtenida?: (lat: number, lng: number) => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  pasoActual,
  isBotTyping,
  errorMensaje,
  onEnviar,
  onUbicacionObtenida,
}) => {
  const [valor, setValor] = useState('');
  const [obteniendoGps, setObteniendoGps] = useState(false);
  const [gpsErrorState, setGpsErrorState] = useState<{
    paso: PasoChat;
    mensaje: string;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const esPasoDireccion =
    pasoActual === 'DIRECCION' || pasoActual === 'MODIFICAR_DIRECCION';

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
    if (aceptaTexto && !isBotTyping) {
      inputRef.current?.focus();
    }
  }, [aceptaTexto, isBotTyping, pasoActual]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valor.trim() && !permiteVacio) return;
    setGpsErrorState(null);
    onEnviar(valor);
    setValor('');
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
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        onUbicacionObtenida?.(lat, lng);
        if (!valor.trim()) {
          setValor(`Ubicación GPS actual (${lat}, ${lng})`);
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
        <div style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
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
    </div>
  );
};
