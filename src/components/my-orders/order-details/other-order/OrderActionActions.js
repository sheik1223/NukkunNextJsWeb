import InfoIcon from "@mui/icons-material/Info";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import LoadingButton from "@mui/lab/LoadingButton";
import {
  Button,
  CircularProgress,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Box, Stack } from "@mui/system";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import useBookingRelation from "api-manage/hooks/custom-hooks/useBookingRelation";
import { GoogleApi } from "api-manage/hooks/react-query/googleApi";
import { useGetOrderCancelReason } from "api-manage/hooks/react-query/order/useGetOrderCancelReason";
import usePostOrderCancel from "api-manage/hooks/react-query/order/usePostOrderCancel";
import usePostParcelReturn from "api-manage/hooks/react-query/order/usePostParcelReturn";
import useDownloadServiceInvoice from "components/home/module-wise-components/service/service-api-manage/hooks/react-query/booking/useDownloadServiceInvoice";
import CustomModal from "components/modal";
import { OrderStatusButton } from "components/my-orders/myorders.style";
import { hasChatAndReview } from "components/my-orders/order-details/other-order/StoreDetails";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { getGuestId } from "helper-functions/getToken";
import useIsLoggedIn from "hooks/useIsLoggedIn";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useQuery } from "react-query";
import CancelOrder from "../CenacelOrder";
import OrderReviewSheet from "./reviews/OrderReviewSheet";

const OrderActionActions = ({
  trackData,
  data,
  configData,
  id,
  refetchOrderDetails,
  refetchTrackData,
  setOpenModal,
  isBooking,
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));
  const isLoggedIn = useIsLoggedIn();
  const { isParentRepeatBooking } = useBookingRelation({ isBooking, data });
  // Matches TopDetails.js's isServiceBooking: route-level isBooking doesn't
  // catch every service-module order (e.g. trackData surfaced through the
  // generic orders flow), so also check the actual module_type.
  const isServiceBooking =
    isBooking === true || trackData?.module_type === "service";

  const isPharmacyRepeatParent =
    trackData?.module_type === "pharmacy" &&
    !trackData?.parent_order_id &&
    Boolean(trackData?.repeat_type);

  const [cancelOpenModal, setCancelOpenModal] = useState(false);
  const [cancelReason, setCancelReason] = useState(null);
  const [additionalInfo, setAdditionalInfo] = useState(null);
  const [returnFareOpenModal, setReturnFareOpenModal] = useState(false);
  const [parcelReceiveModal, setParcelReceiveModal] = useState(false);
  const [openReviewSheet, setOpenReviewSheet] = useState(false);

  const { mutate: downloadInvoice, isLoading: isDownloading } =
    useDownloadServiceInvoice();

  const handleDownload = () => {
    if (!id || isDownloading) return;
    downloadInvoice(id);
  };

  const currentLatLng = JSON.parse(
    window.localStorage.getItem("currentLatLng")
  );
  const { data: zoneData } = useQuery(
    ["zoneId", location],
    async () => GoogleApi.getZoneId(currentLatLng),
    {
      retry: 1,
    }
  );

  const { data: cancelReasonsData, refetch: refetchCancelReasons } =
    useGetOrderCancelReason(trackData?.module_type, trackData?.order_status);
  useEffect(() => {
    if (isBooking) return;
    refetchCancelReasons().then();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackData?.order_status, isBooking]);

  const { mutate: orderCancelMutation, isLoading: orderLoading } =
    usePostOrderCancel();
  const { mutate: postParcelReturnMutation } = usePostParcelReturn();

  const closeCancelModal = () => {
    setCancelOpenModal(false);
    setCancelReason(null);
    setAdditionalInfo("");
  };

  const handleOnSuccess = () => {
    const handleSuccess = (response) => {
      refetchOrderDetails();
      refetchTrackData();
      closeCancelModal();
      setReturnFareOpenModal(false);
      toast.success(response.message);
    };
    const formData = {
      guest_id: getGuestId(),
      order_id: id,
      reason: cancelReason,
      note: additionalInfo,
      _method: "put",
    };
    orderCancelMutation(formData, {
      onSuccess: handleSuccess,
      onError: onErrorResponse,
    });
  };

  const handlePostParcelReturn = () => {
    const formData = {
      guest_id: getGuestId(),
      order_id: id,
      order_status: "returned",
      return_otp: trackData?.parcel_cancellation?.return_otp,
    };
    postParcelReturnMutation(formData, {
      onSuccess: (res) => {
        toast.success(res?.message);
        setParcelReceiveModal(false);
        refetchOrderDetails();
        refetchTrackData();
      },
      onError: onErrorResponse,
    });
  };
  const getReturnFee = () => {
    const totalFee = trackData?.order_amount - trackData?.dm_tips;
    const returnFeePercent = Number(
      configData?.parcel_cancellation_basic_setup?.return_fee || 0
    );
    return (totalFee * returnFeePercent) / 100;
  };

  const cancelLabel =
    trackData?.module_type === "parcel" ||
    trackData?.module?.module_type === "parcel"
      ? t("Cancel Parcel")
      : t("Cancel Order");

  const actionTextSx = {
    fontSize: "16px",
    fontWeight: 700,
    lineHeight: "110%",
    letterSpacing: "-0.03em",
    textTransform: "capitalize",
  };

  const actionButtonSx = {
    ...actionTextSx,
    height: "40px",
    padding: "12px 20px",
    gap: "8px",
    borderRadius: "8px",
  };

  const reviewButtonSx = {
    ...actionButtonSx,
    padding: "12px",
    color: theme.palette.whiteContainer.main,
  };

  const secondaryButtonSx = {
    ...actionButtonSx,
    color: theme.palette.neutral[1050],
  };

  const isRefundPending = trackData?.refund?.refund_status === "pending";

  const refundStatusButtonSx = {
    ...actionButtonSx,
    "&&": { padding: actionButtonSx.padding, fontSize: actionButtonSx.fontSize },
    ...(!isRefundPending && { color: theme.palette.error.danger }),
  };

  const CancelPillButton = () => {
    if (!isLoggedIn) return null;
    return (
    <Box
      onClick={() => setCancelOpenModal(true)}
      sx={{
        ...actionButtonSx,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        cursor: "pointer",
        backgroundColor: alpha(theme.palette.error.main, 0.1),
      }}
    >
      <Typography sx={actionTextSx} color={theme.palette.error.main}>
        {cancelLabel}
      </Typography>
    </Box>
    );
  };

  return (
    <>
      <Stack spacing={{ xs: 2, md: 2.5 }}>
        {isBooking &&
          isLoggedIn &&
          !isParentRepeatBooking &&
          (data?.booking_status ?? "").toLowerCase() === "completed" &&
          !data?.is_reviewed &&
          !data?.is_custom &&
          !data?.is_campaign && (
            <Stack
              direction="row"
              spacing={1}
              alignItems="stretch"
              sx={{ width: "100%" }}
            >
              <Button
                variant="contained"
                fullWidth
                onClick={() => setOpenReviewSheet(true)}
                sx={{ flex: 1, ...reviewButtonSx }}
              >
                {isSmall ? t("Review") : t("Give a review")}
              </Button>
            </Stack>
          )}
        {isBooking &&
          !isParentRepeatBooking &&
          (trackData?.order_status ?? "").toLowerCase() !== "pending" && (
            <Stack sx={{ width: "100%" }}>
              <OrderStatusButton
                fullWidth
                onClick={handleDownload}
                disabled={isDownloading}
                background={theme.palette.background.secondary}
                sx={secondaryButtonSx}
                startIcon={
                  isDownloading ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <ReceiptLongOutlinedIcon fontSize="small" />
                  )
                }
              >
                {t("Download Invoice")}
              </OrderStatusButton>
            </Stack>
          )}
        {trackData?.order_status === "refund_requested" &&
          trackData?.refund && (
            <Stack>
              <OrderStatusButton
                sx={refundStatusButtonSx}
                background={
                  isRefundPending
                    ? theme.palette.info.main
                    : theme.palette.error.dangerTertiary
                }
              >
                {trackData?.refund?.refund_status
                  ? `Refund ${trackData.refund.refund_status}`
                  : t("Refund Requested")}
              </OrderStatusButton>
            </Stack>
          )}
        {trackData?.order_status === "refund_requested" &&
          trackData?.refund_cancellation_note &&
          isLoggedIn && (
            <Stack>
              <OrderStatusButton
                sx={{ ...actionButtonSx, height: "auto", minHeight: "40px" }}
                background={alpha(theme.palette.error.light, 0.3)}
                onClick={() => setOpenModal(true)}
              >
                {trackData?.refund_cancellation_note}
              </OrderStatusButton>
            </Stack>
          )}
        {!isServiceBooking &&
          !isPharmacyRepeatParent &&
          data &&
          !data?.[0]?.item_campaign_id &&
          trackData &&
          (trackData?.order_status === "delivered" ||
            trackData?.order_status === "returned") &&
          isLoggedIn &&
          data?.length > 0 &&
          hasChatAndReview(trackData?.store)?.isReview === 1 && (
            <Stack direction="column" spacing={{ xs: 2, md: 2.5 }}>
              {/* Hide once the order has been reviewed — the refund button
                  below still follows the outer gate (e.g. hidden entirely
                  for a pharmacy repeat-series parent, see isPharmacyRepeatParent
                  above), but otherwise stays available regardless of review state. */}
              {!trackData?.is_reviewed && (
                <Button
                  variant="contained"
                  background={theme.palette.error.light}
                  sx={reviewButtonSx}
                  onClick={() => setOpenReviewSheet(true)}
                >
                  {" "}
                  {isSmall ? t("Review") : t("Give a review")}
                </Button>
              )}

              {configData?.refund_active_status && isLoggedIn && (
                <OrderStatusButton
                  background={theme.palette.background.secondary}
                  sx={secondaryButtonSx}
                  onClick={() => setOpenModal(true)}
                >
                  {isSmall ? t("Refund") : t("Refund Request")}
                </OrderStatusButton>
              )}
            </Stack>
          )}

        {!isBooking &&
          (trackData &&
          trackData?.payment_method === "digital_payment" &&
          trackData?.payment_status === "unpaid" &&
          zoneData?.data?.zone_data?.[0]?.cash_on_delivery ? null : (
            <Box sx={{ "&:empty": { display: "none" } }}>
              {(
                <>
                  {trackData?.module_type === "parcel" &&
                  (trackData.order_status === "canceled" ||
                    trackData.order_status === "failed") ? (
                    <>
                      {trackData?.order_status === "canceled" &&
                      trackData?.charge_payer === "sender" &&
                      trackData?.parcel_cancellation?.before_pickup === 0 ? (
                        <Stack
                          direction="row"
                          alignItems="center"
                          justifyContent="space-between"
                          gap={4}
                          padding="10px 10px"
                          backgroundColor={theme.palette.neutral[300]}
                          borderRadius="10px"
                        >
                          <Stack direction="row" alignItems="center" gap={2}>
                            <Typography>{t("Parcel Returned OTP")}</Typography>
                            <Typography fontSize="20px" fontWeight="700">
                              {trackData?.parcel_cancellation?.return_otp}
                            </Typography>
                          </Stack>
                          {isLoggedIn && (
                            <Button
                              sx={actionButtonSx}
                              variant="contained"
                              onClick={() => setParcelReceiveModal(true)}
                            >
                              {t("Parcel Received")}
                            </Button>
                          )}
                        </Stack>
                      ) : (
                        <>
                          {configData?.parcel_cancellation_status === 1 &&
                            trackData?.order_status !== "canceled" &&
                            trackData?.order_status !== "delivered" && (
                              <CancelPillButton />
                            )}
                        </>
                      )}
                    </>
                  ) : (
                    (trackData?.module_type === "parcel"
                      ? ["pending", "confirmed", "picked_up"].includes(
                          trackData?.order_status
                        )
                      : trackData?.order_status === "pending" ||
                        trackData?.order_status === "failed") && (
                      <CancelPillButton />
                    )
                  )}
                </>
              )}
            </Box>
          ))}
      </Stack>

      <CustomModal
        openModal={cancelOpenModal}
        setModalOpen={setCancelOpenModal}
        handleClose={closeCancelModal}
      >
        <CancelOrder
          cancelReason={cancelReason}
          setCancelReason={setCancelReason}
          cancelReasonsData={cancelReasonsData}
          setModalOpen={setCancelOpenModal}
          handleOnSuccess={handleOnSuccess}
          orderLoading={orderLoading}
          additionalInfo={additionalInfo}
          setAdditionalInfo={setAdditionalInfo}
          orderId={cancelOpenModal ? id : null}
          isParcel={trackData?.module_type === "parcel"}
          orderStatus={trackData?.order_status}
          setReturnFareOpenModal={setReturnFareOpenModal}
          configData={configData}
          loading={orderLoading}
        />
      </CustomModal>

      <CustomModal
        openModal={returnFareOpenModal}
        setModalOpen={setReturnFareOpenModal}
        handleClose={() => setReturnFareOpenModal(false)}
      >
        <Stack
          direction="column"
          alignItems="center"
          justifyContent="center"
          gap={2}
          p={4}
          maxWidth="400px"
          width="100%"
          backgroundColor={theme.palette.neutral[100]}
        >
          {trackData?.charge_payer === "sender" ? (
            <>
              <Typography fontSize="12px" align="center">
                {t(
                  "If you cancel, your parcel will be back to you when rider will be available. You will have to pay a return fee to your delivery man."
                )}
              </Typography>
              <Stack alignItems="center">
                <Typography fontSize="32px" fontWeight={"bold"}>
                  {getAmountWithSign(getReturnFee())}
                </Typography>
                <Typography fontSize="12px">{t("Return Fare")}</Typography>
              </Stack>
              <LoadingButton
                loading={orderLoading}
                variant="contained"
                onClick={handleOnSuccess}
              >
                {t("Yes,Cancel")}
              </LoadingButton>
              <Typography
                onClick={() => setReturnFareOpenModal(false)}
                fontWeight="600"
                sx={{
                  textDecoration: "underline",
                  cursor: "pointer",
                  color: theme.palette.neutral[1000],
                }}
                variant="body2"
              >
                {t("Continue Delivery")}
              </Typography>
            </>
          ) : (
            <>
              <Typography fontSize="12px" align="center">
                {t(
                  "If you cancel, your parcel will be back to you when rider will be available. You will have to pay a return fee to your delivery man."
                )}
              </Typography>
              <Stack alignItems="center">
                <Typography fontSize="32px" fontWeight={"bold"}>
                  {getAmountWithSign(
                    Number(getReturnFee()) + Number(data?.order_amount)
                  )}
                </Typography>
                <Typography fontSize="12px">
                  {t("Parcel Delivery Charge + Return Fare")}
                </Typography>
              </Stack>
              <LoadingButton
                loading={orderLoading}
                variant="contained"
                onClick={handleOnSuccess}
              >
                {t("Yes,Cancel")}
              </LoadingButton>
              <Typography
                onClick={() => setReturnFareOpenModal(false)}
                fontWeight="600"
                sx={{
                  textDecoration: "underline",
                  cursor: "pointer",
                  color: theme.palette.neutral[1000],
                }}
                variant="body2"
              >
                {t("Continue Delivery")}
              </Typography>
            </>
          )}
        </Stack>
      </CustomModal>

      <CustomModal
        openModal={parcelReceiveModal}
        setModalOpen={setParcelReceiveModal}
        handleClose={() => setParcelReceiveModal(false)}
      >
        <Stack
          direction="column"
          alignItems="center"
          justifyContent="center"
          gap={2}
          p={4}
          maxWidth="400px"
          width="100%"
          backgroundColor={theme.palette.neutral[100]}
        >
          <InfoIcon
            sx={{
              fontSize: "3rem",
            }}
            color="error"
          />
          <Typography fontSize="1rem" fontWeight="700">
            {t("Have you received your parcel?")}
          </Typography>
          <Typography align="center">
            {t(
              "Please confirm only if the parcel has arrived and everything is in order"
            )}
          </Typography>
          <Stack direction="row" spacing={2}>
            <Button variant="contained" onClick={handlePostParcelReturn}>
              {t("Yes,Received")}
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => setParcelReceiveModal(false)}
            >
              {t("No,Cancel")}
            </Button>
          </Stack>
        </Stack>
      </CustomModal>

      <OrderReviewSheet
        open={openReviewSheet}
        onClose={() => setOpenReviewSheet(false)}
        trackData={trackData}
        data={data}
        isBooking={isBooking}
        onReviewed={() => {
          refetchTrackData?.();
          refetchOrderDetails?.();
        }}
      />
    </>
  );
};

export default OrderActionActions;
