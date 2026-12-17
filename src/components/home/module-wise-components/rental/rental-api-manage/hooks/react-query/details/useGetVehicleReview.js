import { useQuery } from "react-query";
import MainApi from "api-manage/MainApi";

import { onSingleErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { vehicle_review } from "api-manage/ApiRoutes";
import { getApiCollection } from "api-manage/getApiContent";

const getVehicleReviews = async (pageParams) => {
  const { productId, page_limits, offSet } = pageParams;
  const { data } = await MainApi.get(
    `${vehicle_review}/${productId}?limit=${page_limits}&offset=${offSet}`
  );
  return getApiCollection(data, "reviews");
};

// Keyed per vehicle and page, so one vehicle's reviews never show on another.
export default function useGetVehicleReview(pageParams) {
  const { productId, page_limits, offSet } = pageParams;
  return useQuery(
    ["vehicle-reviews", productId, page_limits, offSet],
    () => getVehicleReviews(pageParams),
    {
      enabled: Boolean(productId),
      // A bigger page keeps the loaded reviews on screen while it loads.
      keepPreviousData: true,
      onError: onSingleErrorResponse,
    }
  );
}
