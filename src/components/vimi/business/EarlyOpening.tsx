import { useEarlyOpeningModel } from '@/features/components/vimi/business/EarlyOpening.model';

export default function EarlyOpening(inputProps: Parameters<typeof useEarlyOpeningModel>[0]) {
  const model = useEarlyOpeningModel(inputProps);
  if (model.variant === 0) {
    return null;
  }
  const { business, confirm, busy, error } = model;
  return (
    <section className="space-y-2 rounded-xl border border-border bg-card p-4">
      <p>Ish vaqtingiz hali boshlanmagan. Do‘kon odatda {business.opens_at.slice(0, 5)} da ochiladi.</p>
      {confirm ? (
        <div className="flex gap-4">
          <button disabled={busy} onClick={model.onClickBusy}>
            Bugun hozir boshlash
          </button>
          <button onClick={model.onClickSetConfirm}>Bekor qilish</button>
        </div>
      ) : (
        <button onClick={model.onClickSetConfirm2} className="text-primary">
          Ishni erta boshlash
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
