import React from 'react';
import MunicipalBrand from '@/components/common/MunicipalBrand';
import styles from './AppFooter.module.css';

export interface AppFooterProps {
  variant?: 'internal' | 'citizen';
}

export default function AppFooter({ variant = 'internal' }: AppFooterProps) {
  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.footerInner}>
        <span className={styles.footerText}>
          {variant === 'citizen'
            ? 'Dirección de Gestión de Riesgos de Desastres \u2022 Ilustre Municipalidad de Valdivia'
            : 'SGRAI \u2014 Sistema de Gestión de Recursos para Atención de Incidentes \u2022 Ilustre Municipalidad de Valdivia'}
        </span>
        <span className={styles.footerBrand}>
          <MunicipalBrand variant="slogan-white" size="xs" />
        </span>
      </div>
    </footer>
  );
}
