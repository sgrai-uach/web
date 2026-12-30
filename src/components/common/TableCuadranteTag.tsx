'use client';

import React from 'react';
import { MapPin } from 'lucide-react';
import tableStyles from './StandardTable.module.css';

export interface TableCuadranteTagProps {
  nombre?: string | null;
  vacioTexto?: string;
  esComunal?: boolean;
}

export function TableCuadranteTag({
  nombre,
  vacioTexto = 'Sin cuadrante',
  esComunal = false,
}: TableCuadranteTagProps) {
  const texto = nombre?.trim();

  if (texto || esComunal) {
    return (
      <span className={tableStyles.cuadranteTag}>
        <MapPin size={12} className={tableStyles.cuadranteTagIcon} aria-hidden="true" />
        <span>{texto || vacioTexto}</span>
      </span>
    );
  }

  return <span className={tableStyles.cuadranteTagEmpty}>{vacioTexto}</span>;
}

export default TableCuadranteTag;

