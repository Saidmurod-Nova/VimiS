'use client';

import { makeStore, preferences, type State } from './store';
import { supabase } from './supabase';
import { accountApi } from './accountApi';
import { liveTables } from './liveTables';
import { marketplaceApi } from './useMarketplace';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { useEffect, useState, type ReactNode } from 'react';

const key = 'vimi:theme';

export function useTheme() {
  const dispatch = useDispatch();
  const theme = useSelector((state: State) => state.preferences.theme);
  return { theme, toggleTheme: () => dispatch(preferences.actions.toggleTheme()) };
}

function ThemeSync() {
  const { theme } = useTheme();
  const dispatch = useDispatch();
  useEffect(() => {
    if (!theme) {
      const saved = localStorage.getItem(key);
      dispatch(preferences.actions.selectTheme(saved === 'dark' || saved === 'light'
        ? saved : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
      return;
    }
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(key, theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#14201a' : '#f6faf7');
  }, [dispatch, theme]);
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
        const tags: Array<'Catalog'|'Highlights'|'Branch'|'Product'|'Search'> = [];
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
  const [store] = useState(makeStore);
  return <Provider store={store}><ThemeSync /><CatalogSubscription />{children}</Provider>;
}
