'use client';

import { useEffect, useRef } from 'react';

export default function HeaderProgress() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current!;
    const header = svg.parentElement!;
    const [left, right] = Array.from(svg.querySelectorAll('path'));
    const native = CSS.supports('animation-timeline: scroll(root block)');
    let frame = 0;

    function update() {
      frame = 0;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
      svg.style.strokeDashoffset = String(1 - progress);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function resize() {
      const { width, height } = svg.getBoundingClientRect();
      if (!width || !height) return;
      const radius = getComputedStyle(header).borderTopLeftRadius;
      const r = Math.max(0, Math.min(width / 2, height / 2,
        radius.includes('%') ? height / 2 : parseFloat(radius) - 1));
      const half = width / 2;
      const d = `M ${half} ${height} H ${r} A ${r} ${r} 0 0 1 0 ${height - r} V ${r} A ${r} ${r} 0 0 1 ${r} 0 H ${half}`;
      left.setAttribute('d', d);
      right.setAttribute('d', d);
      right.setAttribute('transform', `translate(${width} 0) scale(-1 1)`);
    }

    const shape = new ResizeObserver(resize);
    shape.observe(svg);
    const content = native ? null : new ResizeObserver(schedule);
    content?.observe(document.body);
    if (!native) {
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      schedule();
    }
    return () => {
      shape.disconnect();
      content?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg ref={ref} aria-hidden="true" className="header-progress text-primary"
      fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="1 1" strokeDashoffset="1">
      <path pathLength="1" />
      <path pathLength="1" />
    </svg>
  );
}
