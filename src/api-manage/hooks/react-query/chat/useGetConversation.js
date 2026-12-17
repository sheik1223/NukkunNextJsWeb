import { useInfiniteQuery, useQuery } from "react-query";

import { get_conversations_api } from "../../../ApiRoutes";
import MainApi from "../../../MainApi";
import { onErrorResponse } from "../../../api-error-response/ErrorResponses";
import { getApiCollection } from "../../../getApiContent";

const getData = async (params, pageParam) => {
  const { channelId, apiFor, page_limit, offset, storeId } = params;
  // store chats are fetched by store_id; channelId stays the vendor id used for sending
  const targetId = apiFor === "store_id" && storeId ? storeId : channelId;

  const { data } = await MainApi.get(
    `${get_conversations_api}?${apiFor}=${
      targetId === "admin" ? 0 : targetId
    }&offset=${pageParam}&limit=${page_limit}`
  );
  return getApiCollection(data, "messages");
};
export const useGetConversation = (params) => {
  return useInfiniteQuery(
    ["get_conversation", params.channelId, params.apiFor, params.storeId],
    ({ pageParam = params.offset }) => getData(params, pageParam),
    {
      getNextPageParam: (lastPage, allPages) => {
        const nextPage = allPages.length + 1;
        return lastPage?.messages?.length > 0 ? nextPage : undefined;
      },
      enabled: false,
      onError: onErrorResponse,
    }
  );
};
