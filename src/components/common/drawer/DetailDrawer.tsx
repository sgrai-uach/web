'use client';

import React, { useEffect, useId } from 'react';
import { Loader2, RefreshCw, ShieldAlert, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import Heading from '@/components/ui/Heading';
import InlineNotice from '@/components/ui/InlineNotice';
import styles from './DetailDrawer.module.css';

export interface DetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  size?: 'md' | 'lg';
  entityLabel: string;
  entityIcon?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  headerBadges?: React.ReactNode;
  headerMeta?: React.ReactNode;
  headerActions?: React.ReactNode;
  tabs?: React.ReactNode;
  footerNotice?: React.ReactNode;
  footerNote?: React.ReactNode;
  footerActions?: React.ReactNode;
  children: React.ReactNode;
  loading?: boolean;
  loadingText?: string;
  loadingContent?: React.ReactNode;
  error?: string | null;
  errorTitle?: string;
  onRetry?: () => void;
  forbidden?: boolean;
  forbiddenMessage?: string;
  forbiddenTestId?: string;
  loadingTestId?: string;
  errorTestId?: string;
  busy?: boolean;
  disableEscapeClose?: boolean;
  closeOnBackdropClick?: boolean;
  closeButtonLabel?: string;
  ariaLabel?: string;
  titleId?: string;
  testId?: string;
  backdropTestId?: string;
  closeButtonTestId?: string;
  headerTestId?: string;
  titleTestId?: string;
}

export const DetailDrawer: React.FC<DetailDrawerProps> = ({
  isOpen,
  onClose,
  size = 'md',
  entityLabel,
  entityIcon,
  title,
  subtitle,
  headerBadges,
  headerMeta,
  headerActions,
  tabs,
  footerNotice,
  footerNote,
  footerActions,
  children,
  loading = false,
  loadingText = 'Cargando detalle...',
  loadingContent,
  error = null,
  errorTitle = 'Error al cargar el detalle',
  onRetry,
  forbidden = false,
  forbiddenMessage = 'No cuenta con los privilegios necesarios para consultar esta ficha.',
  forbiddenTestId,
  loadingTestId,
  errorTestId,
  busy = false,
  disableEscapeClose = false,
  closeOnBackdropClick = true,
  closeButtonLabel = 'Cerrar panel de detalle',
  ariaLabel,
  titleId,
  testId,
  backdropTestId,
  closeButtonTestId,
  headerTestId,
  titleTestId,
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
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, disableEscapeClose, busy, onClose]);

  if (!isOpen) return null;

  const sizeClass = size === 'lg' ? styles.sizeLg : styles.sizeMd;

  return (
    <div
      className={styles.backdrop}
      data-testid={backdropTestId}
      role="presentation"
      onClick={(event) => {
        if (closeOnBackdropClick && !busy && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        className={`${styles.panel} ${sizeClass}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={ariaLabel ? undefined : resolvedTitleId}
        aria-label={ariaLabel}
        data-testid={testId}
        onClick={(event) => event.stopPropagation()}
      >
        <header className={styles.header} data-testid={headerTestId}>
          <div className={styles.headerMain}>
            <div className={styles.headerTitleRow}>
              <span className={styles.eyebrow}>
                {entityIcon}
                <span>{entityLabel}</span>
              </span>
              <Heading
                as="h2"
                variant="h3"
                color="white"
                noMargin
                id={resolvedTitleId}
                data-testid={titleTestId}
              >
                {title}
              </Heading>
            </div>

            {subtitle && <div className={styles.subtitle}>{subtitle}</div>}

            {headerBadges && <div className={styles.headerBadges}>{headerBadges}</div>}
            {headerMeta && <div className={styles.headerMeta}>{headerMeta}</div>}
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

        {!forbidden && !loading && !error && tabs && (
          <div className={styles.tabsSlot}>{tabs}</div>
        )}

        <div className={styles.body}>
          {forbidden ? (
            <div className={styles.forbiddenBox} data-testid={forbiddenTestId}>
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
              <div
                className={styles.loadingState}
                role="status"
                aria-live="polite"
                data-testid={loadingTestId}
              >
                <Loader2 size={24} className={styles.spinner} aria-hidden="true" />
                <span>{loadingText}</span>
              </div>
            )
          ) : error ? (
            <div className={styles.stateCard} data-testid={errorTestId}>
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

        {!forbidden && !loading && !error && (footerNotice || footerNote || footerActions) && (
          <footer className={styles.footer} data-testid="detail-drawer-footer">
            {footerNotice && (
              <div
                className={
                  footerNote || footerActions ? styles.footerNotice : undefined
                }
              >
                {footerNotice}
              </div>
            )}
            {(footerNote || footerActions) && (
              <div className={styles.footerBar}>
                {footerNote && <div className={styles.footerNote}>{footerNote}</div>}
                {footerActions && (
                  <div className={styles.footerActions}>{footerActions}</div>
                )}
              </div>
            )}
          </footer>
        )}
      </aside>
    </div>
  );
};

export default DetailDrawer;
