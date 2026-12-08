"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const HOLD_DURATION = 900;

type HoldToDeleteButtonProps = {
  onConfirm: () => void | Promise<void>;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  iconOnly?: boolean;
  ariaLabel: string;
  ariaDescription?: string;
  title?: string;
};

export default function HoldToDeleteButton({
  onConfirm,
  children,
  className,
  disabled = false,
  iconOnly = false,
  ariaLabel,
  ariaDescription,
  title,
}: HoldToDeleteButtonProps) {
  const [holding, setHolding] = useState(false);
  const [busy, setBusy] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressKeyboardClickRef = useRef(false);
  const busyRef = useRef(false);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (clickResetRef.current) clearTimeout(clickResetRef.current);
  }, []);

  const stopHold = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
  };

  const confirm = async () => {
    if (disabled || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const startHold = () => {
    if (disabled || busy || timerRef.current) return;
    setHolding(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setHolding(false);
      void confirm();
    }, HOLD_DURATION);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((event.key === " " || event.key === "Enter") && !event.repeat) {
      event.preventDefault();
      suppressKeyboardClickRef.current = true;
      startHold();
    }
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === " " || event.key === "Enter") {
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

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-description={ariaDescription}
      aria-busy={busy}
      title={title || ariaDescription || ariaLabel}
      disabled={disabled || busy}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        startHold();
      }}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={stopHold}
      onClick={handleClick}
      className={cn(
        "relative isolate inline-flex min-h-10 select-none items-center justify-center gap-2 overflow-hidden rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground transition duration-200 hover:bg-destructive/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        iconOnly && "h-10 w-10 min-h-10 rounded-full bg-transparent p-0 text-destructive hover:bg-destructive/5 hover:text-destructive",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 origin-left bg-white/20 transition-transform ease-linear motion-reduce:transition-none"
        style={{
          transform: `scaleX(${holding ? 1 : 0})`,
          transitionDuration: holding ? `${HOLD_DURATION}ms` : "120ms",
        }}
      />
      <span className={cn("relative z-10 inline-flex items-center gap-2", iconOnly && "gap-0")}>
        {iconOnly || !holding ? children : "Ushlab turing..."}
      </span>
      {iconOnly && (
        <span className="sr-only" aria-live="polite">
          {holding ? "Ushlab turing..." : "O‘chirish uchun bosib ushlab turing."}
        </span>
      )}
    </button>
  );
}
