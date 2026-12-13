import Spinner from '@/components/Spinner';
export default function ProductLoading() {
  return (
    <div role="status" className="grid min-h-[50vh] place-items-center text-sm text-muted-foreground">
      <Spinner />Mahsulot yuklanmoqda…
    </div>
  );
}
