'use client';

import React from 'react';
import Link from 'next/link';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'teal' | 'destructive' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  target?: string;
  rel?: string;
  download?: string | boolean;
  fullWidth?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  children?: React.ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  href,
  target,
  rel,
  download,
  fullWidth = false,
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  className = '',
  children,
  onClick,
  type = 'button',
  ...restProps
}: ButtonProps) {
  const isActuallyDisabled = disabled || loading;

  const classList = [
    styles.button,
    styles[variant] || styles.primary,
    styles[size] || styles.md,
    fullWidth ? styles.fullWidth : '',
    isActuallyDisabled ? styles.disabled : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      {!loading && icon && iconPosition === 'left' && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
      {!loading && icon && iconPosition === 'right' && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
    </>
  );

  if (href && !isActuallyDisabled) {
    const hrefLimpio = href.trim();
    const hrefLower = hrefLimpio.toLowerCase();
    const esquemaPeligroso =
      hrefLower.startsWith('javascript:') ||
      hrefLower.startsWith('vbscript:') ||
      hrefLower.startsWith('data:');
    if (esquemaPeligroso) {
      return (
        <button type="button" disabled className={classList}>
          {content}
        </button>
      );
    }

    const isMultiZoneOrExternal =
      hrefLimpio.startsWith('/terreno') ||
      hrefLimpio.startsWith('/uploads') ||
      hrefLimpio.startsWith('http') ||
      Boolean(download);

    if (isMultiZoneOrExternal) {
      return (
        <a
          href={href}
          target={target}
          rel={rel}
          download={download}
          className={classList}
          aria-busy={loading}
          {...(restProps as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {content}
        </a>
      );
    }

    return (
      <Link
        href={href}
        target={target}
        rel={rel}
        className={classList}
        aria-busy={loading}
        {...(restProps as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={classList}
      disabled={isActuallyDisabled}
      aria-disabled={isActuallyDisabled}
      aria-busy={loading}
      onClick={isActuallyDisabled ? undefined : onClick}
      {...restProps}
    >
      {content}
    </button>
  );
}
