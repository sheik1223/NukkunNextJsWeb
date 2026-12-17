import React, { useEffect, useState } from "react";
import "firebase/messaging";
import { useQueryClient } from "react-query";
import { fetchToken, subscribeToMessages } from "../firebase";
import { isFirstSight } from "../libs/notificationSeen";
import { toast } from "react-hot-toast";
import { useRouter } from "next/router";
import { useStoreFcm } from "api-manage/hooks/react-query/push-notifications/usePushNotification";
import RedeemRoundedIcon from "@mui/icons-material/RedeemRounded";
import {
  CustomToast,
  showOrderStatusNotificationToast,
  showChatMessageToast,
} from "./NotificationToast";
import { devLog } from "../utils/devLog";
import { getCurrentModuleType } from "../helper-functions/getCurrentModuleType";
import { ModuleTypes } from "../helper-functions/moduleTypes";

const PushNotificationLayout = ({
  children,
  refetch,
  refetchChannelList,
  pathName,
  refetchTrackOrder,
}) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [notification, setNotification] = useState(null);
  const [userToken, setUserToken] = useState(null);
  const [isTokenFound, setTokenFound] = useState(false);
  const [fcmToken, setFcmToken] = useState("");
  useEffect(() => {
    handleFetchToken();
  }, []);

  const handleFetchToken = async () => {
    await fetchToken(setTokenFound, setFcmToken);
  };

  useEffect(() => {
    if (typeof window !== undefined) {
      setUserToken(localStorage.getItem("token"));
      //userToken = window.localStorage.getItem('token')
    }
  }, [userToken]);

  //const userToken=localStorage.getItem("token")
  const { mutate } = useStoreFcm();

  useEffect(() => {
    if (userToken) {
      mutate(fcmToken);
    }
  }, [fcmToken]);

  useEffect(() => {
    let unsubscribe;
    subscribeToMessages((payload) => {
      devLog("[notification] firebase", payload.data);
      if (!isFirstSight(payload.data?.notification_id)) return;
      setNotification(payload.data);
    })
      .then((fn) => {
        unsubscribe = fn;
      })
      .catch((err) => toast(err));
    return () => unsubscribe?.();
  }, []);

  // A message the service worker received while this page was in the
  // background: reload what the page shows, as for a foreground message.
  const refetchOnBackgroundRef = React.useRef(null);
  refetchOnBackgroundRef.current = pathName === "profile" ? refetchTrackOrder : null;
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.serviceWorker) return;
    const onWorkerMessage = (event) => {
      if (event.data?.source !== "fcm-background") return;
      const type = event.data.data?.type;
      if (["message", "referral_code", "pharmacy_restock"].includes(type)) return;
      refetchOnBackgroundRef.current?.();
    };
    navigator.serviceWorker.addEventListener("message", onWorkerMessage);
    return () =>
      navigator.serviceWorker.removeEventListener("message", onWorkerMessage);
  }, []);

  useEffect(() => {
    if (notification) {
      if (pathName === "chat" && notification.type === "message") {
        refetch();
        refetchChannelList?.();
        queryClient.invalidateQueries("get_channel_list");
      } else if (notification.type === "message") {
        queryClient.invalidateQueries("get_channel_list");
        const strippedName = notification.title?.replace(
          /^Message from /i,
          "",
        );
        showChatMessageToast({
          senderName:
            notification.sender_type === "admin" ? "Admin" : strippedName,
          conversationId: String(notification.conversation_id),
          senderType: notification.sender_type,
          router,
        });
      } else if (notification.type === "pharmacy_restock") {
        if (getCurrentModuleType() === ModuleTypes.PHARMACY) {
          queryClient.invalidateQueries(["item-Details"]);
          queryClient.invalidateQueries(["restock-requests"]);
          if (pathName === "product" && router.pathname === "/product/[id]") {
            refetch?.();
          }
        }
        showOrderStatusNotificationToast(notification, router);
      } else if (notification.type === "prescription_offer") {
        queryClient.invalidateQueries(["prescription-request-list"]);
        showOrderStatusNotificationToast(notification, router);
      } else if (notification.type === "referral_code") {
        toast.custom(
          (customToast) => (
            <CustomToast
              toastId={customToast.id}
              title={notification?.title}
              description={notification?.body}
              icon={<RedeemRoundedIcon sx={{ fontSize: 20 }} />}
            />
          ),
          {
            position: "top-center",
            duration: 5000,
          }
        );
      } else {
        if (pathName === "profile") {
          refetchTrackOrder?.();
        }
        showOrderStatusNotificationToast(notification, router);
      }
    }
  }, [notification]);

  return <>{children}</>;
};

export default PushNotificationLayout;

// title="Someone just used  your code !"
//   description="Be prepare to receive when they complete there first purchase"
//   icon={<CongratulationsIcon />}
//   position="top-right"
