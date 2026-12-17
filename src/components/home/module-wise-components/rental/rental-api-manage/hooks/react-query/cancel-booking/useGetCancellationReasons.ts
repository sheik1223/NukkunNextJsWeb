import MainApi from "api-manage/MainApi";
import { getApiList } from "api-manage/getApiContent";
import { useTranslation } from "react-i18next";
import { useQuery } from "react-query";
import { rental_cancellation_reasons } from "../../../ApiRoutes";

// The admin's active customer reasons (RENTAL_API_CHANGES §10). `cancel-trip`
// only accepts one of these texts as `cancellation_reason`.

export interface RentalCancellationReason {
  id: number;
  reason: string;
}

const getReasons = async (): Promise<RentalCancellationReason[]> => {
  const { data } = await MainApi.get(rental_cancellation_reasons, {
    params: { limit: 50, offset: 1 },
  });
  return (getApiList(data) as RentalCancellationReason[]) ?? [];
};

export default function useGetCancellationReasons(enabled = true) {
  // Reasons come translated (X-localization): cache them per language.
  const { i18n } = useTranslation();
  return useQuery(["rental-cancellation-reasons", i18n.language], getReasons, {
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}
