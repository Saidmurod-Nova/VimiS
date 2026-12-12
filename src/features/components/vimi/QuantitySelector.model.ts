export function useQuantitySelectorModel({ value, onChange, min = 1, max = 99, size = 'md' }) {
  const dims = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  return {
    value,
    min,
    max,
    dims,
    onClickButton: () => onChange(Math.max(min, value - 1)),
    onClickButton2: () => onChange(Math.min(max, value + 1)),
  };
}
