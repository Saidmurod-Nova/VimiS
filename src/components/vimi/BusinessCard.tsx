import { useBusinessCardModel } from '@/features/components/vimi/BusinessCard.model';
import Link from 'next/link';

export default function BusinessCard(inputProps: Parameters<typeof useBusinessCardModel>[0]) {
  const model = useBusinessCardModel(inputProps);
  const { to, onClick, className, style, content } = model;
  return to ? (
    <Link href={to} className={style}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={style}>
      {content}
    </button>
  );
}
