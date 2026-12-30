import React from 'react';
import Link from 'next/link';
import styles from './MunicipalBrand.module.css';

export type MunicipalBrandVariant =
  | 'vertical-white'
  | 'vertical-gray'
  | 'horizontal-gray'
  | 'slogan-white'
  | 'slogan-green';

export type MunicipalBrandSize = 'xs' | 'sm' | 'md' | 'lg';

export interface MunicipalBrandProps {
  variant?: MunicipalBrandVariant;
  size?: MunicipalBrandSize;
  showDirection?: boolean;
  directionText?: string;
  directionTone?: 'light' | 'dark';
  href?: string;
  className?: string;
}

const BRAND_ASSETS: Record<
  MunicipalBrandVariant,
  { src: string; alt: string }
> = {
  'vertical-white': {
    src: '/branding/logo-valdivia-blanco.png',
    alt: 'Ilustre Municipalidad de Valdivia',
  },
  'vertical-gray': {
    src: '/branding/logo-valdivia-gris.png',
    alt: 'Ilustre Municipalidad de Valdivia',
  },
  'horizontal-gray': {
    src: '/branding/logo-valdivia-horizontal-gris.png',
    alt: 'Ilustre Municipalidad de Valdivia',
  },
  'slogan-white': {
    src: '/branding/logo-slogan-blanco.png',
    alt: 'Ilustre Municipalidad de Valdivia — Contigo Valdivia sí puede',
  },
  'slogan-green': {
    src: '/branding/logo-slogan-verde.png',
    alt: 'Ilustre Municipalidad de Valdivia — Contigo Valdivia sí puede',
  },
};

const SIZE_CLASS: Record<MunicipalBrandSize, string> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
};

/**
 * Componente institucional de marca conforme al Manual de Marca 2021
 * de la Ilustre Municipalidad de Valdivia (págs. 6–7, 17, 25–31).
 */
export function MunicipalBrand({
  variant = 'vertical-white',
  size = 'md',
  showDirection = false,
  directionText = 'Dirección de Gestión de Riesgos de Desastres',
  directionTone,
  href,
  className = '',
}: MunicipalBrandProps) {
  const asset = BRAND_ASSETS[variant];
  const resolvedTone =
    directionTone ??
    (variant === 'vertical-white' || variant === 'slogan-white'
      ? 'light'
      : 'dark');

  const content = (
    <span className={`${styles.brandRoot} ${SIZE_CLASS[size]} ${className}`.trim()}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset.src}
        alt={asset.alt}
        className={styles.logoImage}
      />
      {showDirection && (
        <span
          className={`${styles.directionBlock} ${
            resolvedTone === 'light' ? styles.toneLight : styles.toneDark
          }`}
        >
          <span className={styles.directionText}>{directionText}</span>
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link href={href} className={styles.brandLink} aria-label={asset.alt}>
        {content}
      </Link>
    );
  }

  return content;
}

export default MunicipalBrand;
