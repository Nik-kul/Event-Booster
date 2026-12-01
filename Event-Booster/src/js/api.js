const API_KEY = process.env.TICKETMASTER_API_KEY;
const BASE = 'https://app.ticketmaster.com/discovery/v2/';
export const PAGE_SIZE = 20;
export async function request(path, params={}, signal) {
  if (!API_KEY) throw new Error('Missing API key');
  const url = new URL(path, BASE);
  url.searchParams.set('apikey', API_KEY);
  Object.entries(params).forEach(([key, value]) => { if(value !== '' && value != null) url.searchParams.set(key, value); });
  const timeout = AbortSignal.timeout(7000);
  const response = await fetch(url, {signal:signal ? AbortSignal.any([signal,timeout]) : timeout});
  if (!response.ok) throw new Error(`API error ${response.status}`);
  return response.json();
}
export function getEvents({keyword,country,attractionId,page},signal){
  return request('events.json',{keyword,countryCode:country,attractionId,page,size:PAGE_SIZE,sort:'date,asc'},signal);
}
export function getEvent(id,signal){return request(`events/${encodeURIComponent(id)}.json`,{},signal);}
