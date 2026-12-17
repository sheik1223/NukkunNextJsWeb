import React, { useEffect, useState } from "react";
import { CustomBoxFullWidth } from "styled-components/CustomStyles.style";
import { useDispatch, useSelector } from "react-redux";
import { t } from "i18next";
import toast from "react-hot-toast";
import { setRentalSearch } from "redux/slices/rentalSearch";
import {
  normalizeSearchForConfig,
  tripTypeFromStore,
} from "components/home/module-wise-components/rental/components/home/useRentalSearchForm";
import {
  fromSearchQuery,
  rememberSearchPage,
  sameSearch,
  toSearchQuery,
  withoutSearchQuery,
} from "components/home/module-wise-components/rental/components/utils/rentalSearchUrl";
import { useRouter } from "next/router";
import useGetRentalSearch from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/search/useGetRentalSearch";
import { distanceUnitText } from "../utils/distanceUnit";
import RentalCarSidebarData from "./RentalCarSidebarData";
import RentalResultsHeader from "./RentalResultsHeader";
import RentalFilterPopover, {
  EMPTY_RENTAL_FILTERS,
  FILTER_PANEL_MIN_HEIGHT,
} from "./RentalFilterPopover";
import dayjs from "dayjs";
import { isPastRentalTime } from "components/home/module-wise-components/rental/components/utils/rentalTime";
import { useDebounce } from "hooks/useDebounce";

export const fTime = (selectedDate) => {
  const userDate = new Date(selectedDate);
  return userDate
    .toLocaleString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .replace(/(\d+)\/(\d+)\/(\d+),\s(\d+:\d+\s[AP]M)/, "$3-$1-$2 $4");
};

const PROVIDER_VEHICLES_ENDPOINT = "/api/v1/rental/vehicle/get-provider-vehicles";
const SEARCH_PAGE = "/rental/vehicle-search";

const toLatLngParam = (location) =>
  location?.lat != null && location?.lng != null
    ? JSON.stringify({ lat: location.lat, lng: location.lng })
    : "";

// The home card stores the Distance Matrix answer; the newer Routes API shape
// carries distanceMeters at the top level. Either way the API wants kilometres.
const toDistanceKm = (distanceData) => {
  const meters =
    distanceData?.rows?.[0]?.elements?.[0]?.distance?.value ??
    distanceData?.distanceMeters ??
    distanceData?.routes?.[0]?.distanceMeters;
  const value = Number(meters);
  return Number.isFinite(value) && value > 0 ? (value / 1000).toFixed(2) : "";
};

// The store keeps the older shape (one/round way as distance_wise, a month as
// 30 days); the search API takes the trip type itself and months as months.
const DAYS_PER_MONTH = 30;
const toSearchTrip = ({ tripType, trip_direction, duration_unit, duration }) => {
  if (trip_direction === "one_way" || trip_direction === "round_way") {
    return { trip_type: trip_direction, duration: "" };
  }
  if (duration_unit === "month") {
    const months = Math.max(1, Math.round(Number(duration) / DAYS_PER_MONTH) || 1);
    return { trip_type: "monthly", duration: months };
  }
  return { trip_type: tripType || "", duration };
};

const RentalCarFilterSection = ({ api_endpoint }) => {
  const router = useRouter();
  const topRated = router?.query?.top_rated;
  const all_category = router?.query?.all_category;
  const categoryId = router?.query?.categoryId;
  const moduleId = router?.query?.module || router?.query?.module_id;
  const id = router.query?.id;
  const from = router.query?.from;
  const [offset, setOffset] = useState(1);
  const [limit] = useState(12);
  const [rentalPriceFilterRange, setRentalPriceFilterRange] = useState([null, null]);
  // Applied filters (the popover edits a draft and hands back a full set).
  const [filters, setFilters] = useState(EMPTY_RENTAL_FILTERS);
  const [filterAnchor, setFilterAnchor] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 400);
  const [inViewport, setInViewport] = useState(false);
  const rentalSearch = useSelector((state) => state?.rentalSearch?.rentalSearch);
  const { configData } = useSelector((state) => state.configData);
  const dispatch = useDispatch();
  const isRehydrated = useSelector((state) => state?._persist?.rehydrated);
  // The URL is the search (QA HS-RW-009 / 039): on load, Back or a shared link
  // it replaces the saved one. Keyed on the URL only, so a Modify Search that
  // saves first and then updates the URL isn't undone. Waits for the saved state
  // to load, which would otherwise overwrite the search from the URL.
  useEffect(() => {
    if (!router.isReady || !isRehydrated || !router.query.tt) return;
    if (sameSearch(router.query, rentalSearch)) return;
    const fromUrl = fromSearchQuery(router.query);
    if (fromUrl) dispatch(setRentalSearch(fromUrl));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, isRehydrated, router.asPath]);

  useEffect(() => {
    if (router.isReady && router.pathname === SEARCH_PAGE) {
      rememberSearchPage(router.asPath);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, router.asPath]);

  // A saved / shared search for an option or trip type the admin has since
  // turned off moves to the first enabled one, with a message (QA HS-RW-094, 100).
  useEffect(() => {
    const fixed = normalizeSearchForConfig(
      rentalSearch,
      configData?.rental_trip_types
    );
    if (!fixed) return;
    toast(t("This trip type is no longer available"), {
      id: "rental-type-unavailable",
    });
    dispatch(setRentalSearch(fixed));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rentalSearch?.tripType, rentalSearch?.driver_type, rentalSearch?.duration_unit, configData?.rental_trip_types]);
  // Filters (sort included) live in the URL on the search page, so reload,
  // Back and a shared link keep them (`?filters=<json>`).
  const [urlRestored, setUrlRestored] = useState(false);
  useEffect(() => {
    if (!router.isReady || urlRestored) return;
    if (router.pathname === SEARCH_PAGE && router.query?.filters) {
      try {
        const saved = JSON.parse(String(router.query.filters));
        if (saved && typeof saved === "object") {
          const asList = (value) => (Array.isArray(value) ? value : []);
          setFilters({
            ...EMPTY_RENTAL_FILTERS,
            ...saved,
            categoryIds: asList(saved.categoryIds),
            brandIds: asList(saved.brandIds),
            transmission: asList(saved.transmission),
            priceRange:
              Array.isArray(saved.priceRange) && saved.priceRange.length === 2
                ? saved.priceRange.map(Number)
                : null,
          });
        }
      } catch {
        // Ignore a malformed parameter.
      }
    }
    setUrlRestored(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady]);
  const { rentalCategories } = useSelector((state) => state?.rentalCategoriesLists);

  useEffect(() => {
    if (categoryId) {
      setFilters((prev) => ({ ...prev, categoryIds: [categoryId] }));
    }
  }, [categoryId]);

  useEffect(() => {
    if (all_category === "1") {
      const ids = rentalCategories?.map((item) => item?.id) ?? [];
      setFilters((prev) => ({ ...prev, categoryIds: ids }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all_category]);

  const {
    selectedDate,
    tripType,
    duration,
    duration_unit,
    destination_location,
    pickup_location: searchPickup,
    use_pickup_for_search,
    driver_type,
    trip_direction,
    return_date,
    distanceData,
  } = rentalSearch || {};

  // The home search card sets an explicit pickup (use_pickup_for_search); the
  // older search bar only carries the searched place as destination_location.
  const searchOrigin =
    use_pickup_for_search && searchPickup?.lat != null && searchPickup?.lng != null
      ? searchPickup
      : destination_location;

  const pickup_location =
    searchOrigin?.lat != null && searchOrigin?.lng != null
      ? JSON.stringify({ lat: searchOrigin.lat, lng: searchOrigin.lng })
      : typeof window !== "undefined"
      ? window.localStorage.getItem("currentLatLng")
      : false;

  // One-way / round-way searches from the home card also carry the
  // destination, the return date and the measured distance.
  const isDirectional = trip_direction === "one_way" || trip_direction === "round_way";
  const destinationParam = isDirectional ? toLatLngParam(destination_location) : "";
  const returnDateParam = trip_direction === "round_way" && return_date ? fTime(return_date) : "";
  // Round way is charged for the full there-and-back distance; the app sends
  // the doubled route (RENTAL_API_CHANGES, trip types).
  const routeKm = isDirectional ? toDistanceKm(distanceData) : "";
  const distanceParam =
    routeKm && trip_direction === "round_way"
      ? (Number(routeKm) * 2).toFixed(2)
      : routeKm;

  // A price range is in the unit of the searched trip (per hour / day / km),
  // so a new trip or rental option starts from the full range again.
  const tripKey = [tripType, duration_unit, trip_direction, driver_type].join("|");
  const [lastTripKey, setLastTripKey] = useState(tripKey);
  useEffect(() => {
    if (tripKey === lastTripKey) return;
    setLastTripKey(tripKey);
    setFilters((prev) => (prev.priceRange ? { ...prev, priceRange: null } : prev));
    setRentalPriceFilterRange([null, null]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripKey]);

  // The API's min / max cover the current results, so take the slider's
  // bounds only while no price filter narrows them.
  const handleAPiCallOnSuccess = (res) => {
    if (res?.pages[0]?.max_price && !filters.priceRange) {
      setRentalPriceFilterRange([res?.pages[0]?.min_price, res?.pages[0]?.max_price]);
    }
  };

  const min_price = filters.priceRange?.[0] ?? "";
  const max_price = filters.priceRange?.[1] ?? "";
  // The API matches an exact seat count given as a one-element list.
  const seatingCapacity = filters.seats ? [String(filters.seats)] : [];
  const isSearchPage = router.pathname === SEARCH_PAGE;
  // A real search sends its trip; top-rated, category and provider browsing
  // send no trip type, date or rental option (the API then lists both options).
  // A category opened from the home card carries its search (`tt` in the URL)
  // and is searched with it; a bare category link browses every option.
  const sendDate =
    isSearchPage &&
    topRated !== "1" &&
    all_category !== "1" &&
    (!categoryId || Boolean(router.query.tt));
  const searchTrip = sendDate
    ? toSearchTrip({ tripType, trip_direction, duration_unit, duration })
    : { trip_type: "", duration: "" };

  // A saved, reloaded or shared search can hold a start that has passed; those
  // vehicles couldn't be booked, so the search moves to the current time.
  useEffect(() => {
    if (!router.isReady || !sendDate || !isPastRentalTime(selectedDate)) return;
    const now = dayjs();
    const next = {
      ...rentalSearch,
      selectedDate: now,
      return_date:
        trip_direction === "round_way" && !dayjs(return_date).isAfter(now)
          ? now.add(1, "day")
          : return_date,
    };
    toast(
      t("The selected time has passed. Your search now starts from the current time."),
      { id: "rental-past-search" }
    );
    dispatch(setRentalSearch(next));
    router.replace(
      { pathname: router.pathname, query: { ...router.query, ...toSearchQuery(next) } },
      undefined,
      { shallow: true, scroll: false }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, sendDate, selectedDate]);

  // The panel opens under the button: make room when it sits low on the screen.
  const handleFilterClick = (event) => {
    const button = event.currentTarget;
    if (window.innerWidth >= 600) {
      const spaceBelow = window.innerHeight - button.getBoundingClientRect().bottom;
      if (spaceBelow < FILTER_PANEL_MIN_HEIGHT + 24) {
        window.scrollBy({ top: FILTER_PANEL_MIN_HEIGHT + 24 - spaceBelow, behavior: "instant" });
      }
    }
    setFilterAnchor(button);
  };

  const { data, hasNextPage, fetchNextPage, isFetching } = useGetRentalSearch(
    {
      name: debouncedSearchTerm,
      date: sendDate && selectedDate ? fTime(selectedDate) : null,
      tripType: searchTrip.trip_type,
      duration: searchTrip.duration,
      min_price,
      max_price,
      offset,
      limit,
      api_endpoint,
      provider_id: id,
      category_ids: filters.categoryIds,
      brand_ids: filters.brandIds,
      seating_capacity: seatingCapacity,
      air_condition: filters.airCondition ? 1 : 0,
      no_air_condition: filters.noAirCondition ? 1 : 0,
      transmission_type: filters.transmission.join(","),
      sort_by: filters.sortBy,
      top_rated: topRated,
      pickup_location,
      all_category,
      driven_by: sendDate ? driver_type : "",
      rating: filters.rating === "all" ? "" : filters.rating,
      destination_location: destinationParam,
      return_date: returnDateParam,
      distance: distanceParam,
    },
    handleAPiCallOnSuccess
  );

  useEffect(() => {
    if (api_endpoint === PROVIDER_VEHICLES_ENDPOINT && id) {
      setRentalPriceFilterRange([data?.pages[0]?.min_price, data?.pages[0]?.max_price]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api_endpoint, id]);

  useEffect(() => {
    if (!moduleId) return;
    if (inViewport && hasNextPage && !isFetching) {
      fetchNextPage();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inViewport, moduleId, hasNextPage, isFetching]);

  useEffect(() => {
    setOffset(1);
  }, [
    filters,
    debouncedSearchTerm,
    selectedDate,
    tripType,
    limit,
    topRated,
    api_endpoint,
    id,
    pickup_location,
    driver_type,
    trip_direction,
    destinationParam,
    returnDateParam,
    distanceParam,
  ]);

  const activeFilterCount =
    (filters.sortBy ? 1 : 0) +
    (filters.categoryIds.length > 0 ? 1 : 0) +
    (filters.brandIds.length > 0 ? 1 : 0) +
    (filters.seats ? 1 : 0) +
    (filters.rating !== "all" ? 1 : 0) +
    (filters.transmission.length > 0 ? 1 : 0) +
    (filters.priceRange ? 1 : 0) +
    (filters.airCondition ? 1 : 0) +
    (filters.noAirCondition ? 1 : 0);

  useEffect(() => {
    if (!urlRestored || router.pathname !== SEARCH_PAGE) return;
    // Modify Search saves the new search and then updates the URL; a price
    // range it resets lands here before that URL does. Writing the old search
    // keys back would cancel it and restore the previous trip, so a saved
    // search that is ahead of the URL is written with the filters.
    const savedSearchQuery = toSearchQuery(rentalSearch);
    const searchAhead =
      isRehydrated &&
      Boolean(router.query.tt) &&
      Boolean(savedSearchQuery.tt) &&
      !sameSearch(router.query, rentalSearch);
    const query = searchAhead
      ? { ...withoutSearchQuery(router.query), ...savedSearchQuery }
      : { ...router.query };
    const changed = JSON.stringify(filters) !== JSON.stringify(EMPTY_RENTAL_FILTERS);
    if (changed) query.filters = JSON.stringify(filters);
    else delete query.filters;
    if (searchAhead || query.filters !== router.query.filters) {
      router.replace({ pathname: router.pathname, query }, undefined, {
        shallow: true,
        scroll: false,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, urlRestored]);

  return (
    <>
      <CustomBoxFullWidth sx={{ mt: isSearchPage ? 0 : { xs: "16px", md: "24px" } }}>
        <RentalResultsHeader
          total={data?.pages?.[0]?.total_size}
          loading={!data && isFetching}
          onFilterClick={handleFilterClick}
          activeFilterCount={activeFilterCount}
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          sortBy={filters.sortBy}
          onSortChange={(sortBy) => setFilters((prev) => ({ ...prev, sortBy }))}
        />
        <RentalCarSidebarData
          data={data}
          isFetching={isFetching}
          setInViewport={setInViewport}
          from={from}
          onClearFilters={
            activeFilterCount > 0
              ? () => setFilters(EMPTY_RENTAL_FILTERS)
              : undefined
          }
        />
      </CustomBoxFullWidth>
      <RentalFilterPopover
        open={Boolean(filterAnchor)}
        anchorEl={filterAnchor}
        onClose={() => setFilterAnchor(null)}
        value={filters}
        onApply={setFilters}
        priceBounds={rentalPriceFilterRange}
        priceUnit={
          sendDate
            ? {
                hourly: "per hour",
                day_wise: "per day",
                month_wise: "per month",
                one_way: distanceUnitText(configData).perUnit,
                round_way: distanceUnitText(configData).perUnit,
              }[tripTypeFromStore(rentalSearch)]
            : undefined
        }
      />
    </>
  );
};

export default RentalCarFilterSection;
