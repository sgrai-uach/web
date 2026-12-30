import React from 'react';
import { Phone, ExternalLink, Globe } from 'lucide-react';
import MunicipalBrand from '@/components/common/MunicipalBrand';
import {
  EMERGENCY_PHONE,
  MUNICIPAL_NEWS_URL,
  MUNICIPAL_WEBSITE_URL,
} from '@/lib/constants/contacto';
import { normalizarTelefonoParaEnvio } from '@/lib/validations/telefono';
import MunicipalSocialLinks from './MunicipalSocialLinks';
import styles from './AppFooter.module.css';

export interface AppFooterProps {
  variant?: 'internal' | 'citizen' | 'public';
}

export default function AppFooter({ variant = 'internal' }: AppFooterProps) {
  const currentYear = new Date().getFullYear();

  if (variant === 'internal') {
    return (
      <footer className={styles.footerInternal} role="contentinfo">
        <div className={styles.footerInternalInner}>
          <div className={styles.internalPrimary}>
            <strong className={styles.internalAcronym}>SGRAI</strong>
            <span className={styles.internalDot} aria-hidden="true">
              &bull;
            </span>
            <span>Sistema de Gestión de Recursos para Atención de Incidentes</span>
          </div>
          <div className={styles.internalMeta}>
            DGRD &bull; Ilustre Municipalidad de Valdivia &bull; &copy; {currentYear}
          </div>
        </div>
      </footer>
    );
  }

  const isCitizen = variant === 'citizen';

  return (
    <footer className={styles.footerPublic} role="contentinfo">
      <div className={styles.publicMain}>
        <div className={styles.publicBrandColumn}>
          <MunicipalBrand
            variant="slogan-white"
            size="lg"
            className={styles.publicBrandLogo}
          />
          <p className={styles.publicDirection}>
            Dirección de Gestión de Riesgos de Desastres
          </p>
          <p className={styles.publicDescription}>
            {isCitizen
              ? 'Canal oficial de reporte y seguimiento ante emergencias comunales de la Ilustre Municipalidad de Valdivia.'
              : 'Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) de la Ilustre Municipalidad de Valdivia.'}
          </p>
        </div>

        <div className={styles.publicLinksColumn}>
          <h2 className={styles.columnHeading}>Canales de Atención</h2>
          <ul className={styles.linksList}>
            <li>
              <a
                href={`tel:${normalizarTelefonoParaEnvio(EMERGENCY_PHONE)}`}
                className={`${styles.footerLink} ${styles.emergencyFooterLink}`}
                aria-label={`Llamar a emergencias municipales al número ${EMERGENCY_PHONE}`}
              >
                <Phone size={15} aria-hidden="true" className={styles.linkIcon} />
                <span>Emergencias {EMERGENCY_PHONE}</span>
              </a>
            </li>
            <li>
              <a
                href={MUNICIPAL_NEWS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.footerLink}
              >
                <ExternalLink size={14} aria-hidden="true" className={styles.linkIcon} />
                <span>Noticias del municipio</span>
              </a>
            </li>
            <li>
              <a
                href={MUNICIPAL_WEBSITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.footerLink}
              >
                <Globe size={14} aria-hidden="true" className={styles.linkIcon} />
                <span>munivaldivia.cl</span>
              </a>
            </li>
          </ul>
        </div>

        <div className={styles.publicSocialColumn}>
          <h2 className={styles.columnHeading}>Redes Sociales</h2>
          <MunicipalSocialLinks
            className={styles.socialGrid}
            linkClassName={styles.socialButton}
          />
        </div>
      </div>

      <div className={styles.bottomBar}>
        <div className={styles.bottomBarInner}>
          {isCitizen
            ? `\u00A9 ${currentYear} Ilustre Municipalidad de Valdivia \u2022 Dirección de Gestión de Riesgos de Desastres`
            : `\u00A9 ${currentYear} Ilustre Municipalidad de Valdivia \u2022 Dirección de Gestión de Riesgos de Desastres \u2022 SGRAI`}
        </div>
      </div>
    </footer>
  );
}
