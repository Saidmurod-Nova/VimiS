import { useDraft } from '@/lib/store/hooks/useDraft';
import { useInertialScroll } from '@/lib/hooks/useInertialScroll';
import { useRef, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useBuyer } from '@/lib/providers/BuyerContext';
import { useMarketplace } from '@/lib/api/marketplaceApi';
import { useToast } from '@/components/ui/use-toast';

export function useMarketplaceHomeModel() {
  const router = useRouter();
  const { toast } = useToast();
  const { stores, loading, connectStore, removeSavedStore, selectedLocation } = useBuyer();
  const { catalog, highlights } = useMarketplace();
  const defaults = {
    storeCode: '',
    connecting: false,
    locationOpen: false,
    openCategory: '',
    closingCategory: '',
    openCategoryOffset: 0,
  };
  const [{ storeCode, connecting, locationOpen, openCategory, closingCategory, openCategoryOffset }, patchDraft] =
    useDraft(defaults);
  const setLocationOpen = (locationOpen: typeof defaults.locationOpen) => patchDraft({ locationOpen });
  const setOpenCategory = (openCategory: typeof defaults.openCategory) => patchDraft({ openCategory });
  const categoryStripRef = useRef<HTMLDivElement | null>(null);
  const dragHandlers = useInertialScroll();
  const categories = catalog.data?.categories || [];
  const products = catalog.data?.products || [];
  const favorites = stores.favorites;
  const recentlyVisited = stores.items
    .filter((item) => item.saved.last_visited_at)
    .sort((a, b) => new Date(b.saved.last_visited_at).getTime() - new Date(a.saved.last_visited_at).getTime());
  const locationLabel =
    selectedLocation?.address || selectedLocation?.city || selectedLocation?.region || 'Joylashuv tanlang';

  async function submitStoreCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = storeCode.trim();
    if (!code || connecting) return;
    patchDraft({ connecting: true });
    try {
      const data = await connectStore(code);
      toast({ title: 'Do‘konga ulandi', description: data.business.name });
      router.push(`/store/${data.business.store_id}`);
      patchDraft({ storeCode: '' });
    } catch {
      toast({ title: 'Do‘kon topilmadi yoki ulanmadi', variant: 'destructive' });
    } finally {
      patchDraft({ connecting: false });
    }
  }

  async function removeStore(id: string) {
    try {
      await removeSavedStore(id);
      toast({ title: 'Do‘kon o‘chirildi' });
    } catch {
      toast({ title: 'Do‘konni o‘chirib bo‘lmadi', variant: 'destructive' });
    }
  }

  return {
    stores,
    loading,
    catalog,
    highlights,
    storeCode,
    connecting,
    locationOpen,
    openCategory,
    closingCategory,
    openCategoryOffset,
    setLocationOpen,
    categoryStripRef,
    dragHandlers,
    categories,
    products,
    favorites,
    recentlyVisited,
    locationLabel,
    submitStoreCode,
    removeStore,
    onRetryHighlights: () => highlights.refetch(),
    onClickSetLocationOpen: () => setLocationOpen(true),
    onClickSearch: () => router.push('/search'),
    onChangeStoreCode: (event) => patchDraft({ storeCode: event.target.value }),
    onViewStore: (entry) => () => router.push(`/store/${entry.business.store_id}`),
    onClickClosingCategory: (hasChildren, open, category) => (event) => {
      if (!hasChildren) {
        router.push(`/catalog?categoryId=${encodeURIComponent(category.id)}`);
        return;
      }
      if (open) {
        patchDraft({ closingCategory: openCategory, openCategory: '' });
        window.setTimeout(() => patchDraft({ closingCategory: '' }), 300);
        return;
      }
      patchDraft({
        closingCategory: '',
        openCategory: category.id,
        openCategoryOffset: event.currentTarget.offsetLeft,
      });
      const selectedButton = event.currentTarget;
      requestAnimationFrame(() => {
        const strip = categoryStripRef.current;
        if (!strip || !selectedButton) return;
        const stripRect = strip.getBoundingClientRect();
        const buttonRect = selectedButton.getBoundingClientRect();
        const targetLeft =
          strip.scrollLeft + buttonRect.left + buttonRect.width / 2 - (stripRect.left + stripRect.width / 2);
        strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      });
    },
    onClickCatalog: (child) => () => router.push(`/catalog?categoryId=${encodeURIComponent(child.id)}`),
    onRetryCatalog: () => catalog.refetch(),
    onClickProductName: (product) => () => router.push(`/product/${product.id}`),
  };
}
