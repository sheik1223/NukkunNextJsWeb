import dayjs from "dayjs";
import {
  DAYS_PER_MONTH,
  durationUnitOf,
  toApiDuration,
  toApiTripType,
  tripTypeFromStore,
  type DriverType,
  type StoredRentalSearch,
  type TripType,
} from "../home/useRentalSearchForm";
import { chargedDistance } from "../rental-checkout/checkoutHeplerFunction";

// Pricing of a rental vehicle on the details page.
// New API (RENTAL_API_CHANGES.md §3): `pricing.{driver|self}` with one row per
// trip type (`price`, `discounted_price`, `status`), `trip_discount` (a fixed
// amount off each vehicle's trip) and `round_way_stay_charge` per day.
// Older backends send only the driver-driven legacy fields
// (`hourly_price`, `trip_hourly`, `discount_price`, …); those are read the same way.

export type DetailsTripType = TripType;

export interface TripOption {
  value: DetailsTripType;
  /** Rate per unit after the per-rate discount. */
  unitPrice: number;
  /** Rate per unit before it, when higher. */
  originalUnitPrice: number | null;
}

interface PricingRow {
  trip_type: string;
  price?: number | string | null;
  discounted_price?: number | string | null;
  status?: number | boolean | null;
}

interface FlowPricing {
  status?: number | boolean | null;
  bookable?: boolean | null;
  discount_type?: string | null;
  discount?: number | string | null;
  trip_discount?: number | string | null;
  types?: PricingRow[] | null;
}

export interface VehiclePricing {
  pricing?: { driver?: FlowPricing | null; self?: FlowPricing | null } | null;
  round_way_stay_charge?: number | string | null;
  trip_limits?: TripLimits | null;
  // legacy (driver-driven only)
  hourly_price?: number | string | null;
  day_wise_price?: number | string | null;
  distance_price?: number | string | null;
  trip_hourly?: number | boolean | null;
  trip_day_wise?: number | boolean | null;
  trip_distance?: number | boolean | null;
  discount_price?: number | string | null;
  discount_type?: string | null;
}

export interface TripLimits {
  status?: number | boolean | null;
  /** Hours. */
  min_duration?: number | null;
  max_duration?: number | null;
  /** Platform distance unit (km or mi). */
  min_distance?: number | null;
  max_distance?: number | null;
}

/** Self-driven bookability from `config.rental_trip_types` (absent on older backends). */
export interface RentalTripTypesConfig {
  driver_driven?: {
    status?: number;
    types?: string[];
    bookable?: boolean;
  } | null;
  self_driven?: {
    status?: number;
    types?: string[];
    bookable?: boolean;
  } | null;
}

const toNumber = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const isOn = (flag: unknown) => flag === true || Number(flag) === 1;

const DETAILS_TRIP_TYPES: readonly DetailsTripType[] = [
  "hourly",
  "day_wise",
  "month_wise",
  "one_way",
  "round_way",
];

// API trip type → UI trip type. `distance_wise` is the legacy name of one way.
export const fromApiTripType = (key: string): DetailsTripType | null =>
  key === "monthly"
    ? "month_wise"
    : key === "distance_wise"
    ? "one_way"
    : DETAILS_TRIP_TYPES.find((type) => type === key) ?? null;

// UI trip type → the new API's trip type.
export const toNewApiTripType = (type: DetailsTripType): string =>
  type === "month_wise" ? "monthly" : type;

export const isDistanceTrip = (tripType: DetailsTripType) =>
  tripType === "one_way" || tripType === "round_way";

/** True when the backend sends the per-flow pricing block (new rental API). */
export const hasFlowPricing = (vehicle: VehiclePricing | null | undefined) =>
  Boolean(vehicle?.pricing?.driver || vehicle?.pricing?.self);

const legacyDiscounted = (price: number, vehicle: VehiclePricing): number => {
  const discount = toNumber(vehicle.discount_price);
  if (discount <= 0) return price;
  const next =
    vehicle.discount_type === "percent"
      ? price - (price * discount) / 100
      : price - discount;
  return Math.max(0, next);
};

const option = (
  value: DetailsTripType,
  price: number,
  unitPrice: number
): TripOption => ({
  value,
  unitPrice,
  originalUnitPrice: price > unitPrice ? price : null,
});

/** Driving options the vehicle can be booked with now. */
export const bookableDriverTypes = (
  vehicle: VehiclePricing | null | undefined,
  config?: RentalTripTypesConfig | null
): DriverType[] => {
  if (!hasFlowPricing(vehicle)) return ["driver", "self"];
  const flows: DriverType[] = [];
  const driver = vehicle?.pricing?.driver;
  const self = vehicle?.pricing?.self;
  const driverPlatform = config?.driver_driven?.bookable !== false;
  const selfPlatform = config?.self_driven?.bookable !== false;
  if (
    driverPlatform &&
    isOn(driver?.status) &&
    driver?.bookable !== false &&
    (driver?.types?.length ?? 0) > 0
  ) {
    flows.push("driver");
  }
  if (
    selfPlatform &&
    isOn(self?.status) &&
    self?.bookable === true &&
    (self?.types?.length ?? 0) > 0
  ) {
    flows.push("self");
  }
  return flows;
};

/**
 * Trip types the vehicle offers for a driving option, with per-unit fares.
 * The customer payload already lists only types on at every level; a row with
 * `status: 0` is skipped anyway.
 */
export const buildTripOptions = (
  vehicle: VehiclePricing | null | undefined,
  driverType: DriverType = "driver"
): TripOption[] => {
  if (!vehicle) return [];
  if (hasFlowPricing(vehicle)) {
    const flow = vehicle.pricing?.[driverType];
    return (
      (flow?.types ?? [])
        .flatMap((row) => {
          const value = fromApiTripType(row.trip_type);
          if (!value || row.status === 0 || row.status === false) return [];
          const price = toNumber(row.price);
          const unitPrice = toNumber(row.discounted_price ?? row.price);
          return price > 0 ? option(value, price, unitPrice) : [];
        })
        // A fixed order (hour, day, month, one way, round way), whatever order
        // the provider saved the rows in.
        .sort(
          (a, b) =>
            DETAILS_TRIP_TYPES.indexOf(a.value) -
            DETAILS_TRIP_TYPES.indexOf(b.value)
        )
    );
  }

  // Legacy backend: driver-driven prices only; month = 30 days of the day rate.
  const options: TripOption[] = [];
  const hourly = toNumber(vehicle.hourly_price);
  const daily = toNumber(vehicle.day_wise_price);
  const perKm = toNumber(vehicle.distance_price);
  if (isOn(vehicle.trip_hourly) && hourly > 0) {
    options.push(option("hourly", hourly, legacyDiscounted(hourly, vehicle)));
  }
  if (isOn(vehicle.trip_day_wise) && daily > 0) {
    options.push(option("day_wise", daily, legacyDiscounted(daily, vehicle)));
    options.push(
      option(
        "month_wise",
        daily * DAYS_PER_MONTH,
        legacyDiscounted(daily, vehicle) * DAYS_PER_MONTH
      )
    );
  }
  if (isOn(vehicle.trip_distance) && perKm > 0) {
    options.push(option("one_way", perKm, legacyDiscounted(perKm, vehicle)));
    options.push(option("round_way", perKm, legacyDiscounted(perKm, vehicle)));
  }
  return options;
};

/** Trip types per driving option, for the Trip Information panel. */
export const tripTypesByDriver = (
  vehicle: VehiclePricing | null | undefined
): Record<DriverType, DetailsTripType[]> => ({
  driver: buildTripOptions(vehicle, "driver").map((o) => o.value),
  self: buildTripOptions(vehicle, "self").map((o) => o.value),
});

export interface TripFare {
  total: number;
  /** Total before discounts, when higher. */
  original: number | null;
  stayCharge: number;
}

/**
 * Fare for one booking: per-unit rate × length (hours, days, months or km),
 * plus the round-way stay charge, minus the flow's fixed trip discount, × quantity.
 */
export const computeTripFare = (
  vehicle: VehiclePricing | null | undefined,
  tripOption: TripOption | null | undefined,
  amount: number,
  {
    driverType = "driver",
    stayDays = 0,
    quantity = 1,
  }: { driverType?: DriverType; stayDays?: number; quantity?: number } = {}
): TripFare => {
  if (!vehicle || !tripOption)
    return { total: 0, original: null, stayCharge: 0 };
  const length = Math.max(0, toNumber(amount));
  const units = Math.max(1, toNumber(quantity));
  const stayCharge =
    tripOption.value === "round_way"
      ? toNumber(vehicle.round_way_stay_charge) * Math.max(0, stayDays)
      : 0;
  const tripDiscount = hasFlowPricing(vehicle)
    ? toNumber(vehicle.pricing?.[driverType]?.trip_discount)
    : 0;
  // A percent discount covers the fare and the stay together:
  // ($100 + 5×$10) − 20% = $120 (QA HS-RW-044). The rate's own ratio carries
  // it; an amount discount keeps the full rate (ratio 1) and is taken once.
  const original = tripOption.originalUnitPrice ?? tripOption.unitPrice;
  const discountRatio = original > 0 ? tripOption.unitPrice / original : 1;
  const base = tripOption.unitPrice * length + stayCharge * discountRatio;
  const total = Math.max(0, base - tripDiscount) * units;
  const before =
    ((tripOption.originalUnitPrice ?? tripOption.unitPrice) * length +
      stayCharge) *
    units;
  return {
    total,
    original: before > total ? before : null,
    stayCharge: stayCharge * units,
  };
};

/** Calendar days between start and return (same day = 0), as the API counts stay days. */
export const stayDaysBetween = (start: unknown, end: unknown): number => {
  const from = dayjs(start as dayjs.ConfigType);
  const to = dayjs(end as dayjs.ConfigType);
  if (!from.isValid() || !to.isValid()) return 0;
  return Math.max(0, to.startOf("day").diff(from.startOf("day"), "day"));
};

export interface SearchSelection {
  tripType: DetailsTripType;
  /** Hours, days, months or platform distance unit, as `tripType` is charged. Round way is both ways. */
  amount: number | null;
  driverType: DriverType | null;
  stayDays: number;
}

/** The trip the visitor searched for, in the details page's units. */
export const selectionFromSearch = (
  search: StoredRentalSearch | null | undefined
): SearchSelection | null => {
  if (!search?.tripType) return null;
  const tripType = tripTypeFromStore(search);
  const duration = toNumber(search.duration);
  const distance = search.distanceData as
    | { distanceMeters?: number }
    | undefined;
  const routeKm = toNumber(distance?.distanceMeters) / 1000;
  let amount: number | null = null;
  if (isDistanceTrip(tripType)) {
    // Round way is charged for the full there-and-back distance (the app doubles the route).
    const km = tripType === "round_way" ? routeKm * 2 : routeKm;
    // Rates are per platform unit (km or mi); the route is measured in km.
    // Not rounded: checkout charges the exact distance, so the fare matches.
    amount = km > 0 ? chargedDistance(km) : null;
  } else if (tripType === "month_wise") {
    amount =
      duration > 0 ? Math.max(1, Math.round(duration / DAYS_PER_MONTH)) : null;
  } else {
    amount = duration > 0 ? duration : null;
  }
  const driverType =
    search.driver_type === "self" || search.driver_type === "driver"
      ? search.driver_type
      : null;
  const stayDays =
    tripType === "round_way"
      ? stayDaysBetween(search.selectedDate, search.return_date)
      : 0;
  return { tripType, amount, driverType, stayDays };
};

/** The store fields for a trip changed on the details page. */
export const searchPatchFor = (
  tripType: DetailsTripType,
  amount: number | null
): Partial<StoredRentalSearch> => {
  const directional = isDistanceTrip(tripType);
  return {
    tripType: toApiTripType(tripType),
    trip_direction: directional ? tripType : null,
    duration_unit: durationUnitOf(tripType),
    ...(directional || amount == null
      ? {}
      : { duration: toApiDuration(tripType, amount) }),
  };
};

/**
 * A trip as a search to book it again: the same places, driving option, type and
 * length. A start that is still ahead stays; one that has passed becomes now,
 * since a trip can't be booked in the past, and a round trip keeps its time away.
 */
export const searchFromTrip = (trip: any): StoredRentalSearch => {
  const tripType =
    fromApiTripType(String(trip?.trip_type ?? trip?.rental_type ?? "")) ??
    "hourly";
  const directional = isDistanceTrip(tripType);
  const hours = toNumber(trip?.estimated_hours);
  const duration = toNumber(trip?.duration);
  const amount =
    tripType === "hourly"
      ? duration || hours
      : tripType === "day_wise"
      ? duration || hours / 24
      : tripType === "month_wise"
      ? duration || hours / (DAYS_PER_MONTH * 24)
      : 0;
  const tripStart = dayjs(trip?.schedule_at ?? trip?.pickup_time);
  const tripReturn = dayjs(trip?.return_at);
  const startIsAhead = tripStart.isValid() && tripStart.isAfter(dayjs());
  const start = startIsAhead ? tripStart : dayjs();
  const away = stayDaysBetween(tripStart, tripReturn);
  const pickup = trip?.pickup_location;
  const km = toNumber(trip?.distance);
  return {
    selectedDate: start,
    return_date:
      tripType !== "round_way"
        ? null
        : startIsAhead && tripReturn.isAfter(tripStart)
        ? tripReturn
        : start.add(away || 1, "day"),
    pickup_location: pickup,
    destination_location: directional ? trip?.destination_location : pickup,
    use_pickup_for_search: true,
    tripType: toApiTripType(tripType),
    trip_direction: directional ? tripType : null,
    duration: directional ? "" : toApiDuration(tripType, amount > 0 ? amount : 1),
    duration_unit: durationUnitOf(tripType),
    // The stored distance covers both ways on a round trip; the search keeps the route.
    distanceData:
      directional && km > 0
        ? { distanceMeters: (tripType === "round_way" ? km / 2 : km) * 1000 }
        : undefined,
    driver_type: trip?.driven_by === "self" ? "self" : "driver",
  };
};

/** Trip length in hours, as the provider's trip limits count it. */
export const lengthInHours = (
  tripType: DetailsTripType,
  amount: number
): number =>
  tripType === "hourly"
    ? amount
    : tripType === "day_wise"
    ? amount * 24
    : tripType === "month_wise"
    ? amount * DAYS_PER_MONTH * 24
    : 0;

/**
 * The provider's trip-limit message for a trip outside its limits, or null.
 * Mirrors the cart's 403 so the visitor sees it before booking.
 */
export const tripLimitError = (
  limits: TripLimits | null | undefined,
  tripType: DetailsTripType,
  amount: number
): { key: string; min: number | null; max: number | null } | null => {
  if (!limits || !isOn(limits.status)) return null;
  if (isDistanceTrip(tripType)) {
    const min = limits.min_distance ?? null;
    const max = limits.max_distance ?? null;
    if ((min != null && amount < min) || (max != null && amount > max)) {
      return { key: "distance", min, max };
    }
    return null;
  }
  const hours = lengthInHours(tripType, amount);
  const min = limits.min_duration ?? null;
  const max = limits.max_duration ?? null;
  if ((min != null && hours < min) || (max != null && hours > max)) {
    return { key: "duration", min, max };
  }
  return null;
};
