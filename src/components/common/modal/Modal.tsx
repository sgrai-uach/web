'use client';

import React, { useEffect, useId } from 'react';
import { Loader2, RefreshCw, ShieldAlert, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import Heading from '@/components/ui/Heading';
import InlineNotice from '@/components/ui/InlineNotice';
import styles from './Modal.module.css';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type ModalTone = 'institutional' | 'danger' | 'warning';
export type ModalBodySurface = 'white' | 'light';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  eyebrow?: React.ReactNode;
  icon?: React.ReactNode;
  subtitle?: React.ReactNode;
  headerBadges?: React.ReactNode;
  headerMeta?: React.ReactNode;
  headerActions?: React.ReactNode;
  size?: ModalSize;
  maxWidth?: string;
  tone?: ModalTone;
  bodySurface?: ModalBodySurface;
  children: React.ReactNode;
  /** Alias retrocompatible de footerActions */
  actions?: React.ReactNode;
  footerNotice?: React.ReactNode;
  footerNote?: React.ReactNode;
  footerActions?: React.ReactNode;
  /** Envuelve body + footer en un <form> manteniendo scroll independiente */
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
  formId?: string;
  formNoValidate?: boolean;
  loading?: boolean;
  loadingText?: string;
  loadingContent?: React.ReactNode;
  error?: string | null;
  errorTitle?: string;
  onRetry?: () => void;
  forbidden?: boolean;
  forbiddenMessage?: string;
  busy?: boolean;
  disableEscapeClose?: boolean;
  closeOnBackdropClick?: boolean;
  closeButtonLabel?: string;
  titleId?: string;
  ariaLabel?: string;
  ariaDescribedBy?: string;
  testId?: string;
  backdropTestId?: string;
  closeButtonTestId?: string;
}

const SIZE_CLASS_MAP: Record<ModalSize, string> = {
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
  xl: styles.sizeXl,
  '2xl': styles.size2xl,
};

const TONE_CLASS_MAP: Record<ModalTone, string> = {
  institutional: styles.toneInstitutional,
  danger: styles.toneDanger,
  warning: styles.toneWarning,
};

/**
 * Ventana modal estándar institucional SGRAI (Flat UI, 0px, sin difuminado ni sombras).
 */
export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  eyebrow,
  icon,
  subtitle,
  headerBadges,
  headerMeta,
  headerActions,
  size = 'md',
  maxWidth,
  tone = 'institutional',
  bodySurface = 'white',
  children,
  actions,
  footerNotice,
  footerNote,
  footerActions,
  onSubmit,
  formId,
  formNoValidate = false,
  loading = false,
  loadingText = 'Cargando información...',
  loadingContent,
  error = null,
  errorTitle = 'Error al cargar la información',
  onRetry,
  forbidden = false,
  forbiddenMessage = 'No cuenta con los privilegios necesarios para realizar esta operación.',
  busy = false,
  disableEscapeClose = false,
  closeOnBackdropClick = true,
  closeButtonLabel = 'Cerrar ventana modal',
  titleId,
  ariaLabel,
  ariaDescribedBy,
  testId,
  backdropTestId,
  closeButtonTestId,
}) => {
  const autoTitleId = useId();
  const resolvedTitleId = titleId || autoTitleId;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        !disableEscapeClose &&
        !busy &&
        !event.defaultPrevented
      ) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, disableEscapeClose, busy, onClose]);

  if (!isOpen) return null;

  const sizeClass = SIZE_CLASS_MAP[size] || styles.sizeMd;
  const toneClass = TONE_CLASS_MAP[tone] || styles.toneInstitutional;
  const bodySurfaceClass =
    bodySurface === 'light' ? styles.bodyLight : styles.bodyWhite;
  const resolvedFooterActions = footerActions ?? actions;
  const hasFooter =
    !forbidden &&
    !error &&
    Boolean(footerNotice || footerNote || resolvedFooterActions);

  const bodyNode = (
    <div className={`${styles.body} ${bodySurfaceClass}`}>
      {forbidden ? (
        <div className={styles.forbiddenBox} role="alert">
          <div className={styles.forbiddenHeader}>
            <ShieldAlert size={18} aria-hidden="true" />
            <span>Acceso Restringido (403 Forbidden)</span>
          </div>
          <div>{forbiddenMessage}</div>
        </div>
      ) : loading ? (
        loadingContent ? (
          loadingContent
        ) : (
          <div className={styles.loadingState} role="status" aria-live="polite">
            <Loader2 size={24} className={styles.spinner} aria-hidden="true" />
            <span>{loadingText}</span>
          </div>
        )
      ) : error ? (
        <div className={styles.stateCard}>
          <InlineNotice variant="error" title={errorTitle}>
            {error}
          </InlineNotice>
          {onRetry && (
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                icon={<RefreshCw size={14} />}
                onClick={onRetry}
              >
                Reintentar
              </Button>
            </div>
          )}
        </div>
      ) : (
        children
      )}
    </div>
  );

  const footerNode = hasFooter ? (
    <footer className={styles.footer}>
      {footerNotice && (
        <div className={styles.footerNotice}>{footerNotice}</div>
      )}
      {(footerNote || resolvedFooterActions) && (
        <div className={styles.footerBar}>
          {footerNote && <div className={styles.footerNote}>{footerNote}</div>}
          {resolvedFooterActions && (
            <div className={styles.footerActions}>{resolvedFooterActions}</div>
          )}
        </div>
      )}
    </footer>
  ) : null;

  return (
    <div
      className={styles.backdrop}
      data-testid={backdropTestId}
      role="presentation"
      onClick={(event) => {
        if (
          closeOnBackdropClick &&
          !busy &&
          event.target === event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <div
        className={`${styles.dialog} ${sizeClass}`}
        style={maxWidth ? { maxWidth } : undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby={ariaLabel ? undefined : resolvedTitleId}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        data-testid={testId}
        onClick={(event) => event.stopPropagation()}
      >
        <header className={`${styles.header} ${toneClass}`}>
          <div className={styles.headerMain}>
            <div className={styles.headerTitleRow}>
              {icon && (
                <span className={styles.headerIcon} aria-hidden="true">
                  {icon}
                </span>
              )}
              {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
              <Heading
                as="h3"
                variant="h3"
                color="white"
                noMargin
                id={resolvedTitleId}
              >
                {title}
              </Heading>
            </div>

            {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
            {headerBadges && (
              <div className={styles.headerBadges}>{headerBadges}</div>
            )}
            {headerMeta && (
              <div className={styles.headerMeta}>{headerMeta}</div>
            )}
          </div>

          <div className={styles.headerActions}>
            {headerActions}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={styles.closeButton}
              onClick={onClose}
              disabled={busy}
              aria-label={closeButtonLabel}
              data-testid={closeButtonTestId}
            >
              <X size={18} aria-hidden="true" />
            </Button>
          </div>
        </header>

        {onSubmit ? (
          <form
            id={formId}
            className={styles.formWrapper}
            onSubmit={onSubmit}
            noValidate={formNoValidate}
          >
            {bodyNode}
            {footerNode}
          </form>
        ) : (
          <>
            {bodyNode}
            {footerNode}
          </>
        )}
      </div>
    </div>
  );
};

export default Modal;
