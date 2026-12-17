import MainApi from "../../../MainApi";
import { data_limit, prescription_requests_api } from "../../../ApiRoutes";
import { useQuery } from "react-query";
import { onSingleErrorResponse } from "../../../api-error-response/ErrorResponses";
import { getApiCollection } from "../../../getApiContent";
import { getToken } from "helper-functions/getToken";

// `offset` here is a 1-based page number, not a row skip — the backend's
// `page()` helper reads it that way (see BaseApiController::page()).
const getData = async (offset) => {
  const { data } = await MainApi.get(
    `${prescription_requests_api}?limit=${data_limit}&offset=${offset}`,
  );
  return getApiCollection(data, "requests");
};

export default function useGetPrescriptionRequestList(offset, enabled = true) {
  const token = getToken();
  return useQuery(
    ["prescription-request-list", offset, token],
    () => getData(offset),
    {
      staleTime: 60000,
      cacheTime: 50000,
      enabled: !!token && enabled,
      onError: onSingleErrorResponse,
      refetchOnMount: "always",
      refetchOnWindowFocus: false,
    },
  );
}
