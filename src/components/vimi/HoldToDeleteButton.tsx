'use client';

import { useHoldToDeleteButtonModel, HOLD_DURATION } from '@/features/components/vimi/HoldToDeleteButton.model';
import { cn } from '@/lib/utils';

export default function HoldToDeleteButton(inputProps: Parameters<typeof useHoldToDeleteButtonModel>[0]) {
  const model = useHoldToDeleteButtonModel(inputProps);
  const {
    children,
    className,
    disabled,
    iconOnly,
    ariaLabel,
    ariaDescription,
    title,
    holding,
    busy,
    stopHold,
    handleKeyDown,
    handleKeyUp,
    handleClick,
  } = model;
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-description={ariaDescription}
      aria-busy={busy}
      title={title || ariaDescription || ariaLabel}
      disabled={disabled || busy}
      onPointerDown={model.onPointerDownButton}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onContextMenu={model.onContextMenuButton}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={stopHold}
      onClick={handleClick}
      className={cn(
        'relative isolate inline-flex min-h-10 select-none items-center justify-center gap-2 overflow-hidden rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground transition duration-200 hover:bg-destructive/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
        iconOnly &&
          'h-10 w-10 min-h-10 rounded-full bg-transparent p-0 text-destructive hover:bg-destructive/5 hover:text-destructive',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 origin-left bg-white/20 transition-transform ease-linear motion-reduce:transition-none"
        style={{
          transform: `scaleX(${holding ? 1 : 0})`,
          transitionDuration: holding ? `${HOLD_DURATION}ms` : '120ms',
        }}
      />
      <span className={cn('relative z-10 inline-flex items-center gap-2', iconOnly && 'gap-0')}>
        {iconOnly || !holding ? children : 'Ushlab turing...'}
      </span>
      {iconOnly && (
        <span className="sr-only" aria-live="polite">
          {holding ? 'Ushlab turing...' : 'O‘chirish uchun bosib ushlab turing.'}
        </span>
      )}
    </button>
  );
}
