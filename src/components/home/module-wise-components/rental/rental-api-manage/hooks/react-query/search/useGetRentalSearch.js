import { useInfiniteQuery } from "react-query";
import MainApi from "api-manage/MainApi";
import { onSingleErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { getModuleId } from "helper-functions/getModuleId";
import { getApiCollection } from "api-manage/getApiContent";

// Interpolating an absent value straight into the query string sends the literal
// text "undefined" (e.g. `duration=undefined`). Blank it instead.
const q = (v) => (v === undefined || v === null ? "" : v);

const PROVIDER_VEHICLES_ENDPOINT = "/api/v1/rental/vehicle/get-provider-vehicles";

const getSearch = async (pageParams) => {
  const {
    name,
    date,
    tripType,
    duration,
    min_price,
    max_price,
    offset,
    limit,
    category_ids,
    brand_ids,
    seating_capacity,
    air_condition,
    no_air_condition,
    sort_by,
    top_rated,
    provider_id,
    api_endpoint,
    pickup_location,
    driven_by,
    rating,
    destination_location,
    return_date,
    distance,
    transmission_type,
    pageParam,
  } = pageParams;
  const params = new URLSearchParams({
    name: q(name),
    top_rated: q(top_rated),
    pickup_location: api_endpoint === PROVIDER_VEHICLES_ENDPOINT ? "" : q(pickup_location),
    date: q(date),
    provider_id: q(provider_id),
    // hourly | day_wise | monthly | one_way | round_way; blank = browse.
    trip_type: q(tripType),
    duration: q(duration),
    sortby_price: q(sort_by),
    min_price: q(min_price),
    max_price: q(max_price),
    category_ids: `[${q(category_ids)}]`,
    brand_ids: `[${q(brand_ids)}]`,
    seating_capacity: JSON.stringify(seating_capacity ?? []),
    air_condition: q(air_condition),
    no_air_condition: q(no_air_condition),
    offset: q(pageParam ? pageParam : offset),
    limit: q(limit),
    // Minimum average rating: 4 = "4+", 5 = only five stars.
    rating: q(rating),
    destination_location: q(destination_location),
    return_date: q(return_date),
    distance: q(distance),
    transmission_type: q(transmission_type),
  });
  // driver | self. Left out otherwise: the API then lists both options (an
  // explicit "any" is refused by backends without the 15 Oct change).
  if (driven_by === "driver" || driven_by === "self") params.set("driven_by", driven_by);
  const { data } = await MainApi.get(`${api_endpoint}?${params.toString()}`);
  // content carries the rows plus min_price/max_price siblings, which the
  // filter reads as `pages[0].max_price`. getApiCollection keeps both.
  return getApiCollection(data, "vehicles");
};

export default function useGetRentalSearch(pageParams,handleAPiCallOnSuccess) {
  const moduleId = getModuleId();
  const isProviderVehiclesEndpoint =
    pageParams?.api_endpoint === PROVIDER_VEHICLES_ENDPOINT;

  return useInfiniteQuery(
    [
      "hello",
      pageParams?.name,
      pageParams?.date,
      pageParams?.transmission_type,
      pageParams?.tripType,
      pageParams?.duration,
      pageParams?.min_price,
      pageParams?.max_price,
      pageParams?.offset,
      pageParams?.limit,
      pageParams?.category_ids,
      pageParams?.brand_ids,
      pageParams?.seating_capacity,
      pageParams?.air_condition,
      pageParams?.no_air_condition,
      pageParams?.sort_by,
      pageParams?.top_rated,
      pageParams?.provider_id,
      pageParams?.api_endpoint,
      moduleId,
      pageParams?.pickup_location,
      pageParams?.all_category,
      pageParams?.driven_by,
      pageParams?.rating,
      pageParams?.destination_location,
      pageParams?.return_date,
      pageParams?.distance,
    ],
    ({ pageParam = 1 }) => getSearch({ ...pageParams, pageParam }),
    {
      getNextPageParam: (lastPage, allPages) => {
        if (!lastPage || !pageParams?.limit) return undefined;

        const maxPages = Math.ceil(lastPage.total_size / pageParams.limit);
        const nextPage = allPages.length + 1;

        // Check if there are more vehicles and if the next page is within bounds
        return lastPage?.vehicles?.length > 0 && nextPage <= maxPages
          ? nextPage
          : undefined;
      },
      retry: 1,
      enabled:
        Boolean(moduleId) &&
        (isProviderVehiclesEndpoint ? Boolean(pageParams?.provider_id) : true),
      onError: onSingleErrorResponse,
      cacheTime: "0",
      onSuccess:handleAPiCallOnSuccess
    }
  );
}
