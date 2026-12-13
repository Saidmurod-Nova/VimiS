import Spinner from '@/components/Spinner';
import { useGeoSelectModel } from '@/features/components/vimi/GeoSelect.model';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

export default function GeoSelect(inputProps: Parameters<typeof useGeoSelectModel>[0]) {
  const model = useGeoSelectModel(inputProps);
  const { id, countries, country, regionsQuery, regions, region, citiesQuery, cities, city, loading, error } =
    model;
  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          <p role="alert">{error}</p>
          <button type="button" className="mt-2 font-medium underline" onClick={model.onClickQ}>
            Hududlarni qayta yuklash
          </button>
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor={`${id}-country`}>Davlat</Label>
        <Select value={country} disabled={loading} onValueChange={model.onValueChangeCountry}>
          <SelectTrigger id={`${id}-country`} className="h-12 rounded-xl border-transparent bg-secondary/70">
            {loading && <Spinner />}
            <SelectValue placeholder={loading ? 'Yuklanmoqda...' : 'Davlatni tanlang'} />
          </SelectTrigger>
          <SelectContent>
            {countries.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${id}-region`}>
          Viloyat / hudud <span aria-hidden="true">*</span>
        </Label>
        <Select
          value={region}
          disabled={!country || regionsQuery.isFetching}
          onValueChange={model.onValueChangeRegion}
        >
          <SelectTrigger
            id={`${id}-region`}
            aria-required="true"
            className="h-12 rounded-xl border-transparent bg-secondary/70"
          >
            <SelectValue placeholder="Viloyatni tanlang" />
          </SelectTrigger>
          <SelectContent>
            {regions.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${id}-city`}>
          Shahar / tuman <span aria-hidden="true">*</span>
        </Label>
        <Select value={city} disabled={!region || citiesQuery.isFetching} onValueChange={model.onValueChangeCity}>
          <SelectTrigger
            id={`${id}-city`}
            aria-required="true"
            className="h-12 rounded-xl border-transparent bg-secondary/70"
          >
            <SelectValue placeholder="Shahar yoki tumanni tanlang" />
          </SelectTrigger>
          <SelectContent>
            {cities.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
