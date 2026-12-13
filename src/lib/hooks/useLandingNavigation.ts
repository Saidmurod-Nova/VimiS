import { useEffect, useRef } from 'react';

export const landingSections = [
  ['bosh-sahifa', 'Bosh sahifa'],
  ['katalog', 'Katalog'],
  ['kategoriyalar', 'Kategoriyalar'],
  ['biznes', 'Biznes uchun'],
  ['kuryer', 'Kuryer'],
  ['platforma-haqida', 'Platforma haqida'],
] as const;

export function useLandingNavigation() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const page = root.current;
    if (!page) return;
    const header = page.querySelector('header')!;
    const nav = header.querySelector('nav')!;
    const track = header.querySelector<HTMLElement>('[data-progress]')!;
    const pill = nav.querySelector<HTMLElement>('[data-pill]')!;
    const links = Array.from(nav.querySelectorAll('a'));
    const sections = landingSections.map(([id]) => page.querySelector<HTMLElement>('#' + id)!);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let active = -1;
    let pending = -1;
    let anchor = -1;
    let destination = 0;
    let anchorUntil = 0;
    let timer = 0;
    let hovered: HTMLAnchorElement | null = null;
    let focused: HTMLAnchorElement | null = null;
    const events = new AbortController();
    const { signal } = events;

    function highlight() {
      const link = hovered ?? focused ?? links[active];
      if (!link) return;
      pill.style.width = link.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + link.offsetLeft + 'px)';
    }
    function select(index: number) {
      if (active === index) return;
      links[active]?.removeAttribute('aria-current');
      active = index;
      const link = links[index];
      link.setAttribute('aria-current', 'location');
      highlight();
      if (nav.scrollWidth > nav.clientWidth) {
        nav.scrollTo({
          left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2,
          behavior: motion.matches ? 'instant' : 'smooth',
        });
      }
      const hash = index ? link.hash : '';
      if (location.hash !== hash) history.replaceState(null, '', location.pathname + location.search + hash);
    }

    // Read layout only after content or viewport changes, never on each scroll tick.
    let thresholds: number[] = [];
    let max = 0;
    const nativeProgress = CSS.supports('animation-timeline: scroll(root block)');
    function refreshLayout() {
      const height = header.offsetHeight;
      const probe = height + Math.min(180, Math.max(70, (innerHeight - height) * 0.28));
      const y = scrollY;
      thresholds = sections.map(section => section.getBoundingClientRect().top + y - probe);
      max = document.documentElement.scrollHeight - innerHeight;
      highlight();
      schedule();
    }

    function measure() {
      frame = 0;
      const y = scrollY;
      if (!nativeProgress) {
        const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        track.style.transform = 'scaleX(' + progress + ')';
      }
      if (pending >= 0) return;
      let index = 0;
      while (index + 1 < thresholds.length && thresholds[index + 1] <= y) index++;
      select(max > 0 && y >= max - 3 ? sections.length - 1 : index);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    function targetTop(index: number) {
      return Math.max(0, scrollY + sections[index].getBoundingClientRect().top - header.offsetHeight - 12);
    }
    // Catalog cards can arrive after a hash jump. Correct only layout shifts,
    // never a manual scroll away from the requested destination.
    function realign() {
      if (anchor < 0 || performance.now() > anchorUntil) return;
      const top = targetTop(anchor);
      if (Math.abs(top - destination) > 2) {
        destination = top;
        window.scrollTo({ top, behavior: 'instant' });
      }
    }
    function release() {
      if (anchor < 0) return;
      anchor = -1;
      finish();
    }
    function finish() {
      realign();
      clearTimeout(timer);
      pending = -1;
      schedule();
    }
    function onScroll() {
      schedule();
      if (pending < 0) return;
      clearTimeout(timer);
      timer = window.setTimeout(finish, 160);
    }
    function go(index: number, smooth: boolean) {
      pending = index;
      anchor = index;
      anchorUntil = performance.now() + 2800;
      select(index);
      const top = targetTop(index);
      destination = top;
      window.scrollTo({ top, behavior: smooth && !motion.matches ? 'smooth' : 'instant' });
      onScroll();
    }

    links.forEach((link) => {
      link.addEventListener(
        'pointerenter',
        (event) => {
          if (event.pointerType === 'mouse') {
            hovered = link;
            highlight();
          }
        },
        { signal },
      );
      link.addEventListener(
        'pointerleave',
        () => {
          hovered = null;
          highlight();
        },
        { signal },
      );
      link.addEventListener(
        'focus',
        () => {
          if (link.matches(':focus-visible')) {
            focused = link;
            highlight();
          }
        },
        { signal },
      );
      link.addEventListener(
        'blur',
        () => {
          focused = null;
          highlight();
        },
        { signal },
      );
    });
    page.addEventListener(
      'click',
      (event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        const anchor = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
        const index = links.findIndex((link) => link.hash === anchor?.hash);
        if (index < 0) return;
        event.preventDefault();
        go(index, true);
      },
      { signal },
    );
    const reveal =
      !motion.matches && 'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                reveal?.unobserve(entry.target);
                entry.target.animate(
                  [
                    { opacity: 0, translate: '0 16px' },
                    { opacity: 1, translate: '0 0' },
                  ],
                  { duration: 460, easing: 'ease-out' },
                );
              }
            },
            { rootMargin: '0px 0px -24px 0px', threshold: 0.08 },
          )
        : null;
    sections.slice(1).forEach((section) => reveal?.observe(section.querySelector('h2') ?? section));
    const resize = new ResizeObserver(() => {
      if (pending < 0) realign();
      refreshLayout();
    });
    resize.observe(header);
    resize.observe(document.body);
    sections.forEach(section => resize.observe(section));
    links.forEach((link) => resize.observe(link));
    window.addEventListener('scroll', onScroll, { passive: true, signal });
    window.addEventListener('resize', refreshLayout, { signal });
    window.addEventListener('pointerdown', release, { passive: true, signal });
    window.addEventListener('wheel', release, { passive: true, signal });
    window.addEventListener('touchstart', release, { passive: true, signal });
    window.addEventListener(
      'keydown',
      (event) => {
        if (['ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', ' '].includes(event.key)) release();
      },
      { signal },
    );
    function openHash() {
      const index = links.findIndex((link) => link.hash === location.hash);
      if (index >= 0) go(index, false);
      else schedule();
    }
    window.addEventListener('hashchange', openHash, { signal });
    refreshLayout();
    openHash();
    return () => {
      events.abort();
      reveal?.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);
  return root;
}
