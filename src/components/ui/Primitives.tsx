import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--color-accent)] text-[var(--color-accent-fg)] border border-transparent hover:brightness-110 shadow-sm',
  secondary:
    'bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border)] hover:bg-[var(--color-surface-muted)]',
  ghost:
    'bg-transparent text-[var(--color-text)] border border-transparent hover:bg-[var(--color-surface-muted)]',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-[34px] px-3 py-1.5 text-xs gap-1.5',
  md: 'min-h-[42px] px-4 py-2 text-sm gap-2',
  lg: 'min-h-[48px] px-6 py-2.5 text-sm sm:text-base gap-2.5',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    leftIcon,
    rightIcon,
    fullWidth = false,
    className,
    type = 'button',
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-medium tracking-[-0.01em] transition-[background-color,border-color,color,transform,filter] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 select-none whitespace-nowrap',
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {leftIcon ? <span className="inline-flex shrink-0 items-center">{leftIcon}</span> : null}
      <span>{children}</span>
      {rightIcon ? <span className="inline-flex shrink-0 items-center">{rightIcon}</span> : null}
    </button>
  );
});

export type CardVariant = 'default' | 'muted' | 'accent';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  interactive?: boolean;
}

const CARD_VARIANTS: Record<CardVariant, string> = {
  default: 'bg-[var(--color-surface)] border-[var(--color-border)]',
  muted: 'bg-[var(--color-surface-muted)] border-[var(--color-border)]',
  accent:
    'bg-[var(--color-surface)] border-[color-mix(in_srgb,var(--color-accent)_45%,var(--color-border))]',
};

const CARD_PADDINGS: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = 'default', padding = 'md', interactive = false, className, children, ...props },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        'rounded-[16px] border shadow-[var(--shadow-card)] transition-[border-color,background-color,transform] duration-200',
        CARD_VARIANTS[variant],
        CARD_PADDINGS[padding],
        interactive && 'hover:border-[var(--color-text-muted)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});

export interface EyebrowProps extends React.HTMLAttributes<HTMLDivElement> {
  dot?: boolean | 'accent' | 'live';
}

export function Eyebrow({ dot = false, className, children, ...props }: EyebrowProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--color-text-muted)]',
        className
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={cn(
            'inline-block h-1.5 w-1.5 rounded-full',
            dot === 'live'
              ? 'bg-[var(--color-accent-secondary)]'
              : 'bg-[var(--color-accent)]'
          )}
        />
      ) : null}
      <span>{children}</span>
    </div>
  );
}

export type BadgeVariant = 'default' | 'accent' | 'verified' | 'muted';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default:
    'bg-[var(--color-surface)] text-[var(--color-text)] border-[var(--color-border)]',
  muted:
    'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] border-[var(--color-border)]',
  accent:
    'bg-[color-mix(in_srgb,var(--color-accent)_12%,var(--color-surface))] text-[var(--color-accent)] border-[color-mix(in_srgb,var(--color-accent)_34%,var(--color-border))]',
  verified:
    'bg-[color-mix(in_srgb,var(--color-accent-secondary)_12%,var(--color-surface))] text-[var(--color-accent-secondary)] border-[color-mix(in_srgb,var(--color-accent-secondary)_36%,var(--color-border))]',
};

export function Badge({ variant = 'default', className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 whitespace-nowrap',
        BADGE_VARIANTS[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export interface MetricTileProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
  delta?: string;
  hint?: string;
  icon?: React.ReactNode;
  accent?: 'default' | 'primary' | 'secondary';
}

export function MetricTile({
  label,
  value,
  delta,
  hint,
  icon,
  accent = 'default',
  className,
  ...props
}: MetricTileProps) {
  return (
    <div
      className={cn(
        'rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 flex flex-col justify-between gap-2',
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
          {label}
        </span>
        {icon ? (
          <span className="text-[var(--color-text-muted)] inline-flex items-center">{icon}</span>
        ) : null}
      </div>
      <div className="flex items-baseline justify-between gap-2 flex-wrap">
        <span
          className={cn(
            'font-mono-tabular text-2xl sm:text-[1.7rem] font-semibold tracking-tight leading-none',
            accent === 'primary' && 'text-[var(--color-accent)]',
            accent === 'secondary' && 'text-[var(--color-accent-secondary)]',
            accent === 'default' && 'text-[var(--color-text)]'
          )}
        >
          {value}
        </span>
        {delta ? (
          <span className="font-mono-tabular text-xs font-medium text-[var(--color-accent-secondary)]">
            {delta}
          </span>
        ) : null}
      </div>
      {hint ? <p className="text-xs text-[var(--color-text-muted)] leading-snug">{hint}</p> : null}
    </div>
  );
}

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

const MODAL_WIDTHS = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-2xl',
} as const;

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'md',
  children,
}: ModalProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[3px]"
            aria-hidden="true"
          />
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'relative z-10 w-full rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-2xl overflow-hidden flex flex-col max-h-[min(88vh,760px)]',
              MODAL_WIDTHS[maxWidth]
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <h2 id={titleId} className="font-display text-2xl sm:text-[1.75rem] leading-tight">
                  {title}
                </h2>
                {subtitle ? (
                  <p className="mt-1 text-xs sm:text-sm text-[var(--color-text-muted)]">
                    {subtitle}
                  </p>
                ) : null}
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text)] hover:border-[var(--color-text-muted)] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  side?: 'right' | 'bottom';
  children: React.ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  side = 'right',
  children,
}: DrawerProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  const isBottom = side === 'bottom';

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div
          className={cn(
            'fixed inset-0 z-50 flex',
            isBottom ? 'items-end justify-center' : 'items-stretch justify-end'
          )}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[3px]"
            aria-hidden="true"
          />
          <motion.div
            initial={isBottom ? { y: '100%' } : { x: '100%' }}
            animate={isBottom ? { y: 0 } : { x: 0 }}
            exit={isBottom ? { y: '100%' } : { x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'relative z-10 flex flex-col border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-2xl',
              isBottom
                ? 'w-full max-w-2xl max-h-[88vh] rounded-t-[20px] border-t border-x'
                : 'h-full w-full max-w-lg border-l'
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <h2 id={titleId} className="font-display text-2xl leading-tight">
                  {title}
                </h2>
                {subtitle ? (
                  <p className="mt-1 text-xs sm:text-sm text-[var(--color-text-muted)]">
                    {subtitle}
                  </p>
                ) : null}
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text)] hover:border-[var(--color-text-muted)] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}

export interface SegmentTabItem<T extends string = string> {
  id: T;
  label: string;
  badge?: string | number;
  icon?: React.ReactNode;
}

export interface SegmentTabsProps<T extends string = string> {
  items: readonly SegmentTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId?: string;
  size?: 'sm' | 'md';
  ariaLabel?: string;
  className?: string;
}

export function SegmentTabs<T extends string = string>({
  items,
  value,
  onChange,
  layoutId,
  size = 'md',
  ariaLabel = 'Section filter',
  className,
}: SegmentTabsProps<T>) {
  const autoId = useId();
  const activeLayoutId = layoutId ?? `segment-pill-${autoId}`;

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex max-w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1',
        className
      )}
    >
      {items.map((item) => {
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              'relative inline-flex shrink-0 items-center gap-1.5 rounded-full font-medium transition-colors whitespace-nowrap',
              size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm',
              isActive
                ? 'text-[var(--color-text)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
            )}
          >
            {isActive ? (
              <motion.span
                layoutId={activeLayoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xs"
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {item.icon ? <span className="inline-flex items-center">{item.icon}</span> : null}
              <span>{item.label}</span>
              {item.badge !== undefined ? (
                <span className="font-mono-tabular rounded-full bg-[var(--color-surface-muted)] px-1.5 py-0.5 text-[10px] leading-none text-[var(--color-text-muted)]">
                  {item.badge}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
