import { useMemo } from "react";
import { useQuery } from "react-query";
import { vendor_stores_api } from "api-manage/ApiRoutes";
import MainApi from "api-manage/MainApi";
import { getCurrentModuleId } from "helper-functions/getCurrentModuleType";
import {
  mapVendorStores,
  type VendorStoresView,
} from "types/vendorStores";

export interface VendorStoresParams {
  vendorId?: number | string | null;
  currentStoreId?: number | string | null;
  limit?: number;
  enabled?: boolean;
}

const getVendorStores = async ({
  vendorId,
  limit,
}: VendorStoresParams & { limit: number }) => {
  const params = new URLSearchParams({
    vendor_id: String(vendorId),
    limit: String(limit),
    offset: "1",
  });
  const { data } = await MainApi.get(
    `${vendor_stores_api}?${params.toString()}`,
  );
  return data;
};

const EMPTY_VIEW: VendorStoresView = { vendor: null, stores: [], total: 0 };

export default function useGetVendorStores(params: VendorStoresParams = {}) {
  const {
    vendorId = null,
    currentStoreId = null,
    limit = 20,
    enabled = true,
  } = params;

  const query = useQuery(
    ["vendor-stores", getCurrentModuleId(), vendorId, limit],
    () => getVendorStores({ vendorId, limit }),
    {
      enabled: enabled && vendorId !== null && vendorId !== undefined,
      retry: false,
      refetchOnMount: "always",
      refetchOnWindowFocus: false,
      onError: () => {},
    },
  );

  const view = useMemo(
    () => (query.data ? mapVendorStores(query.data, currentStoreId) : EMPTY_VIEW),
    [query.data, currentStoreId],
  );

  return { ...query, view };
}
