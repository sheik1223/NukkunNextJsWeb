import { useMutation, useQueryClient } from "react-query";
import { OrderApi } from "../../../another-formated-api/orderApi";
import { onErrorResponse } from "../../../api-error-response/ErrorResponses";

export default function useCancelPrescriptionRequest() {
  const queryClient = useQueryClient();

  return useMutation(
    (requestId) => OrderApi.cancelPrescriptionRequest(requestId),
    {
      onSuccess: () =>
        queryClient.invalidateQueries(["prescription-request-list"]),
      onError: onErrorResponse,
    },
  );
}
