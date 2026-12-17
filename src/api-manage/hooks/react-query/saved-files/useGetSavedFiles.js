import { useQuery } from "react-query";
import MainApi from "../../../MainApi";
import { onErrorResponse } from "../../../api-error-response/ErrorResponses";
import { saved_files_list } from "api-manage/ApiRoutes";
import { getApiCollection } from "../../../getApiContent";
import { getToken } from "helper-functions/getToken";

const getData = async () => {
  const { data } = await MainApi.get(saved_files_list);
  return getApiCollection(data, "saved_files");
};

export const useGetSavedFiles = () => {
  return useQuery(["get_saved_files", getToken()], () => getData(), {
    staleTime: 0,
    refetchOnMount: true,
    enabled: !!getToken(),
    onError: onErrorResponse,
  });
};
