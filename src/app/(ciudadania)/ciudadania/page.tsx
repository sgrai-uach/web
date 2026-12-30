import { Metadata } from 'next';
import { MunicipalHeader } from '@/components/layout/MunicipalHeader';
import AppFooter from '@/components/layout/AppFooter';
import PageTitleCard from '@/components/common/PageTitleCard';
import { SeguimientoBuscador } from '@/components/seguimiento/SeguimientoBuscador';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import {
  Bot,
  PhoneCall,
  ArrowRight,
  CheckCircle2,
  Search,
  Wind,
  Droplets,
  ShieldAlert,
} from 'lucide-react';
import { EMERGENCY_PHONE } from '@/lib/constants/contacto';
import styles from './CiudadaniaPage.module.css';

export const metadata: Metadata = {
  title: 'Portal de Atención Ciudadana — Municipalidad de Valdivia',
  description:
    'Canal oficial y público de la Dirección de Gestión de Riesgos de Desastres para reporte de emergencias comunales y consulta del estado de atención.',
};

export default function PortalCiudadaniaPage() {
  return (
    <div className={styles.pageWrapper}>
      <MunicipalHeader />

      <main className={styles.main}>
        <PageTitleCard
          title="Portal de Atención Ciudadana"
          description="Dirección de Gestión de Riesgos de Desastres — Reporta emergencias comunales y consulta el estado de tu solicitud en tiempo real."
        />

        <div className={styles.cardsGrid}>
          <section
            aria-labelledby="titulo-reporte-chatbot"
            className={styles.portalCard}
          >
            <div>
              <div className={styles.eyebrow}>
                <Bot size={20} aria-hidden="true" />
                <span>Asistente Virtual DGRD</span>
              </div>

              <Heading
                as="h2"
                variant="h2"
                color="charcoal-dark"
                id="titulo-reporte-chatbot"
                className={styles.cardTitle}
              >
                Reportar Incidente o Emergencia
              </Heading>

              <p className={styles.cardDescription}>
                Si presencias una situación de riesgo comunal (anegamiento, caída de árboles, postes caídos o derrumbes), nuestro asistente conversacional te guiará paso a paso para georreferenciar el incidente y derivarlo a nuestros equipos.
              </p>

              <ul className={styles.benefitsList}>
                <li className={styles.benefitItem}>
                  <CheckCircle2 size={16} color="var(--color-success, #2E7D32)" aria-hidden="true" />
                  <span>Reporte asistido rápido en menos de 2 minutos</span>
                </li>
                <li className={styles.benefitItem}>
                  <CheckCircle2 size={16} color="var(--color-success, #2E7D32)" aria-hidden="true" />
                  <span>Emisión inmediata de código numérico de seguimiento</span>
                </li>
                <li className={styles.benefitItem}>
                  <CheckCircle2 size={16} color="var(--color-success, #2E7D32)" aria-hidden="true" />
                  <span>Sin necesidad de cuenta ni inicio de sesión previo</span>
                </li>
              </ul>
            </div>

            <div className={styles.cardActions}>
              <Button
                href="/ciudadania/reportar"
                variant="primary"
                size="lg"
                fullWidth
                icon={<ArrowRight size={16} />}
              >
                Iniciar Reporte con Asistente
              </Button>

              <Button
                href={`tel:${EMERGENCY_PHONE}`}
                variant="secondary"
                size="md"
                fullWidth
                icon={<PhoneCall size={15} />}
                title={`Llamada de emergencia directa al ${EMERGENCY_PHONE}`}
              >
                Llamar a Emergencias ({EMERGENCY_PHONE})
              </Button>
            </div>
          </section>

          <section
            aria-labelledby="titulo-consulta-codigo"
            className={`${styles.portalCard} ${styles.portalCardSecondary}`}
          >
            <div>
              <div className={styles.eyebrow}>
                <Search size={20} aria-hidden="true" />
                <span>Consulta Ciudadana</span>
              </div>

              <Heading
                as="h2"
                variant="h2"
                color="charcoal-dark"
                id="titulo-consulta-codigo"
                className={styles.cardTitle}
              >
                Consultar Estado de tu Reporte
              </Heading>

              <p className={styles.cardDescription}>
                Ingresa el código numérico de 8 dígitos entregado por el asistente al finalizar tu reporte. Podrás verificar en una página dedicada el avance de tu solicitud en tiempo real.
              </p>

              <SeguimientoBuscador />
            </div>
          </section>
        </div>

        <section
          className={styles.recommendationsSection}
          aria-label="Recomendaciones preventivas ante emergencias"
        >
          <Heading
            as="h3"
            variant="h3"
            color="teal-dark"
            className={styles.recommendationsTitle}
          >
            Recomendaciones Preventivas Comunales
          </Heading>
          <div className={styles.recommendationsGrid}>
            <div className={styles.recommendationItem}>
              <Wind size={18} className={styles.recommendationIcon} aria-hidden="true" />
              <div>
                <strong className={styles.recommendationHeading}>Temporales y Viento</strong>
                <p className={styles.recommendationText}>
                  Evita transitar bajo árboles frondosos o cables eléctricos expuestos durante rachas intensas.
                </p>
              </div>
            </div>
            <div className={styles.recommendationItem}>
              <Droplets size={18} className={styles.recommendationIcon} aria-hidden="true" />
              <div>
                <strong className={styles.recommendationHeading}>Anegamientos</strong>
                <p className={styles.recommendationText}>
                  Mantén limpias las canaletas de techumbres y sumideros domiciliarios antes de frentes de mal tiempo.
                </p>
              </div>
            </div>
            <div className={styles.recommendationItem}>
              <ShieldAlert size={18} className={styles.recommendationIcon} aria-hidden="true" />
              <div>
                <strong className={styles.recommendationHeading}>Información Oficial</strong>
                <p className={styles.recommendationText}>
                  Sigue siempre las alertas preventivas emitidas por SENAPRED y la Municipalidad de Valdivia.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <AppFooter variant="citizen" />
    </div>
  );
}
