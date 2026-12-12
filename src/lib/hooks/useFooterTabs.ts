import { useEffect, useRef } from 'react';

export function useFooterTabs(enabled: boolean) {
  const footerRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const footer = footerRef.current;
    const tabs = tabsRef.current;
    if (!enabled || !footer || !tabs || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      tabs.toggleAttribute('inert', entry.isIntersecting);
      tabs.dataset.hidden = String(entry.isIntersecting);
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, [enabled]);
  return { footerRef, tabsRef };
}
