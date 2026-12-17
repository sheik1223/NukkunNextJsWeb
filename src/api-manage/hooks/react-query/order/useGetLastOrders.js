import { useQuery } from "react-query";
import MainApi from "../../../MainApi";
import { onSingleErrorResponse } from "../../../api-error-response/ErrorResponses";
import { last_orders_api, last_trips_api } from "api-manage/ApiRoutes";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import { ModuleTypes } from "helper-functions/moduleTypes";
import { getApiList } from "../../../getApiContent";

// Orders carry their store; rental trips call it the provider.
const orderStoreIdOf = (order) =>
  order?.store?.id ?? order?.store_id ?? order?.provider?.id ?? order?.provider_id;

const getData = async (store_id) => {
  const currentModule = getCurrentModuleType();
  const dynamicUrl =
    currentModule === ModuleTypes.RENTAL
      ? `${last_trips_api}${store_id ? "?store_id=" + store_id : ""}`
      : `${last_orders_api}${store_id ? "?store_id=" + store_id : ""}`;

  const { data } = await MainApi.get(dynamicUrl);
  return getApiList(data);
};

const useGetLastOrders = ({ store_id } = {}) => {
  const currentModule = getCurrentModuleType();
  return useQuery(
    ["last-orders", currentModule, store_id],
    () => getData(store_id),
    {
      cacheTime: 5 * 60 * 1000,
      select: (res) => {
        const list = res?.trips ?? res?.orders ?? res ?? [];
        if (!Array.isArray(list)) return [];
        // On a store's page, only that store's orders, whatever the API returns.
        const storeOrders = store_id
          ? list.filter((o) => {
              const orderStoreId = orderStoreIdOf(o);
              return (
                orderStoreId == null || String(orderStoreId) === String(store_id)
              );
            })
          : list;
        if (currentModule === ModuleTypes.RENTAL) return storeOrders;
        return storeOrders.filter((o) => o?.can_reorder);
      },
      onError: onSingleErrorResponse,
    },
  );
};

export default useGetLastOrders;
