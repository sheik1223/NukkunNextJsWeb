import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import dayjs, { Dayjs } from "dayjs";
import { toast } from "react-hot-toast";
import useGetDistance from "api-manage/hooks/react-query/google-api/useGetDistance";
import useGetZoneList from "api-manage/hooks/react-query/zone-list/zone-list";
import { isPointInPolygon } from "components/home/module-wise-components/rental/components/global/CarBookingModal";
import { setRentalSearch } from "redux/slices/rentalSearch";
import { updateDestinationLocations } from "components/home/module-wise-components/rental/components/utils/bookingHepler";

// Shared state and rules of the rental search form. The home search card and
// the "Modify Search" drawer render it differently but must agree on what a
// valid search is and how it is written to the rentalSearch store.

// UI trip types. One way / round way both search as the API's distance_wise
// trip; the direction and the return date travel alongside in rentalSearch.
export type TripType = "hourly" | "day_wise" | "month_wise" | "one_way" | "round_way";
export type ApiTripType = "hourly" | "day_wise" | "distance_wise";
export type DriverType = "driver" | "self";
export type LocationField = "pickup" | "destination";

export interface LocationValue {
  lat?: number | string;
  lng?: number | string;
  location_name?: string;
}

export interface PickedAddress {
  id?: number | string;
  lat?: number | string;
  lng?: number | string;
  address?: string;
}

export interface StoredRentalSearch {
  pickup_location?: LocationValue;
  destination_location?: LocationValue;
  tripType?: ApiTripType | string;
  trip_direction?: "one_way" | "round_way" | null;
  duration?: number | string;
  duration_unit?: string;
  selectedDate?: unknown;
  return_date?: unknown;
  driver_type?: DriverType;
  [key: string]: unknown;
}

export const TRIP_TYPES: readonly TripType[] = [
  "hourly",
  "day_wise",
  "month_wise",
  "one_way",
  "round_way",
] as const;

export const DEFAULT_TRIP_TYPE: TripType = "hourly";
export const DEFAULT_DURATION = 1;
export const DATE_FORMAT = "DD MMM, hh:mm A";
// The API has no monthly trip; a month searches as a 30-day day-wise trip.
export const DAYS_PER_MONTH = 30;

export const toApiTripType = (value: TripType): ApiTripType =>
  value === "one_way" || value === "round_way"
    ? "distance_wise"
    : value === "month_wise"
    ? "day_wise"
    : value;
// Duration as the API counts it: hours, days, or months converted to days.
export const toApiDuration = (value: TripType, amount: number) =>
  value === "month_wise" ? amount * DAYS_PER_MONTH : amount;
export const durationUnitOf = (value: TripType) =>
  value === "month_wise" ? "month" : value === "day_wise" ? "day" : "hour";
export const isDirectionalTrip = (value: TripType) =>
  value === "one_way" || value === "round_way";
export const hasCoords = (value?: LocationValue | null) =>
  value?.lat != null && value?.lng != null;

// The UI trip type a stored search was made with.
export const tripTypeFromStore = (stored: StoredRentalSearch | undefined): TripType =>
  stored?.trip_direction === "one_way" || stored?.trip_direction === "round_way"
    ? stored.trip_direction
    : stored?.duration_unit === "month"
    ? "month_wise"
    : stored?.tripType === "day_wise"
    ? "day_wise"
    : "hourly";

// The stepper's amount for a stored search: hours, days or months.
const durationFromStore = (stored: StoredRentalSearch | undefined) => {
  const amount = Number(stored?.duration) || DEFAULT_DURATION;
  return tripTypeFromStore(stored) === "month_wise"
    ? Math.max(1, Math.round(amount / DAYS_PER_MONTH))
    : Math.max(1, amount);
};

// Admin trip types (API §1, `config.rental_trip_types`): a driving option is
// offered when it is ON and bookable, with only the types the platform keeps
// ON. Older backends without the block offer everything (self: no distance).
interface RentalFlowConfig {
  status?: number | boolean;
  bookable?: boolean;
  types?: string[];
}
export interface RentalTripTypesConfig {
  driver_driven?: RentalFlowConfig;
  self_driven?: RentalFlowConfig;
}

const fromConfigType = (value: string): TripType | null =>
  value === "monthly"
    ? "month_wise"
    : value === "distance_wise"
    ? "one_way"
    : (TRIP_TYPES as readonly string[]).includes(value)
    ? (value as TripType)
    : null;

/** Trip types a driving option offers under the admin settings, in UI order. */
export const enabledTripTypes = (
  driverType: DriverType,
  config?: RentalTripTypesConfig | null
): TripType[] => {
  const base =
    driverType === "self"
      ? TRIP_TYPES.filter((type) => !isDirectionalTrip(type))
      : [...TRIP_TYPES];
  const flow =
    driverType === "self" ? config?.self_driven : config?.driver_driven;
  if (!config || !flow) return base;
  const on = flow.status === true || Number(flow.status) === 1;
  if (!on || flow.bookable === false) return [];
  if (!Array.isArray(flow.types)) return base;
  const allowed = flow.types.map(fromConfigType);
  return base.filter((type) => allowed.includes(type));
};

/** Driving options with at least one enabled trip type. */
export const enabledDriverTypes = (
  config?: RentalTripTypesConfig | null
): DriverType[] =>
  (["driver", "self"] as DriverType[]).filter(
    (type) => enabledTripTypes(type, config).length > 0
  );

/**
 * A saved search moved onto what the admin still allows (QA SI-RW / HS-RW-094,
 * 100): the first enabled option / type replaces a disabled one. Returns null
 * when nothing needs to change.
 */
export const normalizeSearchForConfig = (
  search: StoredRentalSearch | undefined,
  config?: RentalTripTypesConfig | null
): StoredRentalSearch | null => {
  // Empty until the URL or the form fills it: nothing to correct yet, and a
  // default written here would replace the search the URL is about to restore.
  if (!search?.tripType || !config) return null;
  const drivers = enabledDriverTypes(config);
  if (!drivers.length) return null;
  const storedDriver: DriverType =
    search.driver_type === "self" ? "self" : "driver";
  const driver = drivers.includes(storedDriver) ? storedDriver : drivers[0];
  const types = enabledTripTypes(driver, config);
  const storedType = tripTypeFromStore(search);
  if (driver === storedDriver && types.includes(storedType)) return null;
  const type = types.includes(storedType) ? storedType : types[0];
  return {
    ...search,
    driver_type: driver,
    tripType: toApiTripType(type),
    trip_direction: isDirectionalTrip(type) ? type : null,
    duration: isDirectionalTrip(type)
      ? ""
      : type === storedType
      ? search.duration
      : toApiDuration(type, DEFAULT_DURATION),
    duration_unit: durationUnitOf(type),
    return_date: type === "round_way" ? search.return_date : null,
  };
};

// Zone location picked in the navbar — the initial pickup value.
const readStoredLocation = (): LocationValue | null => {
  if (typeof window === "undefined") return null;
  try {
    const latLng = JSON.parse(window.localStorage.getItem("currentLatLng") || "null");
    if (latLng?.lat == null || latLng?.lng == null) return null;
    return {
      lat: latLng.lat,
      lng: latLng.lng,
      location_name: window.localStorage.getItem("location") || "",
    };
  } catch {
    return null;
  }
};

// "Hour" / "Days" / "Months" — translation keys, singular or plural.
export const durationUnitLabel = (tripType: TripType, amount: number) =>
  tripType === "month_wise"
    ? amount === 1
      ? "Month"
      : "Months"
    : tripType === "day_wise"
    ? amount === 1
      ? "Day"
      : "Days"
    : amount === 1
    ? "Hour"
    : "Hours";

interface RentalSearchFormOptions {
  // Start from the search already in the store (the "Modify Search" flows)
  // instead of fresh defaults.
  restoreFromStore: boolean;
  // Wait for routing / data before initialising (e.g. router.isReady).
  ready?: boolean;
  // Write every change to the store as it happens (the home card) or only
  // on commit (a confirm-style panel over live results).
  syncOnChange?: boolean;
}

export const useRentalSearchForm = ({
  restoreFromStore,
  ready = true,
  syncOnChange = true,
}: RentalSearchFormOptions) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const { configData } = useSelector((state: any) => state.configData);
  const rentalSearch: StoredRentalSearch | undefined = useSelector(
    (state: any) => state.rentalSearch?.rentalSearch
  );
  const { profileInfo } = useSelector((state: any) => state.profileInfo);
  const customerId = profileInfo?.id;

  // A restored form starts on the saved trip. Starting on the default instead,
  // when the admin has that type off, made the "type not offered" fallback reset
  // the duration just after the restore: 2 searched days were booked as 1.
  const restoring = restoreFromStore && !!rentalSearch?.pickup_location?.location_name;
  const [driverType, setDriverType] = useState<DriverType>(
    restoring && rentalSearch?.driver_type === "self" ? "self" : "driver"
  );
  const [tripType, setTripType] = useState<TripType>(
    restoring ? tripTypeFromStore(rentalSearch) : DEFAULT_TRIP_TYPE
  );
  const [duration, setDuration] = useState<number>(() =>
    restoring ? durationFromStore(rentalSearch) : DEFAULT_DURATION
  );
  // The dates too: a round trip without a return gets a default one at once,
  // which would replace the return being restored.
  const [selectedDate, setSelectedDate] = useState<Dayjs>(() => {
    const stored = restoring
      ? dayjs(rentalSearch?.selectedDate as dayjs.ConfigType)
      : null;
    return stored?.isValid() ? stored : dayjs();
  });
  const [returnDate, setReturnDate] = useState<Dayjs | null>(() => {
    const stored =
      restoring && rentalSearch?.return_date
        ? dayjs(rentalSearch.return_date as dayjs.ConfigType)
        : null;
    return stored?.isValid() ? stored : null;
  });
  const [pickup, setPickup] = useState<LocationValue>({});
  const [destination, setDestination] = useState<LocationValue>({});
  // Saved-address ids behind each field, so the drawer can highlight the row.
  const [pickupAddressId, setPickupAddressId] = useState<number | string | null>(null);
  const [destinationAddressId, setDestinationAddressId] = useState<number | string | null>(null);
  const [addressDrawerOpen, setAddressDrawerOpen] = useState(false);
  // Kept after the drawer closes: it hands off to the map modal, and the
  // title must not flip while the drawer is still animating out.
  const [addressTarget, setAddressTarget] = useState<LocationField>("pickup");
  const [dateModalOpen, setDateModalOpen] = useState(false);
  // Messages under the fields after a submit (QA HS-RW-009 / 040 / 053).
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"pickup" | "destination" | "date" | "duration", string>>
  >({});
  const clearFieldError = (...keys: (keyof typeof fieldErrors)[]) =>
    setFieldErrors((current) => {
      if (!keys.some((key) => current[key])) return current;
      const next = { ...current };
      keys.forEach((key) => delete next[key]);
      return next;
    });
  useEffect(() => clearFieldError("pickup", "destination"), [pickup]);
  useEffect(() => clearFieldError("destination"), [destination]);

  const isDirectional = isDirectionalTrip(tripType);
  const isRoundWay = tripType === "round_way";
  // Self-driven rentals are hour/day/month only (one-way and round-way need a
  // driver), narrowed to what the admin keeps ON.
  const tripTypesConfig: RentalTripTypesConfig | undefined =
    configData?.rental_trip_types;
  const availableTripTypes: TripType[] = enabledTripTypes(driverType, tripTypesConfig);
  const driverTypesAllowed = enabledDriverTypes(tripTypesConfig);

  // Handlers merge into the latest store value without re-creating on every change.
  const rentalSearchRef = useRef(rentalSearch);
  useEffect(() => {
    rentalSearchRef.current = rentalSearch;
  }, [rentalSearch]);

  const syncSearch = useCallback(
    (partial: Record<string, unknown>) => {
      if (!syncOnChange) return;
      dispatch(setRentalSearch({ ...(rentalSearchRef.current || {}), ...partial }));
    },
    [dispatch, syncOnChange]
  );

  const { data: distanceData, refetch: refetchDistance } = useGetDistance(
    pickup,
    destination,
    "DRIVE"
  );

  // Pickup must fall inside a configured service zone (QA HS-RW-004).
  const { data: zoneList, refetch: refetchZoneList } = useGetZoneList();
  useEffect(() => {
    refetchZoneList();
  }, []);

  // Fresh defaults on every mount; pickup starts from the saved zone location.
  // Restoring puts the search that is in the store back into the fields.
  useEffect(() => {
    if (!ready) return;
    const previous = rentalSearchRef.current;
    if (restoreFromStore && previous?.pickup_location?.location_name) {
      const uiTripType = tripTypeFromStore(previous);
      setDriverType(previous.driver_type === "self" ? "self" : "driver");
      setTripType(uiTripType);
      setDuration(durationFromStore(previous));
      if (previous.selectedDate && dayjs(previous.selectedDate as dayjs.ConfigType).isValid()) {
        setSelectedDate(dayjs(previous.selectedDate as dayjs.ConfigType));
      }
      setReturnDate(
        previous.return_date && dayjs(previous.return_date as dayjs.ConfigType).isValid()
          ? dayjs(previous.return_date as dayjs.ConfigType)
          : null
      );
      setPickup(previous.pickup_location);
      if (isDirectionalTrip(uiTripType) && previous.destination_location?.location_name) {
        setDestination(previous.destination_location);
      }
      return;
    }
    const stored = readStoredLocation();
    const initial: LocationValue = stored ?? { ...(configData?.default_location || {}) };
    setPickup(initial);
    dispatch(
      setRentalSearch({
        driver_type: "driver",
        tripType: toApiTripType(DEFAULT_TRIP_TYPE),
        trip_direction: null,
        duration: toApiDuration(DEFAULT_TRIP_TYPE, DEFAULT_DURATION),
        duration_unit: durationUnitOf(DEFAULT_TRIP_TYPE),
        selectedDate,
        return_date: null,
        pickup_location: initial,
        destination_location: initial,
        use_pickup_for_search: true,
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    if (!isDirectional || !hasCoords(pickup) || !hasCoords(destination)) return;
    refetchDistance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDirectional, pickup, destination]);

  // A round trip always has a return after its start. Covers a restored search
  // without one, and a start moved past it (e.g. instant-only resets to now).
  useEffect(() => {
    if (!isRoundWay || (returnDate && returnDate.isAfter(selectedDate))) return;
    const nextReturn = selectedDate.add(1, "day");
    setReturnDate(nextReturn);
    syncSearch({ return_date: nextReturn });
  }, [isRoundWay, returnDate, selectedDate, syncSearch]);

  // Keep the store's locations current: hour/day trips start and end at pickup.
  useEffect(() => {
    if (!hasCoords(pickup)) return;
    syncSearch({
      pickup_location: pickup,
      destination_location: isDirectional && hasCoords(destination) ? destination : pickup,
      use_pickup_for_search: true,
    });
  }, [pickup, destination, isDirectional, syncSearch]);

  // Takes the trip type and length back from the store, for a form that stays
  // mounted while the page behind it changes them.
  const restoreTripFromStore = () => {
    const stored = rentalSearchRef.current;
    if (!stored?.tripType) return;
    clearFieldError("destination", "date", "duration");
    setTripType(tripTypeFromStore(stored));
    setDuration(durationFromStore(stored));
  };

  const handleTripTypeChange = (value: TripType) => {
    clearFieldError("destination", "date", "duration");
    setTripType(value);
    setDuration(DEFAULT_DURATION);
    // Destination only applies to one way / round way; moving to a non-directional
    // type leaves it stale otherwise, and it can resurface if a directional type
    // is picked again later (e.g. after a driver-type switch and back).
    if (!isDirectionalTrip(value)) {
      setDestination({});
      setDestinationAddressId(null);
    }
    // Round trips default to coming back a day later at the same time.
    const nextReturn = value === "round_way" ? returnDate ?? selectedDate.add(1, "day") : null;
    setReturnDate(nextReturn);
    syncSearch({
      tripType: toApiTripType(value),
      trip_direction: isDirectionalTrip(value) ? value : null,
      duration: isDirectionalTrip(value) ? "" : toApiDuration(value, DEFAULT_DURATION),
      duration_unit: durationUnitOf(value),
      return_date: nextReturn,
    });
  };

  const handleDriverTypeChange = (value: DriverType) => {
    setDriverType(value);
    syncSearch({ driver_type: value });
    // Keep the trip type when the new option offers it, else its first one.
    const nextTypes = enabledTripTypes(value, tripTypesConfig);
    if (nextTypes.length && !nextTypes.includes(tripType)) {
      handleTripTypeChange(nextTypes[0]);
    }
  };

  // Settings changed since this search was made (or defaults the admin turned
  // off): move to the first enabled option / type, saying why.
  useEffect(() => {
    if (!ready || !driverTypesAllowed.length) return;
    if (!driverTypesAllowed.includes(driverType)) {
      handleDriverTypeChange(driverTypesAllowed[0]);
      return;
    }
    if (availableTripTypes.length && !availableTripTypes.includes(tripType)) {
      if (rentalSearchRef.current?.tripType) {
        toast(t("This trip type is no longer available"), {
          id: "rental-type-unavailable",
        });
      }
      handleTripTypeChange(availableTripTypes[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, driverType, tripType, driverTypesAllowed.join(","), availableTripTypes.join(",")]);

  const handleDurationChange = (delta: number) => {
    clearFieldError("duration");
    const next = Math.max(1, duration + delta);
    setDuration(next);
    syncSearch({ duration: toApiDuration(tripType, next) });
  };

  const handleDatesConfirm = (start: Dayjs, end?: Dayjs) => {
    clearFieldError("date");
    setSelectedDate(start);
    const nextReturn = isRoundWay ? end ?? returnDate : null;
    setReturnDate(nextReturn);
    syncSearch({ selectedDate: start, return_date: nextReturn });
  };

  const openAddressDrawer = (field: LocationField) => {
    setAddressTarget(field);
    setAddressDrawerOpen(true);
  };

  // Called by the address drawer for a saved address, the current location,
  // or a pin dropped on the map.
  const handleAddressPicked = (picked: PickedAddress) => {
    if (!picked || picked.lat == null || picked.lng == null) return;
    const next: LocationValue = {
      lat: picked.lat,
      lng: picked.lng,
      location_name: picked.address || "",
    };
    if (addressTarget === "pickup") {
      setPickup(next);
      setPickupAddressId(picked.id ?? null);
    } else {
      setDestination(next);
      setDestinationAddressId(picked.id ?? null);
    }
    setAddressDrawerOpen(false);
  };

  const handleSwapLocations = () => {
    setPickup(destination);
    setDestination(pickup);
    setPickupAddressId(destinationAddressId);
    setDestinationAddressId(pickupAddressId);
  };

  // Validates the form (toasting the first problem) and, when valid, writes
  // the complete search to the store. Returns whether the search was written.
  // Saves the search and returns it (for the results URL), or false when a
  // field needs fixing.
  const commitSearch = (): StoredRentalSearch | false => {
    // A start that has passed while the form sat open (the default is "now" at
    // load) moves to the current time instead of searching the past; a round
    // trip whose return passed too gets a day after the new start.
    let startDate = selectedDate;
    let endDate = returnDate;
    if (startDate && startDate.isBefore(dayjs().startOf("minute"))) {
      startDate = dayjs();
      if (isRoundWay && !(endDate && endDate.isAfter(startDate))) {
        endDate = startDate.add(1, "day");
      }
      setSelectedDate(startDate);
      setReturnDate(endDate);
    }
    // Every problem at once, each under its own field; nothing is sent.
    const errors: typeof fieldErrors = {};
    if (!pickup?.location_name) errors.pickup = t("Pickup location is required");
    else if (
      Array.isArray(zoneList) &&
      zoneList.length &&
      pickup?.lat != null &&
      pickup?.lng != null &&
      !zoneList.some((zone) => isPointInPolygon(pickup, zone.coordinates))
    ) {
      // Zone list loaded but pickup isn't inside any of them — don't block
      // while the list is still loading/unavailable, only on a real miss.
      errors.pickup = t("Service is not available at this location");
    }
    if (isDirectional && !destination?.location_name) {
      errors.destination = t("Destination is required");
    } else if (
      isDirectional &&
      pickup?.lat != null &&
      Number(pickup.lat) === Number(destination?.lat) &&
      Number(pickup.lng) === Number(destination?.lng)
    ) {
      errors.destination = t(
        "Destination must be different from the pickup location"
      );
    }
    if (
      isDirectional &&
      pickup?.lat != null &&
      Number(pickup.lat) === Number(destination?.lat) &&
      Number(pickup.lng) === Number(destination?.lng)
    ) {
      toast.error(t("Destination must be different from the pickup location"));
      return false;
    }
    if (!startDate) {
      errors.date = t("Start date & time is required");
    } else if (isRoundWay && (!endDate || !endDate.isAfter(startDate))) {
      errors.date = t("Please select a valid return date & time");
    }
    if (!isDirectional && (!duration || Number(duration) <= 0)) {
      errors.duration = t("Please Add a Valid Duration!");
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length) return false;
    const tripDestination = isDirectional ? destination : pickup;
    updateDestinationLocations(tripDestination, customerId);
    const search: StoredRentalSearch = {
      selectedDate: startDate,
      return_date: isRoundWay ? endDate : null,
      pickup_location: pickup,
      destination_location: tripDestination,
      use_pickup_for_search: true,
      tripType: toApiTripType(tripType),
      trip_direction: isDirectional ? tripType : null,
      duration: isDirectional ? "" : toApiDuration(tripType, duration),
      duration_unit: durationUnitOf(tripType),
      distanceData: isDirectional ? distanceData : undefined,
      driver_type: driverType,
    };
    dispatch(setRentalSearch(search));
    return search;
  };

  const durationUnit = durationUnitLabel(tripType, duration);
  const dateLabel = isRoundWay ? "Start & End Date & Time" : "Start Date & Time";
  const dateText =
    isRoundWay && returnDate
      ? `${selectedDate.format(DATE_FORMAT)} - ${returnDate.format(DATE_FORMAT)}`
      : selectedDate.format(DATE_FORMAT);

  const isDestinationTarget = addressTarget === "destination";
  const targetLocation = isDestinationTarget ? destination : pickup;
  // Open the map on the field's current place, else on the pickup/zone location.
  const mapStartSource = hasCoords(targetLocation) ? targetLocation : pickup;
  const mapStartLocation = hasCoords(mapStartSource)
    ? { lat: mapStartSource.lat, lng: mapStartSource.lng }
    : undefined;

  return {
    driverType,
    tripType,
    duration,
    selectedDate,
    returnDate,
    pickup,
    destination,
    pickupAddressId,
    destinationAddressId,
    addressDrawerOpen,
    setAddressDrawerOpen,
    dateModalOpen,
    setDateModalOpen,
    isDirectional,
    isRoundWay,
    availableTripTypes,
    enabledDriverTypes: driverTypesAllowed,
    fieldErrors,
    handleTripTypeChange,
    handleDriverTypeChange,
    handleDurationChange,
    handleDatesConfirm,
    restoreTripFromStore,
    openAddressDrawer,
    handleAddressPicked,
    handleSwapLocations,
    commitSearch,
    durationUnit,
    dateLabel,
    dateText,
    isDestinationTarget,
    mapStartLocation,
  };
};

export type RentalSearchForm = ReturnType<typeof useRentalSearchForm>;
