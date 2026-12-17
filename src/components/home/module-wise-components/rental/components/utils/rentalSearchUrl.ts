import dayjs from "dayjs";
import {
  DEFAULT_DURATION,
  DAYS_PER_MONTH,
  TRIP_TYPES,
  durationUnitOf,
  isDirectionalTrip,
  toApiDuration,
  toApiTripType,
  tripTypeFromStore,
  type LocationValue,
  type StoredRentalSearch,
  type TripType,
} from "../home/useRentalSearchForm";

// The rental search in the results URL (QA HS-RW-009 / 039): reload, Back and
// shared links restore the same results. Short keys keep the URL readable.
//   drv  driving option        tt  trip type (UI)     dur  hours / days / months
//   at   start (local, ISO)    rt  return (round way)
//   pla / plo / pn   pickup lat, lng, name
//   dla / dlo / dn   destination lat, lng, name      km  measured route (one way)

type Query = Record<string, string | string[] | undefined>;

export const SEARCH_URL_KEYS = [
  "drv",
  "tt",
  "dur",
  "at",
  "rt",
  "pla",
  "plo",
  "pn",
  "dla",
  "dlo",
  "dn",
  "km",
] as const;

const URL_TIME = "YYYY-MM-DDTHH:mm";
const one = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

const placeQuery = (place: LocationValue | undefined, prefix: "p" | "d") =>
  place?.lat != null && place?.lng != null
    ? {
        [`${prefix}la`]: String(place.lat),
        [`${prefix}lo`]: String(place.lng),
        [`${prefix}n`]: place.location_name ?? "",
      }
    : {};

/** URL parameters for a saved search; empty when it has no pickup. */
export const toSearchQuery = (
  search: StoredRentalSearch | null | undefined
): Record<string, string> => {
  if (!search?.pickup_location?.location_name) return {};
  const tripType = tripTypeFromStore(search);
  const directional = isDirectionalTrip(tripType);
  const stored = Number(search.duration) || DEFAULT_DURATION;
  const amount =
    tripType === "month_wise"
      ? Math.max(1, Math.round(stored / DAYS_PER_MONTH))
      : stored;
  const start = dayjs(search.selectedDate as dayjs.ConfigType);
  const back = dayjs(search.return_date as dayjs.ConfigType);
  const meters = Number(
    (search.distanceData as { distanceMeters?: number } | undefined)
      ?.distanceMeters
  );
  return {
    drv: search.driver_type === "self" ? "self" : "driver",
    tt: tripType,
    ...(directional ? {} : { dur: String(amount) }),
    ...(start.isValid() ? { at: start.format(URL_TIME) } : {}),
    ...(tripType === "round_way" && back.isValid()
      ? { rt: back.format(URL_TIME) }
      : {}),
    ...placeQuery(search.pickup_location, "p"),
    ...(directional ? placeQuery(search.destination_location, "d") : {}),
    ...(directional && meters > 0 ? { km: (meters / 1000).toFixed(2) } : {}),
  };
};

/** The saved search a results URL describes, or null when it has none. */
export const fromSearchQuery = (query: Query): StoredRentalSearch | null => {
  const tripType = one(query.tt) as TripType | undefined;
  const lat = Number(one(query.pla));
  const lng = Number(one(query.plo));
  if (!tripType || !TRIP_TYPES.includes(tripType)) return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const directional = isDirectionalTrip(tripType);
  const pickup: LocationValue = {
    lat,
    lng,
    location_name: one(query.pn) ?? "",
  };
  const dLat = Number(one(query.dla));
  const dLng = Number(one(query.dlo));
  const destination: LocationValue =
    directional && Number.isFinite(dLat) && Number.isFinite(dLng)
      ? { lat: dLat, lng: dLng, location_name: one(query.dn) ?? "" }
      : pickup;
  const amount = Math.max(1, Number(one(query.dur)) || DEFAULT_DURATION);
  const start = dayjs(one(query.at), URL_TIME);
  const back = dayjs(one(query.rt), URL_TIME);
  const km = Number(one(query.km));
  return {
    selectedDate: start.isValid() ? start.toISOString() : dayjs().toISOString(),
    return_date:
      tripType === "round_way" && back.isValid() ? back.toISOString() : null,
    pickup_location: pickup,
    destination_location: destination,
    use_pickup_for_search: true,
    tripType: toApiTripType(tripType),
    trip_direction: directional ? tripType : null,
    duration: directional ? "" : toApiDuration(tripType, amount),
    duration_unit: durationUnitOf(tripType),
    distanceData:
      directional && km > 0 ? { distanceMeters: km * 1000 } : undefined,
    driver_type: one(query.drv) === "self" ? "self" : "driver",
  };
};

/** True when the URL already describes this saved search. */
export const sameSearch = (
  query: Query,
  search: StoredRentalSearch | null | undefined
) => {
  const expected = toSearchQuery(search);
  return SEARCH_URL_KEYS.every(
    (key) => (one(query[key]) ?? "") === (expected[key] ?? "")
  );
};

/** The results page for a saved search. */
export const rentalSearchHref = (
  moduleParam: string,
  search: StoredRentalSearch | null | undefined
) =>
  `/rental/vehicle-search?${new URLSearchParams({
    from: "from_search",
    module: moduleParam,
    ...toSearchQuery(search),
  }).toString()}`;

const LAST_SEARCH_PAGE_KEY = "rental-last-search-page";

/** Keeps the results URL, filters included, for the vehicle page's Back button. */
export const rememberSearchPage = (asPath: string) => {
  try {
    window.sessionStorage.setItem(LAST_SEARCH_PAGE_KEY, asPath);
  } catch {
    // Private mode: Back rebuilds the URL from the saved search instead.
  }
};

export const rememberedSearchPage = (): string | null => {
  try {
    return window.sessionStorage.getItem(LAST_SEARCH_PAGE_KEY);
  } catch {
    return null;
  }
};

/** The query without the search keys (to swap in a new search). */
export const withoutSearchQuery = (query: Query): Query =>
  Object.fromEntries(
    Object.entries(query).filter(
      ([key]) => !(SEARCH_URL_KEYS as readonly string[]).includes(key)
    )
  );
