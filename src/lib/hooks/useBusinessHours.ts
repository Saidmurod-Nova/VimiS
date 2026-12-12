import {useSyncExternalStore} from "react";

type Hours = { hours_enabled?:boolean; opens_at?:string; closes_at?:string; early_open_date?:string };

function subscribe(tick: () => void) {
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
}
const seconds = () => Math.floor(Date.now() / 1000);
const skip = () => () => {};
export function useBusinessHours(business?: Hours) {
  const timestamp = useSyncExternalStore(business?.hours_enabled ? subscribe : skip, seconds, () => 0);
  const now = new Date(timestamp * 1000);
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
