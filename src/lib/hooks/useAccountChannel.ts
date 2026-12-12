import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { liveTables } from "@/lib/store/slices/liveTables";
import { accountApi } from '@/lib/api/accountApi';
import type { AppDispatch } from '@/lib/store/store';
import { supabase } from '@/lib/supabase/supabase';

const tags = ['Cart', 'Stores', 'Addresses', 'Businesses', 'Access', 'Orders', 'Courier', 'Notifications', 'CourierAssignments'] as const;

export function useAccountChannel(userId?: string, refreshProfile?: () => void) {
  const dispatch = useDispatch<AppDispatch>();
  useEffect(() => {
    if (!supabase || !userId) return;
    const pending = new Set<typeof tags[number]>();
    let timer: ReturnType<typeof setTimeout>;
    function schedule(tag: typeof tags[number]) {
      pending.add(tag);
      if (tag === "Access") pending.add("Courier");
      if (tag === "CourierAssignments" || tag === "Businesses") pending.add("Access");
      clearTimeout(timer);
      timer = setTimeout(() => {
        dispatch(liveTables.actions.changed([...pending]));
        dispatch(accountApi.util.invalidateTags([...pending].filter(tag => tag !== "Notifications" && tag !== "CourierAssignments").map(type => ({ type, id: userId }))));
        pending.clear();
      }, 150);
    }
    const channel = supabase.channel('account:' + userId, { config: { private: true } });
    channel.on('broadcast', {event:'Profile'}, () => refreshProfile?.());
    for (const tag of tags) channel.on('broadcast', { event: tag }, () => schedule(tag));
    channel.subscribe(status => { if (status === 'SUBSCRIBED') tags.forEach(schedule); });
    return () => { clearTimeout(timer); void supabase.removeChannel(channel); };
  }, [dispatch, userId, refreshProfile]);
}
