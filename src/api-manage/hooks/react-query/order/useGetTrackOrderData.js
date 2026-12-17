import MainApi from "../../../MainApi";
import { track_order_api } from "../../../ApiRoutes";
import { useQuery } from "react-query";
import { onSingleErrorResponse } from "../../../api-error-response/ErrorResponses";
import { getToken } from "helper-functions/getToken";
import { getApiContent } from "../../../getApiContent";

const getData = async (order_id, phone, guestId) => {
  const userToken = getToken();
  try {
    const params = !userToken
      ? `?order_id=${order_id}&guest_id=${guestId}&contact_number=${phone}`
      : `?order_id=${order_id}`;
    const { data } = await MainApi.get(`${track_order_api}${params}`);
    return getApiContent(data);
  } catch (error) {
    throw error;
  }
};

export default function useGetTrackOrderData(
  order_id,
  phone,
  guestId,
  setShowOrderDetails,
  handleSuccess,
  options = {}
) {
  const { suppressAuthToast, ...restOptions } = options;
  return useQuery(
    ["track-order-data", order_id, phone, guestId],
    ({ queryKey }) => {
      const [, currentOrderId, currentPhone, currentGuestId] = queryKey;
      return getData(currentOrderId, currentPhone, currentGuestId);
    },
    {
      onSuccess: handleSuccess,
      enabled: false,
      retry: 1,
      onError: (error) => {
        setShowOrderDetails?.(false);
        const errorCode = error?.response?.data?.errors?.[0]?.code;
        if (errorCode === "auth-001" && suppressAuthToast) return;
        onSingleErrorResponse(error);
      },
      ...restOptions,
    }
  );
}
