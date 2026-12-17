import { useQuery } from "react-query";
import MainApi from "../../../MainApi";
import { get_channel_list } from "../../../ApiRoutes";
import { getApiList } from "../../../getApiContent";
import { onErrorResponse } from "../../../api-error-response/ErrorResponses";

const getData = async () => {
  const { data } = await MainApi.get(`${get_channel_list}`);
  return getApiList(data) ?? [];
};

export const useGetUnreadChatCount = (enabled) => {
  const { data } = useQuery("get_channel_list", getData, {
    enabled,
    onError: onErrorResponse,
  });

  return (data ?? []).filter((item) => item.unread_message_count > 0).length;
};
