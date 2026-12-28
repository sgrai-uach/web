'use client';

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { coincideBusquedaTexto } from '@/lib/utils/textSearch';
import styles from './Select.module.css';

export interface SelectOptionBadge {
  label: string;
  tone?: 'neutral' | 'info' | 'warning' | 'danger' | 'success';
}

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  badges?: SelectOptionBadge[];
  searchText?: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  requiredIndicator?: boolean;
  options?: SelectOption[];
  searchable?: boolean | 'auto';
  searchThreshold?: number;
  searchPlaceholder?: string;
  emptySearchMessage?: string;
  clearable?: boolean;
  native?: boolean;
}

interface PortalPosition {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
}

function extractNodeText(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractNodeText).join('');
  }
  if (React.isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode };
    return extractNodeText(props.children);
  }
  return '';
}

function parseOptionsFromChildren(
  children: React.ReactNode,
  groupLabel?: string,
  groupDisabled = false
): SelectOption[] {
  const parsed: SelectOption[] = [];

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) {
      return;
    }

    if (child.type === React.Fragment) {
      const fragProps = child.props as { children?: React.ReactNode };
      parsed.push(...parseOptionsFromChildren(fragProps.children, groupLabel, groupDisabled));
      return;
    }

    if (child.type === 'optgroup') {
      const groupProps = child.props as {
        label?: string;
        disabled?: boolean;
        children?: React.ReactNode;
      };
      parsed.push(
        ...parseOptionsFromChildren(
          groupProps.children,
          groupProps.label ?? groupLabel,
          groupDisabled || Boolean(groupProps.disabled)
        )
      );
      return;
    }

    if (child.type === 'option') {
      const optionProps = child.props as {
        value?: string | number | readonly string[];
        disabled?: boolean;
        children?: React.ReactNode;
      };
      const label = extractNodeText(optionProps.children);
      const rawValue = optionProps.value;
      const value =
        rawValue === undefined
          ? label
          : Array.isArray(rawValue)
            ? rawValue.join(',')
            : String(rawValue);

      parsed.push({
        value,
        label,
        searchText: groupLabel,
        disabled: groupDisabled || Boolean(optionProps.disabled),
      });
    }
  });

  return parsed;
}

function getActiveUiScale(): number {
  if (typeof document === 'undefined') return 1;
  const raw = Number(document.documentElement.dataset.uiScale);
  return Number.isFinite(raw) && raw > 0 ? raw : 1;
}

function calculatePortalPosition(trigger: HTMLElement | null): PortalPosition | null {
  if (!trigger || typeof window === 'undefined') return null;
  const rect = trigger.getBoundingClientRect();
  const scale = getActiveUiScale();
  const viewportHeight = window.innerHeight || 768;
  const viewportWidth = window.innerWidth || 1024;

  const leftRaw = rect.left / scale;
  const width = Math.max(rect.width / scale, 160);
  const maxLeft = Math.max(8, viewportWidth / scale - width - 8);
  const left = Math.min(Math.max(8, leftRaw), maxLeft);

  const spaceBelow = (viewportHeight - rect.bottom) / scale;
  const spaceAbove = rect.top / scale;
  const openUpwards = spaceBelow < 260 && spaceAbove > spaceBelow;

  if (openUpwards) {
    return {
      left,
      width,
      bottom: (viewportHeight - rect.top) / scale + 2,
      maxHeight: Math.min(280, Math.max(140, spaceAbove - 12)),
    };
  }

  return {
    left,
    width,
    top: rect.bottom / scale + 2,
    maxHeight: Math.min(280, Math.max(140, spaceBelow - 12)),
  };
}

function findNextEnabledIndex(
  list: SelectOption[],
  startIndex: number,
  direction: 1 | -1
): number {
  if (list.length === 0) return -1;
  let idx = startIndex;
  for (let step = 0; step < list.length; step += 1) {
    idx = (idx + direction + list.length) % list.length;
    if (!list[idx].disabled) {
      return idx;
    }
  }
  return -1;
}

function findFirstEnabledIndex(list: SelectOption[]): number {
  return list.findIndex((opt) => !opt.disabled);
}

function findLastEnabledIndex(list: SelectOption[]): number {
  for (let i = list.length - 1; i >= 0; i -= 1) {
    if (!list[i].disabled) return i;
  }
  return -1;
}

function getBadgeToneClass(tone: SelectOptionBadge['tone']): string {
  switch (tone) {
    case 'info':
      return styles.badgeInfo;
    case 'warning':
      return styles.badgeWarning;
    case 'danger':
      return styles.badgeDanger;
    case 'success':
      return styles.badgeSuccess;
    case 'neutral':
    default:
      return styles.badgeNeutral;
  }
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      helperText,
      requiredIndicator,
      id,
      className = '',
      options,
      children,
      style,
      searchable = 'auto',
      searchThreshold = 6,
      searchPlaceholder = 'Buscar por nombre...',
      emptySearchMessage = 'No se encontraron coincidencias',
      clearable = false,
      native = false,
      value,
      defaultValue,
      onChange,
      disabled,
      multiple,
      size,
      'aria-label': ariaLabel,
      ...props
    },
    ref
  ) => {
    const reactId = useId();
    const selectId =
      id || (label ? `select-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}` : undefined);
    const listboxId = `${selectId ?? reactId}-listbox`;

    const useNative = native || Boolean(multiple) || (typeof size === 'number' && size > 1);

    const internalSelectRef = useRef<HTMLSelectElement | null>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const triggerContainerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const portalRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const listboxRef = useRef<HTMLUListElement>(null);

    const setMergedRef = useCallback(
      (node: HTMLSelectElement | null) => {
        internalSelectRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLSelectElement | null>).current = node;
        }
      },
      [ref]
    );

    const normalizedOptions = useMemo<SelectOption[]>(() => {
      if (options) {
        return options;
      }
      return parseOptionsFromChildren(children);
    }, [options, children]);

    const isControlled = value !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = useState<string>(() => {
      if (defaultValue !== undefined) {
        return Array.isArray(defaultValue) ? defaultValue.join(',') : String(defaultValue);
      }
      return normalizedOptions[0]?.value ?? '';
    });

    const currentValue = isControlled
      ? Array.isArray(value)
        ? value.join(',')
        : String(value ?? '')
      : uncontrolledValue;

    const selectableCount = useMemo(
      () => normalizedOptions.filter((opt) => opt.value !== '').length,
      [normalizedOptions]
    );

    const hasEmptyOption = useMemo(
      () => normalizedOptions.some((opt) => opt.value === '' && !opt.disabled),
      [normalizedOptions]
    );

    const mostrarBuscador =
      searchable === true || (searchable === 'auto' && selectableCount > searchThreshold);

    const [isOpen, setIsOpen] = useState(false);
    const [busqueda, setBusqueda] = useState('');
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const [portalPos, setPortalPos] = useState<PortalPosition | null>(null);

    const opcionesFiltradas = useMemo(() => {
      const consulta = busqueda.trim();
      if (!consulta) {
        return normalizedOptions;
      }
      return normalizedOptions.filter((opt) => {
        if (opt.value === '') {
          return false;
        }
        const textoBuscable = `${opt.label} ${opt.description ?? ''} ${opt.searchText ?? ''}`;
        return coincideBusquedaTexto(textoBuscable, consulta);
      });
    }, [normalizedOptions, busqueda]);

    const opcionSeleccionada = useMemo(
      () => normalizedOptions.find((opt) => opt.value === currentValue),
      [normalizedOptions, currentValue]
    );

    const isPlaceholderSelected = currentValue === '' || !opcionSeleccionada;
    const displayLabel = opcionSeleccionada
      ? opcionSeleccionada.label
      : currentValue || 'Seleccionar...';

    const accessibleName = ariaLabel || label || 'opción';

    const closeDropdown = useCallback((returnFocus = false) => {
      setIsOpen(false);
      setBusqueda('');
      setHighlightedIndex(-1);
      if (returnFocus) {
        triggerRef.current?.focus();
      }
    }, []);

    const openDropdown = useCallback(() => {
      if (disabled) return;
      const nextPos = calculatePortalPosition(triggerContainerRef.current ?? triggerRef.current);
      setPortalPos(nextPos);
      setBusqueda('');
      const selectedIdx = normalizedOptions.findIndex(
        (opt) => opt.value === currentValue && !opt.disabled
      );
      setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : findFirstEnabledIndex(normalizedOptions));
      setIsOpen(true);
    }, [disabled, normalizedOptions, currentValue]);

    const emitChange = useCallback(
      (nextValue: string) => {
        if (!isControlled) {
          setUncontrolledValue(nextValue);
        }
        const el = internalSelectRef.current;
        if (el) {
          const nativeSetter = Object.getOwnPropertyDescriptor(
            window.HTMLSelectElement.prototype,
            'value'
          )?.set;
          if (nativeSetter) {
            nativeSetter.call(el, nextValue);
          } else {
            el.value = nextValue;
          }
          if (onChange) {
            const syntheticEvent = {
              target: el,
              currentTarget: el,
              preventDefault: () => {},
              stopPropagation: () => {},
            } as unknown as React.ChangeEvent<HTMLSelectElement>;
            onChange(syntheticEvent);
          }
        } else if (onChange) {
          const fallbackEvent = {
            target: { value: nextValue },
            currentTarget: { value: nextValue },
            preventDefault: () => {},
            stopPropagation: () => {},
          } as unknown as React.ChangeEvent<HTMLSelectElement>;
          onChange(fallbackEvent);
        }
      },
      [isControlled, onChange]
    );

    const handleSelectOption = useCallback(
      (opt: SelectOption) => {
        if (opt.disabled) return;
        emitChange(opt.value);
        closeDropdown(true);
      },
      [emitChange, closeDropdown]
    );

    // Reposicionar portal en scroll/resize y cerrar en clic fuera
    useEffect(() => {
      if (!isOpen) return;

      const handleOutsideMouseDown = (event: MouseEvent) => {
        const target = event.target as Node;
        if (
          wrapperRef.current &&
          !wrapperRef.current.contains(target) &&
          (!portalRef.current || !portalRef.current.contains(target))
        ) {
          closeDropdown(false);
        }
      };

      const handleViewportChange = () => {
        const nextPos = calculatePortalPosition(triggerContainerRef.current ?? triggerRef.current);
        if (nextPos) {
          setPortalPos(nextPos);
        }
      };

      const handleWindowEscape = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopImmediatePropagation();
          closeDropdown(true);
        }
      };

      document.addEventListener('mousedown', handleOutsideMouseDown);
      window.addEventListener('keydown', handleWindowEscape, true);
      window.addEventListener('resize', handleViewportChange);
      window.addEventListener('scroll', handleViewportChange, true);

      return () => {
        document.removeEventListener('mousedown', handleOutsideMouseDown);
        window.removeEventListener('keydown', handleWindowEscape, true);
        window.removeEventListener('resize', handleViewportChange);
        window.removeEventListener('scroll', handleViewportChange, true);
      };
    }, [isOpen, closeDropdown]);

    // Enfocar input de búsqueda o listbox al abrir
    useEffect(() => {
      if (!isOpen) return;
      const timer = window.setTimeout(() => {
        if (mostrarBuscador) {
          searchInputRef.current?.focus();
        } else {
          listboxRef.current?.focus();
        }
      }, 0);
      return () => window.clearTimeout(timer);
    }, [isOpen, mostrarBuscador]);

    // Mantener visible la opción destacada
    useEffect(() => {
      if (!isOpen || highlightedIndex < 0 || !listboxRef.current) return;
      const items = listboxRef.current.querySelectorAll<HTMLLIElement>('[role="option"]');
      const activeItem = items[highlightedIndex];
      if (activeItem && typeof activeItem.scrollIntoView === 'function') {
        activeItem.scrollIntoView({ block: 'nearest' });
      }
    }, [highlightedIndex, isOpen]);

    const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (disabled) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDropdown();
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        closeDropdown(false);
      }
    };

    const handleDropdownKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex((prev) => findNextEnabledIndex(opcionesFiltradas, prev, 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex((prev) => findNextEnabledIndex(opcionesFiltradas, prev, -1));
      } else if (e.key === 'Home') {
        if (document.activeElement !== searchInputRef.current) {
          e.preventDefault();
          setHighlightedIndex(findFirstEnabledIndex(opcionesFiltradas));
        }
      } else if (e.key === 'End') {
        if (document.activeElement !== searchInputRef.current) {
          e.preventDefault();
          setHighlightedIndex(findLastEnabledIndex(opcionesFiltradas));
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < opcionesFiltradas.length) {
          handleSelectOption(opcionesFiltradas[highlightedIndex]);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeDropdown(true);
      } else if (e.key === 'Tab') {
        closeDropdown(false);
      }
    };

    const handleNativeSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      if (!isControlled) {
        setUncontrolledValue(e.target.value);
      }
      onChange?.(e);
    };

    const errorId = error && selectId ? `${selectId}-error` : undefined;
    const describedBy = errorId || props['aria-describedby'];

    const showClearButton =
      clearable && hasEmptyOption && currentValue !== '' && !disabled && !useNative;

    if (useNative) {
      return (
        <div className={styles.wrapper} style={style}>
          {label && (
            <label htmlFor={selectId} className={styles.label}>
              {label} {requiredIndicator && <span className={styles.required}>*</span>}
            </label>
          )}
          <select
            ref={setMergedRef}
            id={selectId}
            className={`${styles.select} ${error ? styles.selectError : ''} ${className}`.trim()}
            aria-label={ariaLabel}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy}
            value={value}
            defaultValue={defaultValue}
            onChange={handleNativeSelectChange}
            disabled={disabled}
            multiple={multiple}
            size={size}
            {...props}
          >
            {options
              ? options.map((opt) => (
                  <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                    {opt.description ? `${opt.label} (${opt.description})` : opt.label}
                  </option>
                ))
              : children}
          </select>
          {error ? (
            <span id={errorId} className={styles.errorText} role="alert">
              {error}
            </span>
          ) : helperText ? (
            <span className={styles.helperText}>{helperText}</span>
          ) : null}
        </div>
      );
    }

    const portalContent =
      isOpen && portalPos && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={portalRef}
              className={styles.portalDropdown}
              style={{
                left: `${portalPos.left}px`,
                width: `${portalPos.width}px`,
                ...(portalPos.top !== undefined ? { top: `${portalPos.top}px` } : {}),
                ...(portalPos.bottom !== undefined ? { bottom: `${portalPos.bottom}px` } : {}),
              }}
              onKeyDown={handleDropdownKeyDown}
            >
              {mostrarBuscador && (
                <div className={styles.searchContainer}>
                  <Search size={14} className={styles.searchIcon} aria-hidden="true" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={busqueda}
                    onChange={(e) => {
                      const nextQuery = e.target.value;
                      setBusqueda(nextQuery);
                      const nextFiltered = nextQuery.trim()
                        ? normalizedOptions.filter(
                            (opt) =>
                              opt.value !== '' &&
                              coincideBusquedaTexto(
                                `${opt.label} ${opt.description ?? ''} ${opt.searchText ?? ''}`,
                                nextQuery
                              )
                          )
                        : normalizedOptions;
                      setHighlightedIndex(findFirstEnabledIndex(nextFiltered));
                    }}
                    placeholder={searchPlaceholder}
                    className={styles.searchInput}
                    aria-label={`Buscar en ${accessibleName}`}
                    autoComplete="off"
                  />
                  {busqueda && (
                    <button
                      type="button"
                      className={styles.searchClearBtn}
                      onClick={() => {
                        setBusqueda('');
                        setHighlightedIndex(findFirstEnabledIndex(normalizedOptions));
                        searchInputRef.current?.focus();
                      }}
                      aria-label="Limpiar búsqueda"
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}

              <ul
                ref={listboxRef}
                id={listboxId}
                role="listbox"
                aria-label={accessibleName}
                className={styles.listbox}
                style={{ maxHeight: `${portalPos.maxHeight}px` }}
                tabIndex={mostrarBuscador ? -1 : 0}
              >
                {opcionesFiltradas.length > 0 ? (
                  opcionesFiltradas.map((opt, idx) => {
                    const isSelected = opt.value === currentValue;
                    const isHighlighted = idx === highlightedIndex;
                    return (
                      <li
                        key={`${opt.value}-${idx}`}
                        role="option"
                        aria-selected={isSelected}
                        aria-disabled={opt.disabled ? 'true' : undefined}
                        className={[
                          styles.option,
                          isHighlighted && !opt.disabled ? styles.optionHighlighted : '',
                          isSelected ? styles.optionSelected : '',
                          opt.disabled ? styles.optionDisabled : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onMouseEnter={() => {
                          if (!opt.disabled) setHighlightedIndex(idx);
                        }}
                        onMouseDown={(e) => {
                          // Evita perder el foco antes de ejecutar la selección
                          e.preventDefault();
                        }}
                        onClick={() => handleSelectOption(opt)}
                      >
                        <div className={styles.optionContent}>
                          <div className={styles.optionLabelRow}>
                            <span className={styles.optionLabel}>{opt.label}</span>
                            {opt.badges && opt.badges.length > 0 && (
                              <span className={styles.badgesRow}>
                                {opt.badges.map((badge, bIdx) => (
                                  <span
                                    key={`${badge.label}-${bIdx}`}
                                    className={`${styles.badge} ${getBadgeToneClass(badge.tone)}`}
                                  >
                                    {badge.label}
                                  </span>
                                ))}
                              </span>
                            )}
                          </div>
                          {opt.description && (
                            <span className={styles.optionDescription}>{opt.description}</span>
                          )}
                        </div>
                        {isSelected && (
                          <Check size={14} className={styles.checkIcon} aria-hidden="true" />
                        )}
                      </li>
                    );
                  })
                ) : (
                  <li className={styles.emptyState}>{emptySearchMessage}</li>
                )}
              </ul>
            </div>,
            document.body
          )
        : null;

    return (
      <div ref={wrapperRef} className={styles.wrapper} style={style}>
        {label && (
          <label htmlFor={selectId} className={styles.label}>
            {label} {requiredIndicator && <span className={styles.required}>*</span>}
          </label>
        )}

        {/* Select nativo sincronizado para compatibilidad con formularios, accesibilidad y tests */}
        <select
          ref={setMergedRef}
          id={selectId}
          aria-label={ariaLabel}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          value={value}
          defaultValue={defaultValue}
          onChange={handleNativeSelectChange}
          disabled={disabled}
          tabIndex={-1}
          className={styles.srOnly}
          {...props}
        >
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.description ? `${opt.label} (${opt.description})` : opt.label}
                </option>
              ))
            : children}
        </select>

        {/* Disparador visual institucional Flat UI */}
        <div
          ref={triggerContainerRef}
          className={[
            styles.triggerContainer,
            isOpen ? styles.triggerOpen : '',
            error ? styles.triggerError : '',
            disabled ? styles.triggerDisabled : '',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <button
            ref={triggerRef}
            type="button"
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-controls={listboxId}
            data-select-trigger={selectId || undefined}
            className={styles.triggerButton}
            onClick={() => {
              if (isOpen) {
                closeDropdown(false);
              } else {
                openDropdown();
              }
            }}
            onKeyDown={handleTriggerKeyDown}
          >
            <span
              className={`${styles.triggerValue} ${
                isPlaceholderSelected ? styles.triggerPlaceholder : ''
              }`.trim()}
            >
              {displayLabel}
            </span>
            {opcionSeleccionada?.description && !isPlaceholderSelected && (
              <span className={styles.triggerMeta}>{opcionSeleccionada.description}</span>
            )}
          </button>

          {showClearButton && (
            <button
              type="button"
              className={styles.clearBtn}
              aria-label="Limpiar selección"
              title="Limpiar selección"
              onClick={() => {
                emitChange('');
                if (isOpen) {
                  closeDropdown(true);
                } else {
                  triggerRef.current?.focus();
                }
              }}
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}

          <span
            className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`.trim()}
            aria-hidden="true"
            onClick={() => {
              if (disabled) return;
              if (isOpen) {
                closeDropdown(false);
              } else {
                openDropdown();
              }
            }}
          >
            <ChevronDown size={15} />
          </span>
        </div>

        {portalContent}

        {error ? (
          <span id={errorId} className={styles.errorText} role="alert">
            {error}
          </span>
        ) : helperText ? (
          <span className={styles.helperText}>{helperText}</span>
        ) : null}
      </div>
    );
  }
);

Select.displayName = 'Select';
export default Select;
