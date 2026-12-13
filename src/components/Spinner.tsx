import { LoaderCircle } from 'lucide-react';

export default function Spinner({ className = 'mr-2 inline-block size-4 align-middle' }) {
  return <LoaderCircle aria-hidden="true" className={`shrink-0 animate-spin motion-reduce:animate-none ${className}`} />;
}
