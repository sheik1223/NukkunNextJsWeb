import { useMutation, useQueryClient } from "react-query";
import { restock_requests_api } from "../../../ApiRoutes";
import MainApi from "../../../MainApi";

const requestRestock = async ({ item_id, store_id }) => {
  const { data } = await MainApi.post(restock_requests_api, {
    item_id,
    store_id,
  });
  return data;
};

export default function useRequestRestock() {
  const queryClient = useQueryClient();

  return useMutation(requestRestock, {
    onSuccess: () => {
      queryClient.invalidateQueries(["restock-requests"]);
    },
  });
}
