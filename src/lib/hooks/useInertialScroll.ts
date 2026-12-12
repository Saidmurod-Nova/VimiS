import { useEffect, useRef, type HTMLAttributes } from "react";

export function useInertialScroll(): HTMLAttributes<HTMLDivElement> {
  const frame = useRef(0);
  const dragged = useRef(false);
  const drag = useRef<{ id: number; start: number; left: number; x: number; time: number; speed: number } | null>(null);
  const stop = () => cancelAnimationFrame(frame.current);
  useEffect(() => stop, []);

  return {
    onWheel: stop,
    onPointerDown(e) {
      stop();
      dragged.current = false;
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag.current = {id:e.pointerId, start:e.clientX, left:e.currentTarget.scrollLeft, x:e.clientX, time:e.timeStamp, speed:0};
    },
    onPointerMove(e) {
      const d = drag.current;
      if (!d || d.id !== e.pointerId || !(e.buttons & 1)) return;
      if (!dragged.current && Math.abs(e.clientX - d.start) <= 4) return;
      if (!dragged.current) e.currentTarget.setPointerCapture(e.pointerId);
      dragged.current = true;
      const dt = Math.max(4, e.timeStamp - d.time);
      d.speed = 0.65 * (d.x - e.clientX) / dt + 0.35 * d.speed;
      d.x = e.clientX;
      d.time = e.timeStamp;
      e.currentTarget.scrollLeft = d.left + d.start - d.x;
    },
    onPointerCancel() { drag.current = null; },
    onPointerUp(e) {
      const d = drag.current;
      drag.current = null;
      if (!d || !dragged.current || e.timeStamp - d.time > 90 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const strip = e.currentTarget;
      let speed = Math.min(4, Math.max(-4, d.speed));
      let last = performance.now();
      let left = strip.scrollLeft;
      function step(now: number) {
        const dt = Math.max(0, Math.min(48, now - last));
        last = now;
        left += speed * dt;
        strip.scrollLeft = left;
        speed *= Math.exp(-dt / 270);
        if (Math.abs(speed) > 0.025 && left > 0 && left < strip.scrollWidth - strip.clientWidth)
          frame.current = requestAnimationFrame(step);
      }
      frame.current = requestAnimationFrame(step);
    },
    onClickCapture(e) {
      if (dragged.current && e.detail) {
        e.preventDefault();
        e.stopPropagation();
        dragged.current = false;
      }
    },
  };
}
