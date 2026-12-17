import React, { useEffect, useState } from "react";
import {
  CustomBoxFullWidth,
  CustomStackFullWidth,
} from "styled-components/CustomStyles.style";
import ChatSideBar from "./ChatSideBar";
import ChatView, { ChatViewShimmer } from "./ChatView";
import { alpha, Stack } from "@mui/material";
import EmptyView from "./EmptyView";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useRouter } from "next/router";
import { useTheme } from "@mui/material/styles";
import ConversationInfoTop from "./ConversationInfoTop";
import { useGetChannelList } from "api-manage/hooks/react-query/chat/useGetChannelLists";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { useGetConversation } from "api-manage/hooks/react-query/chat/useGetConversation";
import { useStoreMessage } from "api-manage/hooks/react-query/chat/useStoreMessage";
import { useSearchList } from "api-manage/hooks/react-query/chat/useSearch";
import PushNotificationLayout from "../PushNotificationLayout";
import { useChatConversationChannel } from "api-manage/hooks/custom-hooks/useChatConversationChannel";
import { usePusherChannel } from "contexts/pusher-context";
import { useSelector } from "react-redux";

const Chatting = ({ configData }) => {
  const theme = useTheme();
  const [page_limit, setPageLimit] = useState(10);
  const [offset, setOffset] = useState(1);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [channelId, setChannelId] = useState(null);
  const [channelList, setChannelList] = useState([]);
  const [messagesData, setMessagesData] = useState([]);
  const [apiFor, setApiFor] = useState("conversation_id");
  const [chatStoreId, setChatStoreId] = useState();
  const [receiverType, setReceiverType] = useState();
  const [receiverName, setReceiverName] = useState();
  const [receiverId, setReceiverId] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [receiver, setReceiver] = useState();
  const [receiverImage, setReceiverImage] = useState();
  const [userType, setUserType] = useState("");
  const [resetState, setResetState] = useState(false);
  const [isConversationLoading, setIsConversationLoading] = useState(false);
  const mdUp = useMediaQuery((theme) => theme.breakpoints.up("md"));
  const mdDown = useMediaQuery((theme) => theme.breakpoints.down("md"));
  const router = useRouter();
  const {
    id,
    type,
    routeName,
    storeId,
    conversationId,
    chatFrom,
    deliveryman_name,
    deliveryManData_image,
    text,
    orderId,
  } = router.query;
  const [deliveryInfo, setDeliveryInfo] = useState({});
  //const { configData } = useSelector((state) => state.configDataSettings);
  const [scrollBottom, setScrollBottom] = useState(true);

  useEffect(() => {
    setDeliveryInfo({
      name: deliveryman_name,
      image: deliveryManData_image,
    });
  }, [deliveryman_name]);

  const handleCloseSidebar = () => {
    setIsSidebarOpen(false);
  };
  const handleToggleSidebar = () => {
    setIsSidebarOpen((prevState) => !prevState);
  };

  const toChannelArray = (res) =>
    Array.isArray(res) ? res : res?.conversations ?? res?.data ?? [];

  const [channelListLoaded, setChannelListLoaded] = useState(false);
  const handleChatListOnSuccess = (res) => {
    setChannelList(toChannelArray(res));
    setChannelListLoaded(true);
  };
  const {
    refetch: refetchChannelList,
    isFetched,
    isLoading: channelListLoading,
  } = useGetChannelList(handleChatListOnSuccess);
  const channelLoading = channelListLoading || !channelListLoaded;

  const {
    data,
    isSuccess,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isError: isConversationError,
    refetch,
    isRefetching: conversationDataRefetching,
    hasPreviousPage,
  } = useGetConversation({
    channelId,
    apiFor,
    page_limit,
    offset,
    storeId: chatStoreId,
  });

  // from notification

  useEffect(() => {
    if (type) {
      setReceiverType(type);
    }
    if (conversationId) {
      setChannelId(conversationId);
      setScrollBottom(true);
      const tempReceiver =
        channelList?.length !== 0 &&
        channelList.filter((item) => item.id == conversationId);
      setReceiver(tempReceiver[0]);
      setIsSidebarOpen(false);
      setResetState(true);
    }
    if (type === "admin") {
      setReceiverId(conversationId);
    } else {
      setReceiverId(null);
    }
  }, [conversationId, channelList, type]);

  //from pages
  useEffect(() => {
    if (id && routeName && type) {
      const matched =
        channelList?.length !== 0 &&
        channelList.filter((item) => {
          if (type === "vendor") {
            return item?.receiver?.id == id;
          } else if (type === "delivery_man") {
            return item?.sender?.deliveryman_id == id;
          }
        });
      const tempReceiver = matched && matched[0];
      setReceiver(tempReceiver);
      setReceiverImage(tempReceiver?.receiver?.image_full_url);

      if (tempReceiver) {
        setChannelId(tempReceiver.id);
        setReceiverId(null);
        setApiFor("conversation_id");
        setChatStoreId(undefined);
      } else {
        setChannelId(id);
        setReceiverId(id);
        setApiFor(routeName);
        setChatStoreId(storeId);
      }

      setReceiverType(type);
      setIsSidebarOpen(false);
      if (type !== "admin") {
        setUserType(type);
      }
      setResetState(true);

      if (channelListLoaded) {
        const {
          id: _id,
          routeName: _routeName,
          storeId: _storeId,
          chatFrom: _chatFrom,
          ...remainingQuery
        } = router.query;
        router.replace(
          { pathname: router.pathname, query: remainingQuery },
          undefined,
          {
            shallow: true,
          },
        );
      }
    }
  }, [
    id,
    type,
    routeName,
    storeId,
    chatFrom,
    channelList,
    deliveryManData_image,
    channelListLoaded,
  ]);

  useEffect(() => {
    if (channelId) {
      setMessagesData([]);
      setIsConversationLoading(true);
      refetch().finally(() => {
        setIsConversationLoading(false);
        refetchChannelList();
      });
    }
  }, [channelId]);

  useEffect(() => {
    setMessagesData([data]);
  }, [data]);

  // channelId is a real conversation id only when apiFor === "conversation_id";
  // otherwise fall back to the id from the loaded conversation payload.
  const realConversationId =
    apiFor === "conversation_id" && channelId && channelId !== "admin"
      ? channelId
      : messagesData?.[0]?.pages?.[0]?.conversation?.id;

  const authUserId = useSelector((state) => state.profileInfo?.profileInfo?.id);
  const handleIncomingChatMessage = (frame) => {
    // The sender's own message is already reflected via the POST's
    // onSuccess refetch - re-refetching here is harmless but redundant,
    // so skip it when this frame is our own just-sent message.
    if (String(frame?.message?.sender_id) === String(authUserId)) return;
    refetch();
    refetchChannelList();
  };
  useChatConversationChannel(realConversationId, handleIncomingChatMessage);

  // Inbox-wide feed (independent of which conversation is open) - keeps the
  // sidebar's unread badges/previews/ordering live for every conversation,
  // not just the currently active one. Binds onto the already-subscribed
  // app-wide channel from PusherProvider (which also toasts on other pages)
  // instead of opening a second subscription to the same channel.
  const { chatListChannel } = usePusherChannel();
  useEffect(() => {
    if (!chatListChannel) return;

    const handleChatListUpdate = (raw) => {
      let row = raw;
      if (typeof raw === "string") {
        try {
          row = JSON.parse(raw);
        } catch {
          return;
        }
      }
      setChannelList((prev) => {
        const rest = (prev ?? []).filter((item) => item.id !== row.id);
        return [row, ...rest];
      });
    };

    chatListChannel.bind("chat-list.updated", handleChatListUpdate);
    return () =>
      chatListChannel.unbind("chat-list.updated", handleChatListUpdate);
  }, [chatListChannel]);

  const handleChannelOnClick = (value) => {
    setReceiverId(null);
    setChatStoreId(undefined);
    refetchChannelList();
    if (value.receiver_type === "admin") {
      setApiFor("admin_id");
      setChannelId("admin");
      setScrollBottom(true);
      setReceiverType(value.receiver_type);
      // setReceiverName(configData.business_name);
      setReceiverImage(value?.receiver?.image_full_url);
      setReceiver(value);
      setIsSidebarOpen(false);
    } else {
      setApiFor("conversation_id");
      setChannelId(value.id);
      setScrollBottom(true);
      setReceiverType(value.receiver_type);
      setReceiverName(value.receiver.f_name);
      setReceiverImage(value?.receiver?.image_full_url);
      setReceiver(value);
      setIsSidebarOpen(false);
    }
    setDeliveryInfo(null);
    mdDown && setIsSidebarOpen(false);
    setResetState(true);

    // Keep the URL in sync with the selected conversation.
    const {
      id: _id,
      routeName: _routeName,
      conversationId: _conversationId,
      ...restQuery
    } = router.query;
    // Admin excluded from conversationId: it would clobber the "admin" sentinel below.
    router.replace(
      {
        pathname: router.pathname,
        query:
          value.receiver_type === "admin"
            ? { ...restQuery, type: "admin" }
            : {
                ...restQuery,
                conversationId: value.id,
                type: value.receiver_type,
                chatFrom: "true",
              },
      },
      undefined,
      { shallow: true },
    );
  };

  useEffect(() => {
    refetchChannelList().then();
  }, []);

  const { mutate: storeMessageByMutate, isLoading: isLoadingMessageSend } =
    useStoreMessage();
  const handleChatMessageSend = (values) => {
    let newValues = {
      receiver_type: receiverType,
      id: channelId,
      receiverId,
      storeId: chatStoreId,
      ...values,
    };
    const handleSuccess = async (res) => {
      await refetch();
      await refetchChannelList();
    };

    storeMessageByMutate(newValues, {
      onSuccess: handleSuccess,
      onError: onErrorResponse,
    });
  };

  useEffect(() => {
    if (type === "admin" && text && channelId && orderId) {
      handleChatMessageSend({ text: text, file: [], order_id: orderId });
      const { pathname, query } = router;

      const updatedQuery = { ...query, text: "" };
      router.replace({ pathname, query: updatedQuery }, undefined, {
        shallow: true,
      });
    }
  }, [type, text, channelId, orderId]);

  const handleSearchFetchOnSuccess = (res) => {
    if (res) {
      setChannelList(toChannelArray(res));
    }
  };
  const {
    isLoading,
    isRefetching: isRefetchingForSearch,
    refetch: searchRefetch,
  } = useSearchList(searchValue, handleSearchFetchOnSuccess);
  const searchSubmitHandler = (e) => {
    e.preventDefault();
    if (searchValue) {
      try {
        searchRefetch().then();
      } catch (err) {}
    }
  };

  const handleSearch = (values) => {
    setSearchValue(values);
  };
  const handleReset = () => {
    setSearchValue("");
    refetchChannelList().then();
  };
  const handleScroll = (e) => {
    if (e.currentTarget.scrollTop === 0 && hasNextPage && !isFetchingNextPage) {
      // ChatView stays mounted while the older page loads and restores the
      // scroll anchor itself, so the box keeps its height and position.
      fetchNextPage().then();
      setScrollBottom(false);
    }
  };

  const ChatImageUrl = () => {
    if (receiver?.receiver_type === "vendor") {
      return receiver?.receiver?.image_full_url;
    } else if (receiver?.receiver_type === "delivery_man") {
      return receiver?.receiver?.image_full_url;
    } else return configData?.logo_full_url;
  };
  const userImage =
    receiverType === "admin"
      ? configData?.logo_full_url
      : deliveryInfo?.image_full_url
      ? deliveryInfo?.image_full_url
      : receiverImage
      ? receiverImage
      : deliveryManData_image;

  return (
    <PushNotificationLayout
      refetch={refetch}
      refetchChannelList={refetchChannelList}
      pathName="chat"
    >
      <CustomBoxFullWidth p={{ xs: "0px", md: "16px" }}>
        <CustomStackFullWidth spacing={1} direction="row">
          {mdDown ? (
            <>
              {isSidebarOpen && (
                <Stack width="100%">
                  <ChatSideBar
                    onClose={handleCloseSidebar}
                    handleToggleSidebar={handleToggleSidebar}
                    open={isSidebarOpen}
                    handleChannelOnClick={handleChannelOnClick}
                    isFetched={isFetched}
                    channelList={channelList}
                    searchValue={searchValue}
                    setSearchValue={setSearchValue}
                    handleSearch={handleSearch}
                    // isLoading={isLoading}
                    handleReset={handleReset}
                    searchSubmitHandler={searchSubmitHandler}
                    channelLoading={channelLoading}
                    selectedId={receiver?.id}
                    chatFrom={chatFrom}
                    setIsSidebarOpen={setIsSidebarOpen}
                    userType={userType}
                    setUserType={setUserType}
                    setChannelId={setChannelId}
                    configData={configData}
                    setResetState={setResetState}
                  />
                </Stack>
              )}
            </>
          ) : (
            <ChatSideBar
              onClose={handleCloseSidebar}
              handleToggleSidebar={handleToggleSidebar}
              open={isSidebarOpen}
              handleChannelOnClick={handleChannelOnClick}
              isFetched={isFetched}
              channelList={channelList}
              searchValue={searchValue}
              setSearchValue={setSearchValue}
              handleSearch={handleSearch}
              // isLoading={isLoading}
              handleReset={handleReset}
              searchSubmitHandler={searchSubmitHandler}
              channelLoading={channelLoading}
              selectedId={receiver?.id}
              chatFrom={chatFrom}
              setIsSidebarOpen={setIsSidebarOpen}
              userType={userType}
              setUserType={setUserType}
              setChannelId={setChannelId}
              configData={configData}
              setResetState={setResetState}
            />
          )}

          {(!mdDown || !isSidebarOpen) && (
            <Stack
              width="100%"
              backgroundColor={alpha(theme.palette.background.default, 0.6)}
              borderRadius={mdDown ? "10px" : "0px 10px 10px 0px"}
              sx={{
                borderLeft: mdDown
                  ? "none"
                  : `1px solid ${theme.palette.neutral[200]}`,
              }}
            >
              {!isSidebarOpen && resetState && (
                <ConversationInfoTop
                  receiver={receiver}
                  mdUp={mdUp}
                  handleToggleSidebar={handleToggleSidebar}
                  ChatImageUrl={ChatImageUrl}
                  userImage={userImage}
                  theme={theme}
                  deliveryman_name={deliveryInfo?.name}
                  deliveryManImage={deliveryInfo?.image}
                  deliveryUrl={
                    type === "vendor"
                      ? configData?.base_urls?.store_image_url
                      : configData?.base_urls?.delivery_man_image_url
                  }
                  receiverType={receiverType}
                  adminUser={configData?.business_name}
                />
              )}

              {/* Tied to the query state, not only the manual loading flag, which
                  turns off before the new conversation's data has arrived and
                  left the panel blank while switching conversations. */}
              {channelId &&
                !isSidebarOpen &&
                !isConversationError &&
                (isConversationLoading || !messagesData?.[0]) && (
                <ChatViewShimmer
                  userType={userType}
                  channelId={channelId}
                  orderId={orderId}
                />
              )}

              {channelId &&
                !isConversationLoading &&
                messagesData?.[0] &&
                !isSidebarOpen && (
                  <ChatView
                    conversationData={messagesData?.[0]?.pages}
                    handleChatMessageSend={handleChatMessageSend}
                    channelList={channelList}
                    handleScroll={handleScroll}
                    scrollBottom={scrollBottom}
                    isFetchingNextPage={isFetchingNextPage}
                    receiverType={receiverType}
                    isLoadingMessageSend={isLoadingMessageSend}
                    userType={userType}
                    channelId={channelId}
                    orderId={orderId}
                  />
                )}

              {!channelId && !mdDown && <EmptyView />}
            </Stack>
          )}
        </CustomStackFullWidth>
      </CustomBoxFullWidth>
    </PushNotificationLayout>
  );
};
export default Chatting;
