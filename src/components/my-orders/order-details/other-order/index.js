import { useTheme } from "@emotion/react";
import { Box, Button, Skeleton, Stack, Typography, useMediaQuery } from "@mui/material";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import useBookingRelation from "api-manage/hooks/custom-hooks/useBookingRelation";
import { useUpdatePaymentMethod } from "api-manage/hooks/react-query/payment-method/useUpdatePaymentMethod";
import { useStoreRefundRequest } from "api-manage/hooks/react-query/refund-request/useStoreRefundRequest";
import { useGetFailedPayment } from "api-manage/hooks/react-query/useGetFailedPayment";
import { getGuestId, getToken } from "helper-functions/getToken";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  CustomPaperBigCard,
  CustomStackFullWidth,
} from "styled-components/CustomStyles.style";
import { cod_exceeds_message } from "utils/toasterMessages";
import useGetTrackOrderData from "../../../../api-manage/hooks/react-query/order/useGetTrackOrderData";
import useGetStoreDetails from "../../../../api-manage/hooks/react-query/store/useGetStoreDetails";
import NoDeliveryManImage from "../../../NoDeliveryManImage";
import TrackParcelOrderDrawer from "../../../home/module-wise-components/parcel/TrackParcelOrderDrawer";
import TrackOrder from "../../../track-order";
import TopDetails from "../TopDetails";
import {
  orderDetailsMenuData,
  orderDetailsMenuDataForBooking,
  orderDetailsMenuDataForParcel,
  orderDetailsMenuDataTakeAway,
} from "../orderDetailsMenuData";
import DeliveryManInfo from "./DeliveryManInfo";
import OrderSummery from "./OrderSummery";
import RefundModal from "./RefundModal";
import StoreDetails from "./StoreDetails";
import CustomOrderScheduleModal from "./custom-order-schedule/CustomOrderScheduleModal";
import { getCustomOrderSchedule } from "./custom-order-schedule/customOrderSchedule";
import MultipleOrdersSheet from "./multiple-orders/MultipleOrdersSheet";
import { getMultipleOrders } from "./multiple-orders/multipleOrders";
import TrackOrderSheet from "./track-order/TrackOrderSheet";
import { getTrackSteps } from "./track-order/trackOrderSteps";


const OtherOrder = (props) => {
  const { configData, data, refetch, id, dataIsLoading, page, isBooking } = props;
  const [openModal, setOpenModal] = useState(false);
  const [currentTab, setCurrentTab] = useState(
    isBooking
      ? orderDetailsMenuDataForBooking[0]?.name
      : orderDetailsMenuData[0]?.name
  );
  const [sideDrawerOpen, setSideDrawerOpen] = useState(false);
  const [trackSheetOpen, setTrackSheetOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [multipleOrdersOpen, setMultipleOrdersOpen] = useState(false);
  const [openPaymentMethod, setOpenPaymentMethod] = useState(false);
  const router = useRouter();
  const { tab } = router.query;
  const { t } = useTranslation();
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));
  const guestId = getGuestId();
  const { guestUserInfo } = useSelector((state) => state.guestUserInfo);
  const phone = guestUserInfo?.contact_person_number || router.query?.phone;
  const [paymentFailedData, setPaymentFailedData] = useState(null);
  const { mutate: paymentMethodUpdateMutation, isLoading: repayOrderLoading } =
    useUpdatePaymentMethod();
  const {
    refetch: refetchTrackOrder,
    data: trackOrderData,
    isLoading: trackDataIsLoading,
    isFetching: trackDataIsFetching,
  } = useGetTrackOrderData(id, phone, guestId, undefined, undefined, {
    enabled: Boolean(id) && !isBooking,
    refetchInterval: (data) => {
      if (!trackSheetOpen && currentTab !== "track-order") return false;
      if (!data?.delivery_man) return false;
      return data?.order_status !== "delivered" &&
        data?.order_status !== "canceled"
        ? 10000
        : false;
    },
    refetchIntervalInBackground: false,
  });
  const { data: providerStoreDetails, refetch: refetchProviderDetails } =
    useGetStoreDetails(data?.provider?.id);
  const { isParentRepeatBooking, isSubBooking } = useBookingRelation({
    isBooking,
    data,
  });
  const trackSteps = trackSheetOpen
    ? getTrackSteps({
        isBooking,
        trackOrderData,
        booking: data,
        isParentRepeatBooking,
      })
    : [];
  const isChildOrder = !isBooking && Boolean(trackOrderData?.parent_order_id);
  const seriesRootId =
    !isBooking && !isChildOrder && trackOrderData?.repeat_type
      ? trackOrderData?.id
      : null;
  const repeatLogData = seriesRootId ? trackOrderData?.repeat_log : null;
  const multipleOrders = getMultipleOrders({
    isBooking,
    booking: data,
    repeatLog: repeatLogData,
  });
  const customOrderSchedule = getCustomOrderSchedule({
    isBooking,
    booking: data,
    orderModuleType: trackOrderData?.module_type,
    multipleOrders,
  });
  const rootBookingId = isBooking
    ? data?.parent_booking_id ?? data?.id
    : trackOrderData?.parent_order_id ?? trackOrderData?.id;
  const isMultipleOrder =
    Boolean(multipleOrders) || isSubBooking || data?.booking_type === "repeat";
  useEffect(() => {
    if (isBooking && data?.provider?.id) {
      refetchProviderDetails();
    }
  }, [isBooking, data?.provider?.id, refetchProviderDetails]);
  const { refetch: refetchFailedPayment, data: failPayment } = useGetFailedPayment(
    trackOrderData?.id,
    (res) => {
      if (res) {
        setPaymentFailedData?.(res);
      }
    }
  );
  useEffect(() => {
    if (trackOrderData?.id) {
      refetchFailedPayment();
    }
  }, [trackOrderData?.id]);
  useEffect(() => {
    if (!id || isBooking) return;

    if (getToken() || phone) {
      refetchTrackOrder();
    }
  }, [id, phone, guestId, isBooking, refetchTrackOrder]);

  const { mutate, isLoading: refundIsLoading } = useStoreRefundRequest();
  const formSubmitHandler = (values) => {
    const tempValue = { ...values, id };
    const onSuccessHandler = async (resData) => {
      if (resData) {
        if (isBooking) {
          await refetch();
        } else {
          await refetchTrackOrder();
        }
        toast.success(resData.message);
        setOpenModal(false);
      }

      // router.push('/')
    };
    mutate(tempValue, {
      onSuccess: onSuccessHandler,
      onError: onErrorResponse,
    });
  };
  const handleTab = (item) => {
    if (item.name === "track-order") {
      if (trackOrderData?.module_type === "parcel") {
        setSideDrawerOpen(true);
      } else {
        setCurrentTab(item?.name);
      }
    } else {
      setCurrentTab(item?.name);
    }
  };
  useEffect(() => {
    if (tab) {
      setCurrentTab(tab);
    }
  }, [tab]);
  const handlePayment = () => {
    const handleSuccess = (response) => {
      toast.success(response.message);
      if (!isBooking) {
        refetchTrackOrder();
      }
      refetch();
      //setOpenPaymentMethod(false);
    };

    const formData = {
      order_id: trackOrderData?.id,
      _method: "put",
    };
    if (paymentFailedData?.maximum_cod_order_amount > trackOrderData?.order_amount) {
      paymentMethodUpdateMutation(formData, {
        onSuccess: handleSuccess,
        onError: onErrorResponse,
      });
    } else {
      toast.error(cod_exceeds_message);
    }
  };
  const activeTabPanel = () => {
    switch (currentTab) {
      case "order-summary":
        return (
          <OrderSummery
            trackOrderData={trackOrderData}
            refetchTrackOrder={refetchTrackOrder}
            configData={configData}
            t={t}
            data={data}
            isLoading={trackDataIsLoading}
            dataIsLoading={dataIsLoading}
            openPaymentMethod={openPaymentMethod}
            setOpenPaymentMethod={setOpenPaymentMethod}
            handlePayment={handlePayment}
            repayOrderLoading={repayOrderLoading}
            id={id}
            refetchOrderDetails={refetch}
            setOpenModal={setOpenModal}
            onTrackOrder={
              trackOrderData?.module_type === "pharmacy" && seriesRootId
                ? undefined
                : () =>
                    trackOrderData?.module_type === "parcel"
                      ? setSideDrawerOpen(true)
                      : setTrackSheetOpen(true)
            }
            onSeeCustomSchedule={() => setScheduleModalOpen(true)}
            hasCustomSchedule={Boolean(customOrderSchedule)}
            multipleOrders={multipleOrders}
            rootBookingId={rootBookingId}
            onSeeAllOrders={() => setMultipleOrdersOpen(true)}
          />
        );
        break;
      case "booking-summary":
        return (
          <OrderSummery
            trackOrderData={trackOrderData}
            refetchTrackOrder={isBooking ? refetch : refetchTrackOrder}
            configData={configData}
            t={t}
            data={data}
            isLoading={trackDataIsLoading}
            dataIsLoading={dataIsLoading}
            openPaymentMethod={openPaymentMethod}
            setOpenPaymentMethod={setOpenPaymentMethod}
            handlePayment={handlePayment}
            repayOrderLoading={repayOrderLoading}
            id={id}
            refetchOrderDetails={refetch}
            setOpenModal={setOpenModal}
            isBooking={isBooking}
            onTrackOrder={
              isParentRepeatBooking ? undefined : () => setTrackSheetOpen(true)
            }
            onSeeCustomSchedule={() => setScheduleModalOpen(true)}
            hasCustomSchedule={Boolean(customOrderSchedule)}
            providerAddress={providerStoreDetails?.address}
            providerStoreData={providerStoreDetails ?? data?.provider}
            multipleOrders={multipleOrders}
            rootBookingId={rootBookingId}
            onSeeAllOrders={() => setMultipleOrdersOpen(true)}
          />
        );
        break;
      case "seller-info":
        return (
          <>
            {data && data.module_type !== "parcel" && (
              <StoreDetails
                storeData={trackOrderData?.store}
                configData={configData}
                t={t}
              />
            )}
          </>
        );
        break;
      case "delivery-man-info":
        if (trackOrderData?.order_type === "take_away") return null;
        return (
          <>
            {trackOrderData?.delivery_man ? (
              <DeliveryManInfo
                deliveryManData={trackOrderData?.delivery_man}
                configData={configData}
                storeData={trackOrderData?.store}
                t={t}
              />
            ) : (
              <CustomStackFullWidth
                minHeight="20vh"
                justifyContent="center"
                alignItems="center"
              >
                <NoDeliveryManImage />
                <Typography>{t("No delivery man assigned")} </Typography>
              </CustomStackFullWidth>
            )}
          </>
        );
        break;
      case "track-order":
        return (
          <TrackOrder
            trackOrderData={trackOrderData}
            configData={configData}
            t={t}
          />
        );
        break;
      default:
        break;
    }
  };

  if (dataIsLoading || (!isBooking && trackDataIsLoading)) {
    const skeletonContent = (
      <Stack spacing={2} sx={{ width: "100%", p: { xs: 2, sm: 3, md: 3 } }}>
        {/* Header row: Order ID + status chips + Cancel button */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          gap={1}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <Skeleton variant="text" width={160} height={28} />
            <Skeleton variant="rounded" width={70} height={24} sx={{ borderRadius: "6px" }} />
            <Skeleton variant="rounded" width={100} height={24} sx={{ borderRadius: "6px" }} />
          </Stack>
          <Skeleton variant="rounded" width={110} height={36} sx={{ borderRadius: "8px" }} />
        </Stack>

        {/* Order date */}
        <Skeleton variant="text" width={160} height={20} />

        {/* Tabs */}
        <Stack direction="row" spacing={1}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" width={110} height={36} sx={{ borderRadius: "6px" }} />
          ))}
        </Stack>

        {/* Content area: items + summary */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr auto" },
            gap: 2,
          }}
        >
          {/* Items list */}
          <Stack spacing={1.5}>
            {Array.from({ length: 2 }).map((_, i) => (
              <Stack key={i} direction="row" spacing={1.5} alignItems="center">
                <Skeleton variant="rounded" width={64} height={64} sx={{ borderRadius: "8px", flexShrink: 0 }} />
                <Stack spacing={0.5} flex={1}>
                  <Skeleton variant="text" width="60%" height={20} />
                  <Skeleton variant="text" width="40%" height={18} />
                  <Skeleton variant="text" width="30%" height={18} />
                </Stack>
                <Skeleton variant="text" width={60} height={22} />
              </Stack>
            ))}
          </Stack>

          {/* Summary card */}
          <Stack
            spacing={1}
            sx={{
              minWidth: { xs: "100%", md: 200 },
              border: (t) => `1px solid ${t.palette.divider}`,
              borderRadius: "10px",
              p: 2,
            }}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <Stack key={i} direction="row" justifyContent="space-between">
                <Skeleton variant="text" width={90} height={18} />
                <Skeleton variant="text" width={60} height={18} />
              </Stack>
            ))}
            <Box sx={{ borderBottom: (t) => `2px solid ${t.palette.divider}`, my: 0.5 }} />
            <Stack direction="row" justifyContent="space-between">
              <Skeleton variant="text" width={50} height={22} />
              <Skeleton variant="text" width={70} height={22} />
            </Stack>
          </Stack>
        </Box>

        {/* Address + Payment row */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          {Array.from({ length: 2 }).map((_, i) => (
            <Stack
              key={i}
              spacing={1}
              sx={{
                border: (t) => `1px solid ${t.palette.divider}`,
                borderRadius: "10px",
                p: 2,
              }}
            >
              <Skeleton variant="text" width={80} height={22} />
              <Skeleton variant="text" width="80%" height={18} />
              <Skeleton variant="text" width="60%" height={18} />
            </Stack>
          ))}
        </Box>
      </Stack>
    );

    return (
      <CustomStackFullWidth alignItems="center" justifyContent="center" mb="2rem">
        {isSmall ? (
          <CustomPaperBigCard padding="14px">{skeletonContent}</CustomPaperBigCard>
        ) : (
          skeletonContent
        )}
      </CustomStackFullWidth>
    );
  }

  const content = (
    <>
      {customOrderSchedule && (
        <CustomOrderScheduleModal
          open={scheduleModalOpen}
          onClose={() => setScheduleModalOpen(false)}
          items={customOrderSchedule.items}
          isMock={customOrderSchedule.isMock}
        />
      )}
      {multipleOrders && (
        <MultipleOrdersSheet
          open={multipleOrdersOpen}
          onClose={() => setMultipleOrdersOpen(false)}
          groups={multipleOrders.groups}
          isBooking={isBooking}
          rootBookingId={rootBookingId}
          canCancelSeries={multipleOrders.canCancel}
        />
      )}
      <TopDetails
        data={data}
        trackData={trackOrderData}
        trackDataIsLoading={trackDataIsLoading}
        trackDataIsFetching={trackDataIsFetching}
        currentTab={currentTab}
        configData={configData}
        id={id}
        openModal={openModal}
        setOpenModal={setOpenModal}
        refetchOrderDetails={refetch}
        refetchTrackData={refetchTrackOrder}
        dataIsLoading={dataIsLoading}
        openPaymentMethod={openPaymentMethod}
        setOpenPaymentMethod={setOpenPaymentMethod}
        page={page}
        paymentMethodUpdateMutation={paymentMethodUpdateMutation}
        paymentFailedData={paymentFailedData}
        setPaymentFailedData={setPaymentFailedData}
        isBooking={isBooking}
        isMultipleOrder={isMultipleOrder}
      />
      {(isBooking ? data : trackOrderData) && (
        <Box mt="20px" width="100%">{activeTabPanel()}</Box>
      )}
    </>
  );

  return (
    <CustomStackFullWidth alignItems="center" justifyContent="center" mb="2rem">
      {isSmall ? (
        <CustomPaperBigCard padding="14px">{content}</CustomPaperBigCard>
      ) : (
        content
      )}
      <RefundModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        // reasons={reasonsData?.refund_reasons}
        formSubmit={formSubmitHandler}
        refundIsLoading={refundIsLoading}
        isBooking={isBooking}
      />
      <TrackOrderSheet
        open={trackSheetOpen}
        onClose={() => setTrackSheetOpen(false)}
        steps={trackSteps}
        trackOrderData={trackOrderData}
        booking={isBooking ? data : undefined}
      />
      {sideDrawerOpen && trackOrderData && (
        <TrackParcelOrderDrawer
          orderId={trackOrderData?.id}
          sideDrawerOpen={sideDrawerOpen}
          setSideDrawerOpen={setSideDrawerOpen}
          closeHandler={() => setSideDrawerOpen(false)}
          phoneOrEmail={phone}
        />
      )}
    </CustomStackFullWidth>
  );
};

OtherOrder.propTypes = {};

export default OtherOrder;
