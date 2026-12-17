import { useMutation } from "react-query";
import { store_registration } from "api-manage/ApiRoutes";
import MainApi from "api-manage/MainApi";
import { getApiContent } from "api-manage/getApiContent";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { buildVendorApplicationFormData } from "./buildVendorApplicationFormData";

const registerVendor = async ({ otp, ...values }) => {
  const formData = buildVendorApplicationFormData(values);
  formData.append("otp", otp ?? "");
  const { data } = await MainApi.post(store_registration, formData);
  return getApiContent(data);
};

export default function useRegisterVendorApplication() {
  return useMutation(registerVendor, { onError: onErrorResponse });
}
