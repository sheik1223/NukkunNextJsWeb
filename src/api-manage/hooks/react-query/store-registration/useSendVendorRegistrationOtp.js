import { useMutation } from "react-query";
import { vendor_registration_send_otp } from "api-manage/ApiRoutes";
import MainApi from "api-manage/MainApi";
import { getApiContent } from "api-manage/getApiContent";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { buildVendorApplicationFormData } from "./buildVendorApplicationFormData";

const sendOtp = async (values) => {
  const formData = buildVendorApplicationFormData(values);
  const { data } = await MainApi.post(vendor_registration_send_otp, formData);
  return getApiContent(data);
};

export default function useSendVendorRegistrationOtp() {
  return useMutation(sendOtp, { onError: onErrorResponse });
}
