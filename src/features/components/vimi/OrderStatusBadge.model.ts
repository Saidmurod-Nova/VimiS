export const STATUS = {
  pending: { label: 'Kutilmoqda', cls: 'bg-warning/15 text-warning' },
  accepted: { label: 'Qabul qilingan', cls: 'bg-primary/10 text-primary' },
  preparing: { label: 'Tayyorlanmoqda', cls: 'bg-primary/10 text-primary' },
  delivering: { label: 'Yetkazilmoqda', cls: 'bg-indigo-100 text-indigo-700' },
  completed: { label: 'Yakunlandi', cls: 'bg-success/15 text-success' },
  cancelled: { label: 'Bekor qilindi', cls: 'bg-destructive/10 text-destructive' },
};
export function statusLabel(status) {
  return (STATUS[status] && STATUS[status].label) || status || '—';
}

export function useOrderStatusBadgeModel({ status, className = '' }) {
  const s = STATUS[status] || { label: status || '—', cls: 'bg-secondary text-muted-foreground' };
  return { className, s };
}
