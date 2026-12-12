export function useOrderTrendChartModel({ data }) {
  const hasData = (data || []).some((d) => (d.total || 0) > 0);
  if (!hasData) {
    return { variant: 0 as const };
  }
  return { variant: 1 as const, data };
}
