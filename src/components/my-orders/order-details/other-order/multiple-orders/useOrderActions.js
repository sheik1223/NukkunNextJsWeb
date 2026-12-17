import { useState } from "react";
import { useRouter } from "next/router";
import useDownloadServiceInvoice from "components/home/module-wise-components/service/service-api-manage/hooks/react-query/booking/useDownloadServiceInvoice";
import useIsLoggedIn from "hooks/useIsLoggedIn";
import { canViewDetails, isCancelable } from "./multipleOrders";

const useOrderActions = ({ isBooking, rootBookingId, onOpened, canCancelSeries }) => {
  const router = useRouter();
  const isLoggedIn = useIsLoggedIn();
  const [orderToCancel, setOrderToCancel] = useState(null);
  const { mutate: downloadInvoice, isLoading: isDownloading } =
    useDownloadServiceInvoice();

  const openOrder = (item) => {
    router.push({
      pathname: "/profile",
      query: {
        page: "my-orders",
        orderId: item.id,
        parentBookingId: rootBookingId,
        ...(router.query.orderTabModule
          ? { orderTabModule: router.query.orderTabModule }
          : {}),
      },
    });
    onOpened?.();
  };

  const downloadOrderInvoice = (item) => {
    if (isDownloading) return;
    downloadInvoice(item.id);
  };

  const viewAction = {
    key: "view",
    label: "View Details",
    icon: "fi-rr-eye",
    isVisible: (item) => canViewDetails(item),
    onSelect: openOrder,
  };

  const cancelActions = [
    {
      key: "cancel",
      label: "Cancel",
      icon: "fi-rr-trash",
      color: "error.main",
      isVisible: (item) =>
        isLoggedIn &&
        isCancelable(item) &&
        (canCancelSeries === null || canCancelSeries === undefined
          ? true
          : canCancelSeries),
      onSelect: setOrderToCancel,
    },
    viewAction,
  ];

  const completedActions = isBooking
    ? [
        {
          key: "download",
          label: "Download Invoice",
          icon: "fi-rr-download",
          onSelect: downloadOrderInvoice,
        },
        viewAction,
      ]
    : [viewAction];

  const actionsByTone = {
    ongoing: [viewAction],
    next: cancelActions,
    following: cancelActions,
    completed: completedActions,
    canceled: [viewAction],
  };

  return {
    openOrder,
    actionsByTone,
    orderToCancel,
    closeCancelDialog: () => setOrderToCancel(null),
  };
};

export default useOrderActions;
