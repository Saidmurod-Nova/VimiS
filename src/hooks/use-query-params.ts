import { useSearchParams } from 'next/navigation';

export function useQueryParams() {
  const params = useSearchParams();

  function update(value: URLSearchParams | Record<string, string> | ((current: URLSearchParams) => URLSearchParams), { replace = false } = {}) {
    const url = new URL(window.location.href);
    const next = typeof value === 'function' ? value(url.searchParams) : value;
    url.search = new URLSearchParams(next).toString();
    if (replace) window.history.replaceState(null, '', url);
    else window.history.pushState(null, '', url);
  }

  return [params, update] as const;
}
