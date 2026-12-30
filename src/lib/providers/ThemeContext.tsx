'use client';

import { queryClientInstance } from '@/lib/api/query-client';
import { preferences } from '@/lib/store/slices/preferences';
import { makeStore, type State } from '@/lib/store/store';
import { supabase } from '@/lib/supabase/supabase';
import { accountApi } from '@/lib/api/accountApi';
import { liveTables } from '@/lib/store/slices/liveTables';
import { marketplaceApi } from '@/lib/api/marketplaceApi';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { useEffect, useRef, type ReactNode } from 'react';

const key = 'vimi:theme';
const designKey = 'vimi:design';
const designDefaultVersionKey = 'vimi:design-default-version';
const designDefaultVersion = '1';

export function useTheme() {
  const dispatch = useDispatch();
  const storedTheme = useSelector((state: State) => state.preferences.theme);
  const storedDesign = useSelector((state: State) => state.preferences.design);
  const theme = storedTheme ?? 'dark';
  const design = storedDesign ?? 'design';
  return {
    theme,
    design,
    toggleTheme: () => dispatch(preferences.actions.toggleTheme()),
    toggleDesign: () => dispatch(preferences.actions.toggleDesign()),
  };
}

function ThemeSync() {
  const theme = useSelector((state: State) => state.preferences.theme);
  const design = useSelector((state: State) => state.preferences.design);
  const dispatch = useDispatch();

  // Load the saved preference before applying any theme to the document.
  useEffect(() => {
    const saved = localStorage.getItem(key);
    const initialTheme = saved === 'dark' || saved === 'light' ? saved : 'dark';
    dispatch(preferences.actions.selectTheme(initialTheme));
    const savedDesign = localStorage.getItem(designKey);
    const hasUpdatedDesignDefault = localStorage.getItem(designDefaultVersionKey) === designDefaultVersion;
    const initialDesign = hasUpdatedDesignDefault && savedDesign === 'current' ? 'current' : 'design';
    localStorage.setItem(designDefaultVersionKey, designDefaultVersion);
    dispatch(preferences.actions.selectDesign(initialDesign));
  }, [dispatch]);

  // Do not overwrite saved preferences while Redux is still uninitialized.
  useEffect(() => {
    if (theme !== 'dark' && theme !== 'light') return;
    if (design !== 'current' && design !== 'design') return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.design = design;
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem(key, theme);
    localStorage.setItem(designKey, design);
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      design === 'design'
        ? theme === 'dark' ? '#010614' : '#F5F7FA'
        : theme === 'dark' ? '#071c17' : '#f5faf7'
    );
  }, [theme, design]);

  useEffect(() => {
    const syncFromAnotherTab = (event: StorageEvent) => {
      if (event.key === key && (event.newValue === 'dark' || event.newValue === 'light')) {
        dispatch(preferences.actions.selectTheme(event.newValue));
      }
      if (event.key === designKey && (event.newValue === 'current' || event.newValue === 'design')) {
        dispatch(preferences.actions.selectDesign(event.newValue));
      }
    };
    window.addEventListener('storage', syncFromAnotherTab);
    return () => window.removeEventListener('storage', syncFromAnotherTab);
  }, [dispatch]);

  return null;
}

function CatalogSubscription() {
  const dispatch = useDispatch<ReturnType<typeof makeStore>['dispatch']>();
  useEffect(() => {
    if (!supabase) return;
    let timer: ReturnType<typeof setTimeout>;
    const changed = new Set<string>();
    const refresh = (table: string) => {
      changed.add(table);
      clearTimeout(timer);
      timer = setTimeout(() => {
        const tables = [...changed];
        changed.clear();
        dispatch(liveTables.actions.changed(tables));
        const has = (...names: string[]) => tables.includes('*') || names.some(name => tables.includes(name));
        const tags: Array<'Catalog'|'Highlights'|'Branch'|'Product'|'Search'|'Areas'> = [];
        if (tables.includes('geo_areas')) {
          void queryClientInstance.invalidateQueries({ queryKey: ['geo_areas'] });
          tags.push('Areas');
        }
        if (has('products','categories','businesses','branches')) tags.push('Catalog');
        if (has('orders','order_items','categories','products','businesses','branches','branch_inventory')) tags.push('Highlights');
        if (has('branches','branch_inventory','businesses','products')) tags.push('Branch');
        if (has('branches','businesses','products')) tags.push('Product');
        if (has('products','businesses')) tags.push('Search');
        dispatch(marketplaceApi.util.invalidateTags(tags));
        if (tables.some(name => ['businesses','branches','*'].includes(name))) {
          dispatch(accountApi.util.invalidateTags(['Businesses','Stores','Access','Cart']));
        }
      }, 250);
    };
    const channel = supabase.channel('public-marketplace')
      .on('broadcast', { event: 'changed' }, msg => refresh(typeof msg.payload?.table === "string" ? msg.payload.table : '*'))
      .subscribe(status => { if (status === 'SUBSCRIBED') refresh('*'); });
    return () => { clearTimeout(timer); void supabase.removeChannel(channel); };
  }, [dispatch]);
  return null;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const instance = useRef<ReturnType<typeof makeStore> | null>(null);
  const store = instance.current ??= makeStore();
  return <Provider store={store}><ThemeSync /><CatalogSubscription />{children}</Provider>;
}
