type AddressDetails = { street: string; mahalla: string };

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin && origin !== requestUrl.origin) {
    return Response.json({ error: "So‘rov manbasi ruxsat etilmagan." }, { status: 403 });
  }

  const rawLat = requestUrl.searchParams.get("lat");
  const rawLon = requestUrl.searchParams.get("lon");
  if (!rawLat || !rawLon) {
    return Response.json({ error: "Koordinatalar kiritilishi kerak." }, { status: 400 });
  }

  const lat = Number(rawLat);
  const lon = Number(rawLon);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    return Response.json({ error: "Koordinatalar yaroqsiz." }, { status: 400 });
  }

  const params = new URLSearchParams({
    lat: String(Number(lat.toFixed(5))),
    lon: String(Number(lon.toFixed(5))),
    format: "jsonv2",
    addressdetails: "1",
    zoom: "18",
    "accept-language": "uz",
  });
  let response: Response;
  try {
    response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "VimiS/1.0 (https://vimis.netlify.app)",
      },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    console.error("OpenStreetMap reverse geocoding request failed.", error);
    return Response.json(
      { error: "OpenStreetMap manzil xizmatiga ulanib bo‘lmadi." },
      { status: 502 },
    );
  }
  if (!response.ok) {
    return Response.json(
      { error: "OpenStreetMap manzil ma’lumotini qaytarmadi." },
      { status: response.status === 429 ? 429 : 502 },
    );
  }

  const result = await response.json() as {
    address?: Record<string, string | undefined>;
  };
  const address = result.address || {};
  const localityMahalla = [address.city, address.town, address.village]
    .find((value) => value && /\b(mahalla|mfy)\b/i.test(value));
  const details: AddressDetails = {
    street: address.road || address.pedestrian || address.footway || address.path || "",
    mahalla: address.neighbourhood || address.quarter || address.suburb || localityMahalla || "",
  };
  return Response.json(details);
}
