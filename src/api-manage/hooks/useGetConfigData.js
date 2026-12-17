import { useQuery } from "react-query";
import MainApi from "api-manage/MainApi";
import { onSingleErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { config_api } from "api-manage/ApiRoutes";
import { getApiContent } from "api-manage/getApiContent";
export const getData = async () => {
  const { data } = await MainApi.get(config_api);
  return getApiContent(data);
};
export const useGetConfigData = (options = {}) => {
  return useQuery("getConfig", () => getData(), {
    onError: onSingleErrorResponse,
    retry: 1,
    cacheTime: 1000 * 60 * 5,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    ...options,
  });
};
