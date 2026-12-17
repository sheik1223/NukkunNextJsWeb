import MainApi from "api-manage/MainApi";
import { useQuery } from "react-query";

import { onSingleErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { vehicle_details } from "../../../ApiRoutes";
import { getApiContent } from "api-manage/getApiContent";

// Define a standalone fetcher function
// `date` (Y-m-d H:i:s, API 15 Oct) adds `provider.is_open` for that time.
const fetchVehicleDetails = async (id, date) => {
  if (id) {
    const { data } = await MainApi.get(`${vehicle_details}/${id}`, {
      params: date ? { date } : undefined,
    });
    return getApiContent(data);
  }
};

// Use the fetcher function in useQuery
export const useGetVehicleDetails = (id, options = {}, date = null) => {
  const defaultOptions = {
    onError: onSingleErrorResponse,
    enabled: Boolean(id),
  };

  return useQuery(
    ["vehicle-details", id, date],
    () => fetchVehicleDetails(id, date),
    {
      ...defaultOptions,
      ...options,
    }
  );
};
