import { useQuery } from "react-query";
import MainApi from "api-manage/MainApi";
import { onSingleErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { getApiContent } from "api-manage/getApiContent";
import { getToken } from "helper-functions/getToken";
import { rental_user_documents } from "../../../ApiRoutes";

const fetchRentalDocuments = async () => {
  const { data } = await MainApi.get(rental_user_documents);
  return getApiContent(data);
};

export const useGetRentalDocuments = (enabled = true) => {
  const token = getToken();
  return useQuery(["rental-user-documents"], fetchRentalDocuments, {
    enabled: Boolean(token) && enabled,
    onError: onSingleErrorResponse,
  });
};

export default useGetRentalDocuments;
