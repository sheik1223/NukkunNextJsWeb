import { useRouter } from "next/router";
import React, { useEffect } from "react";
import useGetOrderDetails from "../../../api-manage/hooks/react-query/order/useGetOrderDetails";
import useGetTrackOrderData from "../../../api-manage/hooks/react-query/order/useGetTrackOrderData";
import OtherOrder from "./other-order";
import { getGuestId, getToken } from "helper-functions/getToken";
import { useSelector } from "react-redux";
import PushNotificationLayout from "../../PushNotificationLayout";
import { usePusherChannel } from "contexts/pusher-context";

const OrderDetails = ({ configData, id, page, initialData }) => {
  const router = useRouter();
  const guestId = getGuestId();
  const { guestUserInfo } = useSelector((state) => state.guestUserInfo);
  const phone = guestUserInfo?.contact_person_number || router.query?.phone;
  const {
    refetch,
    data,
    isRefetching,
    isLoading: dataIsLoading,
  } = useGetOrderDetails(id, guestId, initialData);
  const { refetch: refetchTrackOrder, data: trackOrderData } =
    useGetTrackOrderData(id, phone, guestId);
  useEffect(() => {
    if (id) {
      refetch();
    }
  }, [id, refetch]);

  useEffect(() => {
    if (!id) return;

    if (getToken() || phone) {
      refetchTrackOrder();
    }
  }, [id, phone, guestId, refetchTrackOrder]);

  const { channel } = usePusherChannel();
  useEffect(() => {
    if (!channel || !id) return;

    const handleNotification = (raw) => {
      const data = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (data?.type === "order_status") refetchTrackOrder();
    };

    channel.bind("notification", handleNotification);
    return () => channel.unbind("notification", handleNotification);
  }, [channel, id, refetchTrackOrder]);

  return (
    <div>
      <PushNotificationLayout
        refetchTrackOrder={refetchTrackOrder}
        pathName="profile"
      >
        <OtherOrder
          configData={configData}
          data={data}
          refetch={refetch}
          id={id}
          dataIsLoading={dataIsLoading}
          page={page}
        />
      </PushNotificationLayout>
    </div>
  );
};

OrderDetails.propTypes = {};

export default OrderDetails;
