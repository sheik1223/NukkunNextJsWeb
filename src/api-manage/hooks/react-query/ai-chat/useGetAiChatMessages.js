import { useInfiniteQuery } from "react-query";

import { getGuestId } from "../../../../helper-functions/getToken";
import { ai_chat_messages_api } from "../../../ApiRoutes";
import MainApi from "../../../MainApi";
import { onErrorResponse } from "../../../api-error-response/ErrorResponses";
import { getApiContent } from "../../../getApiContent";

const fetchAiChatMessages = async ({ conversationId, offset, limit }) => {
  const { data } = await MainApi.get(ai_chat_messages_api, {
    params: {
      conversation_id: conversationId,
      offset,
      limit,
      guest_id: getGuestId(),
    },
  });
  return getApiContent(data);
};

const fetchNewestAiChatMessages = async (params) => {
  const page = await fetchAiChatMessages(params);
  const lastPage = Number(page?.pagination?.last_page);
  return lastPage >= 1 && lastPage !== params.offset
    ? fetchAiChatMessages({ ...params, offset: lastPage })
    : page;
};

const useGetAiChatMessages = ({
  conversationId,
  enabled = true,
  limit = 10,
  messagesCount = 0,
}) => {
  const initialOffset = Math.max(
    1,
    Math.ceil(Number(messagesCount || 0) / limit) || 1
  );

  return useInfiniteQuery(
    ["ai-chat-messages", conversationId],
    ({ pageParam }) =>
      pageParam == null
        ? fetchNewestAiChatMessages({
            conversationId,
            offset: initialOffset,
            limit,
          })
        : fetchAiChatMessages({ conversationId, offset: pageParam, limit }),
    {
      enabled: enabled && Boolean(conversationId),
      onError: onErrorResponse,
      refetchOnWindowFocus: false,
      getPreviousPageParam: (firstPage) => {
        const currentPage = Number(
          firstPage?.pagination?.current_page ?? firstPage?.offset
        );
        return currentPage > 1 ? currentPage - 1 : undefined;
      },
      getNextPageParam: (lastPage) => {
        const { current_page, last_page } = lastPage?.pagination ?? {};
        return current_page < last_page ? current_page + 1 : undefined;
      },
    }
  );
};

export default useGetAiChatMessages;
