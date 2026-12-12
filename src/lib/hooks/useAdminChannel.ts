import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { supabase } from '@/lib/supabase/supabase';
import { liveTables } from '@/lib/store/slices/liveTables';

export function useAdminChannel() {
  const dispatch = useDispatch();
  useEffect(() => {
    if (!supabase) return;
    let timer: ReturnType<typeof setTimeout>;
    const tables = new Set<string>();
    function refresh(key: string) {
      tables.add(key);
      clearTimeout(timer);
      timer = setTimeout(() => {
        dispatch(liveTables.actions.changed([...tables]));
        tables.clear();
      }, 200);
    }
    const channel = supabase.channel('vimis-admin', {config:{private:true}})
      .on('broadcast',{event:'changed'}, msg => refresh('admin:' + msg.payload.table))
      .subscribe(status => { if (status === 'SUBSCRIBED') refresh('*'); });
    return () => { clearTimeout(timer); void supabase.removeChannel(channel); };
  }, [dispatch]);
}
