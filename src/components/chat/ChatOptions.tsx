'use client';

import React from 'react';
import { Info } from 'lucide-react';
import styles from '@/styles/chatbot.module.css';
import Button from '@/components/ui/Button';

interface ChatOptionsProps {
  opciones: Array<{ label: string; value: string; descripcion?: string | null }>;
  onSelect: (value: string) => void;
  disabled?: boolean;
}

export const ChatOptions: React.FC<ChatOptionsProps> = ({ opciones, onSelect, disabled = false }) => {
  if (!opciones || opciones.length === 0) return null;

  return (
    <div className={styles.optionsContainer} role="group" aria-label="Opciones de respuesta rápida">
      {opciones.map((opcion) => {
        const esSecundario = opcion.value === 'OMITIR';
        return (
          <Button
            key={opcion.value}
            type="button"
            variant={esSecundario ? 'secondary' : 'primary'}
            size="sm"
            onClick={() => onSelect(opcion.value)}
            disabled={disabled}
            title={opcion.descripcion ?? undefined}
          >
            <span>{opcion.label}</span>
            {opcion.descripcion && (
              <Info size={13} aria-label={opcion.descripcion} style={{ marginLeft: '4px', opacity: 0.85 }} />
            )}
          </Button>
        );
      })}
    </div>
  );
};
