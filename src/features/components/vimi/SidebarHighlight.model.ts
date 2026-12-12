import { useEffect, useRef } from 'react';

export const rows = 'a[href]:not([data-sidebar-logo]), button[aria-pressed]';

export function useSidebarHighlightModel() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const panel = marker.current?.closest('aside, .liquid-aside');
    if (!panel) return;
    const highlight = document.createElement('span');
    highlight.className = 'sidebar-floating-highlight';
    highlight.setAttribute('aria-hidden', 'true');

    function show(target: EventTarget | null) {
      const row =
        target instanceof Element ? (target.closest('[data-category-row]') ?? target.closest(rows)) : null;
      if (!row || !panel?.contains(row) || highlight.parentElement === row) return;
      const previous = highlight.isConnected ? highlight.getBoundingClientRect() : null;
      highlight.getAnimations().forEach((animation) => animation.cancel());
      row.append(highlight);
      const next = highlight.getBoundingClientRect();
      if (previous && next.width && next.height && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        highlight.animate(
          [
            {
              transform: `translate(${previous.x - next.x}px, ${previous.y - next.y}px) scale(${previous.width / next.width}, ${previous.height / next.height})`,
            },
            { transform: 'none' },
          ],
          { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' },
        );
      }
    }

    function restore() {
      const selected = panel?.querySelector(
        '[aria-current="page"], [aria-current="location"], [aria-pressed="true"]',
      );
      if (selected) show(selected);
      else highlight.remove();
    }
    const enter = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('[data-sidebar-logo]')) restore();
      else show(event.target);
    };
    const blur = (event: Event) => {
      if (!panel.contains((event as FocusEvent).relatedTarget as Node | null)) restore();
    };
    restore();
    panel.setAttribute('data-floating-menu', '');
    panel.addEventListener('pointerover', enter);
    panel.addEventListener('focusin', enter);
    panel.addEventListener('pointerleave', restore);
    panel.addEventListener('focusout', blur);
    const observer = new MutationObserver(restore);
    observer.observe(panel, {
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-current', 'aria-pressed'],
    });
    return () => {
      observer.disconnect();
      panel.removeAttribute('data-floating-menu');
      panel.removeEventListener('pointerover', enter);
      panel.removeEventListener('focusin', enter);
      panel.removeEventListener('pointerleave', restore);
      panel.removeEventListener('focusout', blur);
      highlight.remove();
    };
  }, []);
  return { marker };
}
