export function compact(n) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)} mlrd`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)} mln`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}K`;
  return String(n);
}

export function useRevenueChartModel({ data }) {
  const hasData = (data || []).some((d) => d.value > 0);
  if (!hasData) {
    return { variant: 0 as const };
  }
  return { variant: 1 as const, data };
}
