import {useEffect, useState} from "react";

type Hours = { hours_enabled?:boolean; opens_at?:string; closes_at?:string; early_open_date?:string };

export function useBusinessHours(business?: Hours) {
  const [now,setNow] = useState(() => new Date());
  useEffect(() => {
    if (!business?.hours_enabled) return;
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [business?.hours_enabled]);
  const options = {timeZone:"Asia/Tashkent"};
  const time = now.toLocaleTimeString("sv-SE",options);
  const today = now.toLocaleDateString("sv-SE",options);
  const start = business?.opens_at;
  const end = business?.closes_at;
  if (!business?.hours_enabled || !start || !end) return {closed:false, canStart:false};
  const overnight = start > end;
  const regular = overnight ? time >= start || time < end : time >= start && time < end;
  const early = business.early_open_date === today && (overnight || time < end);
  const closed = !regular && !early;
  return {closed, canStart:closed && time < start};
}
