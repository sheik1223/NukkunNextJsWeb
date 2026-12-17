import { useQuery } from "react-query";
import MainApi from "api-manage/MainApi";
import { getApiContent } from "api-manage/getApiContent";
import { onSingleErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { getModuleId } from "helper-functions/getModuleId";
import { popular_provider } from "api-manage/ApiRoutes";

// Ranked by the backend: trip count, then open, then distance.
const fetchPopularProviders = async (limit) => {
  const { data } = await MainApi.get(
    `${popular_provider}?offset=1&limit=${limit}`
  );
  const content = getApiContent(data);
  return (
    content?.data ?? content?.stores ?? (Array.isArray(content) ? content : [])
  );
};

export const useGetPopularProviders = (limit = 10) => {
  return useQuery(
    ["popular-providers", getModuleId(), limit],
    () => fetchPopularProviders(limit),
    // Shown more than once on a page: share one request.
    { onError: onSingleErrorResponse, staleTime: 5 * 60 * 1000 }
  );
};
