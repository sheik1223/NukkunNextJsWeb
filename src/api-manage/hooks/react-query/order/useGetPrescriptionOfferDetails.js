import { useQuery } from "react-query";
import { OrderApi } from "../../../another-formated-api/orderApi";
import { onSingleErrorResponse } from "../../../api-error-response/ErrorResponses";

const getData = async (requestId, offerId) => {
  const { data } = await OrderApi.prescriptionOfferDetails(requestId, offerId);
  return data;
};

export default function useGetPrescriptionOfferDetails(
  requestId,
  offerId,
  enabled = true,
) {
  return useQuery(
    ["prescription-offer-details", requestId, offerId],
    () => getData(requestId, offerId),
    {
      enabled: enabled && Boolean(requestId) && Boolean(offerId),
      onError: onSingleErrorResponse,
      refetchOnWindowFocus: false,
    },
  );
}
