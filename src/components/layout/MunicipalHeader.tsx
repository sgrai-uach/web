'use client';

import React from 'react';
import Link from 'next/link';
import { Phone } from 'lucide-react';
import MunicipalBrand from '@/components/common/MunicipalBrand';
import {
  EMERGENCY_PHONE,
  MUNICIPAL_NEWS_URL,
} from '@/lib/constants/contacto';
import { normalizarTelefonoParaEnvio } from '@/lib/validations/telefono';
import MunicipalSocialLinks from './MunicipalSocialLinks';
import styles from './MunicipalHeader.module.css';

export const MunicipalHeader: React.FC = () => {
  const emergencyPhone = EMERGENCY_PHONE;

  return (
    <header className={styles.headerWrapper}>
      {/* Franja Superior Verde Salvia */}
      <div className={styles.topSageBar}>
        <div className={styles.topSageContainer}>
          <a
            href={MUNICIPAL_NEWS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.topSageNewsLink}
            title="Ir a las noticias oficiales de la Municipalidad de Valdivia"
          >
            Revisa acá las últimas noticias de nuestro municipio
          </a>

          <MunicipalSocialLinks
            className={styles.topSageSocialGroup}
            linkClassName={styles.topSageSocialLink}
          />
        </div>
      </div>

      {/* Barra Principal Cool Gray 11 CP */}
      <div className={styles.headerMain}>
        <div className={styles.headerMainContainer}>
          <div className={styles.headerBrandGroup}>
            <MunicipalBrand
              variant="vertical-white"
              size="sm"
              href="/"
              className={styles.headerLogo}
            />
            <div className={styles.headerTitleBlock}>
              <span className={styles.headerAgency}>
                Dirección de Gestión de Riesgos de Desastres
              </span>
              <Link href="/" className={styles.headerTitleLink}>
                <h1 className={styles.headerTitle}>
                  Municipalidad de Valdivia
                </h1>
              </Link>
            </div>
          </div>

          <a
            href={`tel:${normalizarTelefonoParaEnvio(emergencyPhone)}`}
            className={styles.emergencyCallBtn}
            title={`Llamar a emergencias al ${emergencyPhone}`}
            aria-label={`Llamar a emergencias municipales al número ${emergencyPhone}`}
          >
            <Phone size={16} aria-hidden="true" className={styles.emergencyIcon} />
            <span className={styles.emergencyText}>
              <span className={styles.emergencyLabel}>Emergencias</span>
              <span className={styles.emergencyNumber}> {emergencyPhone}</span>
            </span>
          </a>
        </div>
      </div>
    </header>
  );
};
