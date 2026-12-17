import { useMutation, useQueryClient } from "react-query";
import MainApi from "api-manage/MainApi";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { rental_user_documents } from "../../../ApiRoutes";

const saveDocument = async ({ type, number, expiryDate, newFiles = [], keepImageNames = [] }) => {
  const formData = new FormData();
  formData.append("type", type);
  formData.append("number", number);
  formData.append("expiry_date", expiryDate);
  newFiles.forEach((file) => formData.append("images[]", file));
  keepImageNames.forEach((name) => formData.append("keep_images[]", name));

  const { data } = await MainApi.post(rental_user_documents, formData);
  return data;
};

export const useSaveRentalDocument = () => {
  const queryClient = useQueryClient();
  return useMutation(saveDocument, {
    onSuccess: () => queryClient.invalidateQueries(["rental-user-documents"]),
    onError: onErrorResponse,
  });
};

export default useSaveRentalDocument;
