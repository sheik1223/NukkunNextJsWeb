import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { getPusherClient } from "../../../libs/pusherNotificationClient";
import { devLog } from "../../../utils/devLog";

export const useChatConversationChannel = (conversationId, onMessage) => {
  const configData = useSelector((state) => state.configData?.configData);
  const websocketStatus = configData?.websocket_status;
  const websocketUrl = configData?.websocket_url;
  const websocketPort = configData?.websocket_port;
  const websocketKey = configData?.websocket_key;
  const websocketScheme = configData?.websocket_scheme;
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  useEffect(() => {
    let cancelled = false;
    let cleanupListeners = () => {};

    (async () => {
      const pusherClient = await getPusherClient(configData);
      if (cancelled || !pusherClient || !conversationId) return;

      const channelName = `private-conversation.${conversationId}`;
      let subscribedChannel = null;

      const handleMessage = (raw) => {
        let data = raw;
        if (typeof raw === "string") {
          try {
            data = JSON.parse(raw);
          } catch {
            return;
          }
        }
        devLog("[notification] pusher:conversation", data);
        onMessageRef.current?.(data);
      };

      const subscribe = () => {
        if (subscribedChannel) return;
        subscribedChannel = pusherClient.subscribe(channelName);
        subscribedChannel.bind("message.sent", handleMessage);
      };
      const unsubscribe = () => {
        if (!subscribedChannel) return;
        subscribedChannel.unbind_all();
        pusherClient.unsubscribe(channelName);
        subscribedChannel = null;
      };

      const handleVisibilityChange = () => {
        if (document.visibilityState === "visible") subscribe();
        else unsubscribe();
      };

      if (document.visibilityState === "visible") subscribe();
      document.addEventListener("visibilitychange", handleVisibilityChange);

      cleanupListeners = () => {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        unsubscribe();
      };
    })();

    return () => {
      cancelled = true;
      cleanupListeners();
    };
  }, [
    conversationId,
    websocketStatus,
    websocketUrl,
    websocketPort,
    websocketKey,
    websocketScheme,
  ]);
};
