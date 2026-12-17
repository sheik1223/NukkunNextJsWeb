import MainApi from "../../../MainApi";
import { order_cancel_api } from "../../../ApiRoutes";
import { useMutation, useQueryClient } from "react-query";

const postData = async (formData) => {
  const { data } = await MainApi.post(order_cancel_api, formData);
  return data;
};

export default function usePostOrderCancel() {
  const queryClient = useQueryClient();

  return useMutation("order-cancel", postData, {
    onSuccess: () => {
      queryClient.invalidateQueries(["order-details"]);
      queryClient.invalidateQueries(["track-order-data"]);
      queryClient.invalidateQueries(["my-orders-list"]);
    },
  });
}
