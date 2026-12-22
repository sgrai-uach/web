import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import MunicipalBrand from '@/components/common/MunicipalBrand';
import styles from './AuthHeader.module.css';

/**
 * Cabecera institucional limpia para rutas de autenticación ((auth)).
 * No renderiza controles de sesión autenticada ni navegación interna.
 */
export default function AuthHeader() {
  return (
    <header className={styles.header} role="banner">
      <div className={styles.inner}>
        <div className={styles.brandGroup}>
          <MunicipalBrand variant="vertical-white" size="sm" href="/" />
          <div className={styles.titleBlock}>
            <span className={styles.agency}>
              Dirección de Gestión de Riesgos de Desastres
            </span>
            <Link href="/" className={styles.titleLink}>
              <span className={styles.title}>Municipalidad de Valdivia</span>
            </Link>
          </div>
        </div>
        <Link href="/" className={styles.backLink}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Volver al Portal</span>
        </Link>
      </div>
    </header>
  );
}
