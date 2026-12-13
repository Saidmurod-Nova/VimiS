'use client';

import { useHeaderProgress } from '@/features/components/vimi/HeaderProgress.model';

export default function HeaderProgress() {
  const ref = useHeaderProgress();
  return (
    <svg ref={ref} aria-hidden="true" className="header-progress text-primary"
      fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="1 1" strokeDashoffset="1">
      <path pathLength="1" />
      <path pathLength="1" />
    </svg>
  );
}
