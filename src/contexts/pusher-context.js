import { createContext, useContext, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import { useQueryClient } from "react-query";
import { toast } from "react-hot-toast";
import { getPusherClient } from "../libs/pusherNotificationClient";
import { isFirstSight } from "../libs/notificationSeen";
import {
  CustomToast,
  showOrderStatusNotificationToast,
  showChatMessageToast,
} from "../components/NotificationToast";
import RedeemRoundedIcon from "@mui/icons-material/RedeemRounded";
import { devLog } from "../utils/devLog";
import { getCurrentModuleType } from "../helper-functions/getCurrentModuleType";
import { ModuleTypes } from "../helper-functions/moduleTypes";

export const PusherContext = createContext({
  channel: null,
  isConnected: false,
  chatListChannel: null,
});

const parseNotificationData = (raw) => {
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  return raw;
};

export const PusherProvider = (props) => {
  const { children } = props;
  const router = useRouter();
  const queryClient = useQueryClient();
  const userId = useSelector((state) => state.profileInfo?.profileInfo?.id);
  const configData = useSelector((state) => state.configData?.configData);

  const websocketStatus = configData?.websocket_status;
  const websocketUrl = configData?.websocket_url;
  const websocketPort = configData?.websocket_port;
  const websocketKey = configData?.websocket_key;
  const websocketScheme = configData?.websocket_scheme;
  const channelRef = useRef(null);
  const [channel, setChannel] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [chatListChannel, setChatListChannel] = useState(null);

  const isOnInboxPageRef = useRef(false);
  isOnInboxPageRef.current =
    router.pathname === "/profile" && router.query?.page === "inbox";

  useEffect(() => {
    let cancelled = false;
    let cleanupChannel = () => {};

    (async () => {
      const pusherClient = await getPusherClient(configData);
      if (cancelled || !pusherClient || !userId) return;

      const channelName = `private-notifications.customer.${userId}`;
      const subscribedChannel = pusherClient.subscribe(channelName);
      channelRef.current = subscribedChannel;
      setChannel(subscribedChannel);

      subscribedChannel.bind("pusher:subscription_succeeded", () =>
        setIsConnected(true),
      );
      subscribedChannel.bind("pusher:subscription_error", () =>
        setIsConnected(false),
      );

      subscribedChannel.bind("notification", (raw) => {
        const data = parseNotificationData(raw);
        devLog("[notification] pusher:order-notification", data);
        if (!data || !isFirstSight(data.notification_id)) return;

        if (data.type === "message") {
          queryClient.invalidateQueries("get_channel_list");

          if (isOnInboxPageRef.current) return;

          showChatMessageToast({
            senderName:
              data.sender_type === "admin"
                ? "Admin"
                : data.title?.replace(/^Message from /i, ""),
            conversationId: data.conversation_id,
            senderType: data.sender_type,
            router,
          });
          return;
        }

        if (data.type === "referral_code") {
          toast.custom(
            (customToast) => (
              <CustomToast
                toastId={customToast.id}
                title={data?.title}
                description={data?.body}
                icon={<RedeemRoundedIcon sx={{ fontSize: 20 }} />}
              />
            ),
            {
              position: "top-center",
              duration: 5000,
            },
          );
          return;
        }
        if (data.type === "pharmacy_restock") {
          if (getCurrentModuleType() === ModuleTypes.PHARMACY) {
            queryClient.invalidateQueries(["item-Details"]);
            queryClient.invalidateQueries(["restock-requests"]);
          }
          showOrderStatusNotificationToast(data, router);
          return;
        }

        if (data.type === "prescription_offer") {
          queryClient.invalidateQueries(["prescription-request-list"]);
          showOrderStatusNotificationToast(data, router);
          return;
        }

        showOrderStatusNotificationToast(data, router);
      });

      cleanupChannel = () => {
        subscribedChannel.unbind_all();
        pusherClient.unsubscribe(channelName);
        channelRef.current = null;
        setChannel(null);
        setIsConnected(false);
      };
    })();

    return () => {
      cancelled = true;
      cleanupChannel();
    };
  }, [
    userId,
    websocketStatus,
    websocketUrl,
    websocketPort,
    websocketKey,
    websocketScheme,
  ]);

  // private-chat-list.customer disabled - its toast/refetch duties moved
  // into the notification handler above (type: "message" branch).
  // useEffect(() => {
  //   const pusherClient = getPusherClient(configData);
  //   if (!pusherClient || !userId) return;
  //
  //   const channelName = `private-chat-list.customer.${userId}`;
  //   const subscribedChannel = pusherClient.subscribe(channelName);
  //   setChatListChannel(subscribedChannel);
  //
  //   subscribedChannel.bind("chat-list.updated", (raw) => {
  //     const row = parseNotificationData(raw);
  //     devLog("[notification] pusher:chat-list", row);
  //     if (!row) return;
  //
  //     queryClient.invalidateQueries("get_channel_list");
  //
  //     if (row.change !== "message_new") return;
  //     if (String(row.last_message?.sender_id) === String(userId)) return;
  //     if (isOnInboxPageRef.current) return;
  //
  //     const conversationId = String(row.id);
  //     const messageText = row.last_message?.message || "";
  //     if (!isFirstSight(`chat:${conversationId}:${messageText}`)) return;
  //
  //     const otherPartyType =
  //       row.sender_type === "customer" ? row.receiver_type : row.sender_type;
  //     const otherParty =
  //       row.sender_type === "customer" ? row.receiver : row.sender;
  //     const senderName =
  //       otherPartyType === "admin"
  //         ? "Admin"
  //         : otherParty?.f_name
  //         ? `${otherParty.f_name} ${otherParty.l_name || ""}`.trim()
  //         : undefined;
  //
  //     showChatMessageToast({
  //       senderName,
  //       conversationId,
  //       senderType: otherPartyType,
  //       router,
  //     });
  //   });
  //
  //   return () => {
  //     subscribedChannel.unbind_all();
  //     pusherClient.unsubscribe(channelName);
  //     setChatListChannel(null);
  //   };
  // }, [
  //   userId,
  //   websocketStatus,
  //   websocketUrl,
  //   websocketPort,
  //   websocketKey,
  //   websocketScheme,
  // ]);

  return (
    <PusherContext.Provider value={{ channel, isConnected, chatListChannel }}>
      {children}
    </PusherContext.Provider>
  );
};

PusherProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const usePusherChannel = () => useContext(PusherContext);
