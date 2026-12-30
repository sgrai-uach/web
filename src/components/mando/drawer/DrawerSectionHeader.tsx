'use client';

import React from 'react';
import Heading from '@/components/ui/Heading';
import styles from '@/styles/mando.module.css';

interface DrawerSectionHeaderProps {
  icono: React.ReactNode;
  titulo: string;
  acciones?: React.ReactNode;
}

export const DrawerSectionHeader: React.FC<DrawerSectionHeaderProps> = ({
  icono,
  titulo,
  acciones,
}) => {
  return (
    <div className={styles.drawerSectionHeader}>
      <div className={styles.drawerSectionTitleGroup}>
        <span className={styles.drawerSectionIcon} aria-hidden="true">
          {icono}
        </span>
        <Heading as="h3" variant="h4" color="teal" noMargin>
          {titulo}
        </Heading>
      </div>
      {acciones && <div className={styles.drawerSectionActions}>{acciones}</div>}
    </div>
  );
};

export default DrawerSectionHeader;

