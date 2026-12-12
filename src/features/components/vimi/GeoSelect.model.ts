import { useId } from 'react';
import { useDraft } from '@/lib/store/hooks/useDraft';
import { marketplaceApi } from '@/lib/api/marketplaceApi';

export function normalizeAreaName(value) {
  return String(value || '')
    .trim()
    .toLocaleLowerCase('uz')
    .replace(/[‘’']/g, '')
    .replace(/\s+/g, ' ');
}

export function useGeoSelectModel({ onChange, initialLocation = undefined }) {
  const id = useId();
  const [selection, select] = useDraft(
    { country: '', region: '', city: '' },
    [initialLocation?.country, initialLocation?.region, initialLocation?.city, initialLocation?.geo_area_id].join(
      '|',
    ),
  );
  const countriesQuery = marketplaceApi.useGeoAreasQuery('countries');
  const countries = countriesQuery.currentData || [];
  const find = (items, name) => items.find((x) => normalizeAreaName(x.name) === normalizeAreaName(name))?.id;
  const country =
    selection.country ||
    find(countries, initialLocation?.country) ||
    countries.find((x) => normalizeAreaName(x.name) === 'ozbekiston')?.id ||
    countries[0]?.id ||
    '';
  const regionsQuery = marketplaceApi.useGeoAreasQuery(country, { skip: !country });
  const regions = regionsQuery.currentData || [];
  const region = selection.country ? selection.region : find(regions, initialLocation?.region) || '';
  const citiesQuery = marketplaceApi.useGeoAreasQuery(region, { skip: !region });
  const cities = citiesQuery.currentData || [];
  const city = selection.country
    ? selection.city
    : cities.find((c) => c.id === initialLocation?.geo_area_id)?.id || find(cities, initialLocation?.city) || '';
  const queries = [countriesQuery, regionsQuery, citiesQuery];
  const loading = countriesQuery.isFetching;
  const error =
    queries.find((q) => q.isError)?.error?.message ||
    (countriesQuery.isSuccess && !countries.length ? 'Hududlar topilmadi.' : '');

  function choose(country: string, region = '', city = '') {
    select({ country, region, city });
    const ci = cities.find((x) => x.id === city);
    onChange?.({
      geo_area_id: city || region || country,
      country: countries.find((x) => x.id === country)?.name || '',
      region: regions.find((x) => x.id === region)?.name || '',
      city: ci?.name || '',
      district: ci?.type === 'district' ? ci.name : '',
    });
  }

  return {
    id,
    countries,
    country,
    regionsQuery,
    regions,
    region,
    citiesQuery,
    cities,
    city,
    loading,
    error,
    onClickQ: () => queries.filter((q) => !q.isUninitialized).forEach((q) => q.refetch()),
    onValueChangeCountry: (v) => choose(v),
    onValueChangeRegion: (v) => choose(country, v),
    onValueChangeCity: (v) => choose(country, region, v),
  };
}
