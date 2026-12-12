import { useDraft } from '@/lib/store/hooks/useDraft';
import React, { useEffect, useRef } from 'react';

export const HOLD_DURATION = 900;
export type HoldToDeleteButtonProps = {
  onConfirm: () => void | Promise<void>;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  iconOnly?: boolean;
  ariaLabel: string;
  ariaDescription?: string;
  title?: string;
};

export function useHoldToDeleteButtonModel({
  onConfirm,
  children,
  className,
  disabled = false,
  iconOnly = false,
  ariaLabel,
  ariaDescription,
  title,
}: HoldToDeleteButtonProps) {
  const [{ holding, busy }, updateView] = useDraft(
    {
      holding: false,
      busy: false,
    },
    'HoldToDeleteButton',
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressKeyboardClickRef = useRef(false);
  const busyRef = useRef(false);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (clickResetRef.current) clearTimeout(clickResetRef.current);
    },
    [],
  );

  const stopHold = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    updateView({ holding: false });
  };

  const confirm = async () => {
    if (disabled || busyRef.current) return;
    busyRef.current = true;
    updateView({ busy: true });
    try {
      await onConfirm();
    } finally {
      busyRef.current = false;
      updateView({ busy: false });
    }
  };

  const startHold = () => {
    if (disabled || busy || timerRef.current) return;
    updateView({ holding: true });
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      updateView({ holding: false });
      void confirm();
    }, HOLD_DURATION);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
      event.preventDefault();
      suppressKeyboardClickRef.current = true;
      startHold();
    }
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      stopHold();
      if (clickResetRef.current) clearTimeout(clickResetRef.current);
      clickResetRef.current = setTimeout(() => {
        suppressKeyboardClickRef.current = false;
        clickResetRef.current = null;
      }, 0);
    }
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (event.detail === 0 && !suppressKeyboardClickRef.current) void confirm();
  };

  return {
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
    onPointerDownButton: (event) => {
      if (event.button !== 0) return;
      startHold();
    },
    onContextMenuButton: (event) => event.preventDefault(),
  };
}
