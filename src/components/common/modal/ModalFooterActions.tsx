'use client';

import React from 'react';
import styles from './Modal.module.css';

export interface ModalFooterActionsProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Contenedor estándar para agrupar botones de acción en el pie de un modal.
 */
export const ModalFooterActions: React.FC<ModalFooterActionsProps> = ({
  children,
  className = '',
}) => {
  return (
    <div className={`${styles.footerActions} ${className}`.trim()}>
      {children}
    </div>
  );
};

export default ModalFooterActions;
