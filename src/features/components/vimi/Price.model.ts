export function usePriceModel({ value, currency = "so'm", size = 'md', className = '' }) {
  const formatted = new Intl.NumberFormat('en-US').format(Math.round(Number(value) || 0)).replace(/,/g, ' ');
  const sizes = { sm: 'text-base', md: 'text-lg', lg: 'text-2xl' };
  return { currency, size, className, formatted, sizes };
}
