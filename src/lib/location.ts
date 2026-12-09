import { queryClientInstance } from './query-client';
import { requireSupabase } from '@/lib/supabase';

// Great-circle distance in km between two {lat, lng} points.
export function haversineKm(a: Coordinates, b: Coordinates) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

type Coordinates = { lat: number; lng: number };
type DetectedLocation = {
  latitude: number;
  longitude: number;
  geo_area_id: string | null;
  address?: string;
  country: string;
  region: string;
  city: string;
  district: string;
  street?: string;
  mahalla?: string;
};
type GeoArea = {
  id: string;
  name: string;
  type: string;
  parent_id: string | null;
};
type AddressDetails = { street: string; mahalla: string };

const regionAliases = {
  xorazm: 'Xorazm viloyati',
  khorezm: 'Xorazm viloyati',
  xorezm: 'Xorazm viloyati',
  toshkent: 'Toshkent viloyati',
  samarqand: 'Samarqand viloyati',
  andijon: 'Andijon viloyati',
  buxoro: 'Buxoro viloyati',
  fargona: "Farg'ona viloyati",
  fergana: "Farg'ona viloyati",
  namangan: 'Namangan viloyati',
  qashqadaryo: 'Qashqadaryo viloyati',
  surxondaryo: 'Surxondaryo viloyati',
  sirdaryo: 'Sirdaryo viloyati',
  jizzax: 'Jizzax viloyati',
  navoiy: 'Navoiy viloyati',
};

function normalizeName(value: string) {
  return String(value || '')
    .toLocaleLowerCase('uz')
    .replace(/[ʻ'’]/g, '')
    .replace(/[^a-z\u0400-\u04ff\u0080-\u024f]+/gi, '')
    .replace(/\s+/g, '');
}

export function loadGeoAreas(filters: Record<string, string>) {
  return queryClientInstance.fetchQuery<GeoArea[]>({
    queryKey: ['geo_areas', filters],
    staleTime: 60000,
    queryFn: async () => {
      let query = requireSupabase().from('geo_areas').select('*');
      for (const [field, value] of Object.entries(filters))
        query = query.eq(field, value);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
  });
}

async function reverseGeocode(coords: Coordinates) {
  const key = process.env.NEXT_PUBLIC_GEOAPIFY_KEY;
  if (key) {
    const params = new URLSearchParams({
      lat: String(coords.lat),
      lon: String(coords.lng),
      format: 'json',
      apiKey: key,
    });
    try {
      const response = await fetch(
        `https://api.geoapify.com/v1/geocode/reverse?${params}`,
        { signal: AbortSignal.timeout(6000) },
      );
      const place = response.ok && (await response.json()).results?.[0];
      if (place)
        return {
          principalSubdivision: place.state,
          locality: place.city || place.town || place.village || place.county,
          countryName: place.country,
          countryCode: place.country_code?.toUpperCase(),
          address: [place.street, place.housenumber].filter(Boolean).join(', '),
        };
    } catch {
      /* City lookup below also works without a street result. */
    }
  }
  const params = new URLSearchParams({
    latitude: String(coords.lat),
    longitude: String(coords.lng),
    localityLanguage: 'uz',
  });
  const response = await fetch(
    `https://api.bigdatacloud.net/data/reverse-geocode-client?${params.toString()}`,
    {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!response.ok)
    throw new Error(`Location API javob bermadi: ${response.status}`);
  return response.json();
}

async function reverseGeocodeAddress(
  coords: Coordinates,
): Promise<AddressDetails> {
  const params = new URLSearchParams({
    lat: String(coords.lat),
    lon: String(coords.lng),
  });
  const response = await fetch(`/api/reverse-geocode?${params.toString()}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok)
    throw new Error(
      `Ko‘cha yoki mahallani aniqlab bo‘lmadi: ${response.status}`,
    );
  return response.json();
}

async function findGeoArea(
  countryName: string,
  regionName: string,
  cityName: string,
) {
  const countries = await loadGeoAreas({ type: 'country' });
  const country =
    countries.find(
      (item) => normalizeName(item.name) === normalizeName(countryName),
    ) ||
    (['uz', 'uzbekistan', 'ozbekiston'].includes(normalizeName(countryName))
      ? countries.find((item) =>
          ['uzbekistan', 'ozbekiston'].includes(normalizeName(item.name)),
        )
      : null);
  if (!country) return null;

  const regions = await loadGeoAreas({ parent_id: country.id });
  const regionKey = normalizeName(regionName);
  const aliasEntry = Object.entries(regionAliases).find(([alias]) =>
    regionKey.includes(normalizeName(alias)),
  );
  const aliasedRegionName = aliasEntry?.[1];
  const region =
    regionKey &&
    regions.find((item) => {
      const name = normalizeName(item.name);
      return (
        name === regionKey ||
        (aliasedRegionName &&
          normalizeName(item.name) === normalizeName(aliasedRegionName)) ||
        normalizeName(regionName).includes(name) ||
        name.includes(normalizeName(regionName))
      );
    });
  if (!region)
    return {
      country: country.name,
      region: '',
      city: '',
      geo_area_id: country.id,
    };

  const cities = await loadGeoAreas({ parent_id: region.id });
  const city = cities.find((item) => {
    const name = normalizeName(item.name);
    const value = normalizeName(cityName);
    return (
      Boolean(value && name) &&
      (name === value || value.includes(name) || name.includes(value))
    );
  });
  return {
    country: country.name,
    region: region.name,
    city: city?.name || '',
    district: city?.type === 'district' ? city.name : '',
    geo_area_id: city?.id || null,
  };
}

// Reverse geocodes the coordinates through BigDataCloud, then maps the result
// to the application's geo area hierarchy, keeping the GPS point when no address matches.
export async function detectNearestLocation(
  coords: Coordinates,
): Promise<DetectedLocation> {
  const addressDetailsPromise = queryClientInstance
    .fetchQuery({
      queryKey: [
        'osm_reverse_address',
        Number(coords.lat.toFixed(5)),
        Number(coords.lng.toFixed(5)),
      ],
      staleTime: 24 * 60 * 60 * 1000,
      gcTime: 24 * 60 * 60 * 1000,
      retry: false,
      queryFn: () => reverseGeocodeAddress(coords),
    })
    .catch((error) => {
      console.warn('Ko‘cha yoki mahallani aniqlab bo‘lmadi.', error);
      return { street: '', mahalla: '' };
    });

  try {
    const geocoded = await reverseGeocode(coords);
    const regionName =
      geocoded.principalSubdivision ||
      geocoded.principalSubdivisionName ||
      geocoded.region ||
      '';
    const cityName = geocoded.locality || geocoded.city || '';
    const countryName = geocoded.countryName || geocoded.countryCode || '';
    const area = await findGeoArea(
      geocoded.countryCode === 'UZ' ? 'uz' : countryName,
      regionName,
      cityName,
    ).catch(() => null);
    if (regionName || cityName) {
      const addressDetails = await addressDetailsPromise;
      return {
        address: geocoded.address || '',
        country: area?.country || countryName,
        region: area?.region || regionName,
        city: area?.city || cityName,
        district: area?.city || cityName,
        ...addressDetails,
        geo_area_id: area?.geo_area_id || null,
        latitude: coords.lat,
        longitude: coords.lng,
      };
    }
  } catch (error) {
    console.error('Joylashuv API xatosi.', error);
  }

  let branches;
  const { data, error } = await requireSupabase()
    .from('branches')
    .select('*')
    .eq('is_active', true)
    .limit(200);
  if (error) throw new Error(error.message || 'Filiallarni yuklab bo‘lmadi.');
  branches = data;
  let best = null;
  let bestD = Infinity;
  for (const b of branches || []) {
    const lat = Number(b.latitude);
    const lng = Number(b.longitude);
    if (
      b.latitude == null ||
      b.longitude == null ||
      String(b.latitude).trim() === '' ||
      String(b.longitude).trim() === '' ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    )
      continue;
    const d = haversineKm(coords, { lat, lng });
    if (d < bestD) {
      bestD = d;
      best = b;
    }
  }
  if (!best) {
    return {
      latitude: coords.lat,
      longitude: coords.lng,
      geo_area_id: null,
      address: '',
      street: '',
      mahalla: '',
      country: '',
      region: '',
      city: '',
      district: '',
    };
  }
  const addressDetails = await addressDetailsPromise;
  return {
    latitude: coords.lat,
    longitude: coords.lng,
    geo_area_id: best.geo_area_id || null,
    address: '',
    country: best.country || '',
    region: best.region || '',
    city: best.city || '',
    district: best.district || '',
    ...addressDetails,
  };
}

function geolocationError(error: GeolocationPositionError) {
  const messages = {
    1: 'Joylashuvga ruxsat berilmadi. Manzil satri yonidagi sayt sozlamalarini oching, Joylashuv uchun Ruxsat berish yoki So‘rashni tanlang va yana urinib ko‘ring yoki hududni qo‘lda tanlang.',
    2: 'Brauzer joylashuv xizmatidan koordinata olib bo‘lmadi. Qurilmada Location/GPS va internetni tekshiring yoki hududni qo‘lda tanlang.',
    3: 'Joylashuvni aniqlash vaqti tugadi. Ochiqroq joyda qayta urinib ko‘ring yoki hududni qo‘lda tanlang.',
  };
  return Object.assign(new Error(messages[error.code] || error.message), {
    code: error.code,
    name: 'GeolocationPositionError',
  });
}

// Promisified geolocation; rejects with actionable errors so the UI can fall back to manual selection.
export function getCurrentPosition(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (!globalThis.isSecureContext) {
      reject(
        new Error(
          'Telefonni WLAN IP manzili orqali ulagan bo‘lsangiz, bu manzil ishonchli HTTPS sertifikatiga ega bo‘lishi kerak. Lokal HTTPS sozlash yo‘riqnomasini bajaring yoki publish qilingan HTTPS manzilidan foydalaning.',
        ),
      );
      return;
    }
    if (!navigator.geolocation) {
      reject(
        new Error(
          'Bu qurilma yoki brauzer joylashuvni aniqlashni qo‘llab-quvvatlamaydi.',
        ),
      );
      return;
    }
    // High accuracy can time out on phones when GPS is unavailable indoors.
    // Retry with network/cached positioning before reporting a failure.
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (highAccuracyError) => {
        if (highAccuracyError?.code === 1) {
          reject(geolocationError(highAccuracyError));
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (pos) =>
            resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
          (fallbackError) =>
            reject(
              geolocationError(
                fallbackError?.code === 1 ? fallbackError : highAccuracyError,
              ),
            ),
          { enableHighAccuracy: false, timeout: 20000, maximumAge: 120000 },
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  });
}
