import MainApi from "../../MainApi";
import { basic_items_api } from "../../ApiRoutes";
import { useQuery } from "react-query";
import { onErrorResponse } from "../../api-error-response/ErrorResponses";
import {
  getCurrentModuleId,
  getCurrentModuleType,
} from "helper-functions/getCurrentModuleType";
import { getApiCollection } from "../../getApiContent";

const getData = async (pageParams) => {
  const { offset = 1, limit = 50 } = pageParams;
  const { data } = await MainApi.get(
    `${basic_items_api}?offset=${offset}&limit=${limit}`,
  );
  return getApiCollection(data, ["products", "stores"]);
};

export default function useGetBasicItems(pageParams) {
  const moduleId = typeof window !== "undefined" ? getCurrentModuleId() : null;
  const moduleType =
    typeof window !== "undefined" ? getCurrentModuleType() : null;
  return useQuery(
    ["basic-items", moduleId, moduleType],
    () => getData(pageParams),
    {
      enabled: !!moduleType,
      onError: onErrorResponse,
    },
  );
}
