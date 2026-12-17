import MainApi from "api-manage/MainApi";
import { getApiContent } from "api-manage/getApiContent";
import { useMutation } from "react-query";
import { rental_deposit_claim } from "../../../ApiRoutes";

// Claim a held self-driven security deposit (RENTAL_API_CHANGES §10d).

export type DepositClaimMethod = "wallet" | "offline";

export interface DepositClaimPayload {
  trip_id: number;
  method: DepositClaimMethod;
  /** Required for `offline`: an active method from `offline_payment_method_list`. */
  offline_method_id?: number;
  /** That method's `method_informations[].customer_input` values. */
  offline_info?: Record<string, string>;
}

export interface DepositClaimResponse {
  message?: string;
  amount?: number;
  claimed_at?: string;
  processing_days?: number | null;
}

const claimDeposit = async (
  payload: DepositClaimPayload
): Promise<DepositClaimResponse> => {
  const { data } = await MainApi.post(rental_deposit_claim, payload);
  const content = getApiContent(data);
  return content && typeof content === "object" && !Array.isArray(content)
    ? { message: data?.message, ...content }
    : { message: data?.message };
};

export default function useClaimDeposit() {
  return useMutation("rental-deposit-claim", claimDeposit);
}
