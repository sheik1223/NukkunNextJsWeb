import { LoadingButton } from "@mui/lab";
import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  TextField,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Box, Stack } from "@mui/system";
import useBookingRelation from "api-manage/hooks/custom-hooks/useBookingRelation";
import { useGetOrderCancelReason } from "api-manage/hooks/react-query/order/useGetAutomatedMessage";
import BookingInfo from "components/home/module-wise-components/service/components/my-bookings/booking-details/BookingInfo";
import useCancelServiceBooking from "components/home/module-wise-components/service/service-api-manage/hooks/react-query/booking/useCancelServiceBooking";
import ChatWithAdmin from "components/my-orders/order-details/other-order/ChatWithAdmin";
import { getGuestId } from "helper-functions/getToken";
import useIsLoggedIn from "hooks/useIsLoggedIn";
import { memo, useState } from "react";
import toast from "react-hot-toast";
import "simplebar-react/dist/simplebar.min.css";
import adminImage from "../../../../../public/static/profile/fi_4460756 (1).png";
import CustomImageContainer from "../../../CustomImageContainer";
import CustomModal from "../../../modal";
import ParcelOrderSummery from "../ParcelOrderSummery";
import PrescriptionOrderCalculation from "../prescription-order/PerscriptionOrderCalculation";
import InstructionBox from "./InstructionBox";
import PrescriptionAttachmentCard from "../shared/PrescriptionAttachmentCard";
import OrderActionActions from "./OrderActionActions";
import OrderCalculation from "./OrderCalculation";
import OrderInfo from "./OrderInfo";
import PaymentSummaryCard from "./PaymentSummaryCard";
import BookingCalculation from "components/home/module-wise-components/service/components/my-bookings/booking-details/BookingCalculation";
import OrderSidebarStoreCard from "./OrderSidebarStoreCard";
import OrderSidebarDeliveryManCard from "./OrderSidebarDeliveryManCard";
import OrderDeliveryInfoCard from "./OrderDeliveryInfoCard";
import MultipleOrdersSection from "./multiple-orders/MultipleOrdersSection";

const mapBookingOfflinePayment = (offlinePayment) => {
  if (!offlinePayment) return null;
  const { payment_info, method_fields, status, customer_note, note } =
    offlinePayment;

  let parsedMethodFields = [];
  try {
    parsedMethodFields =
      typeof method_fields === "string"
        ? JSON.parse(method_fields)
        : method_fields ?? [];
  } catch {
    parsedMethodFields = [];
  }

  const input = Object.entries(payment_info ?? {})
    .filter(([key]) => key !== "method_id" && key !== "method_name")
    .map(([key, value]) => ({ user_input: key, user_data: value }));

  return {
    data: {
      status,
      customer_note,
      admin_note: note,
      method_name: payment_info?.method_name,
      method_id: payment_info?.method_id,
    },
    method_fields: parsedMethodFields,
    input,
  };
};

const OrderSummery = (props) => {
  const {
    trackOrderData,
    configData,
    t,
    data,
    isLoading,
    dataIsLoading,
    refetchTrackOrder,
    setOpenPaymentMethod,
    handlePayment,
    repayOrderLoading,
    id,
    refetchOrderDetails,
    setOpenModal,
    isBooking,
    onTrackOrder,
    onSeeCustomSchedule,
    hasCustomSchedule,
    multipleOrders,
    rootBookingId,
    onSeeAllOrders,
    providerAddress,
    providerStoreData,
  } = props;
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));
  const isLoggedIn = useIsLoggedIn();
  const { isParentRepeatBooking, isSubBooking } = useBookingRelation({
    isBooking,
    data,
  });
  const [openModal, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState(null);
  const [openAdmin, setOpenAdmin] = useState(false);
  const [cancelBookingModalOpen, setCancelBookingModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelReasonError, setCancelReasonError] = useState(false);
  const { data: automateMessageData } = useGetOrderCancelReason();
  const { mutate: cancelBookingMutate, isLoading: isCancellingBooking } =
    useCancelServiceBooking();

  const closeCancelBookingModal = () => {
    setCancelBookingModalOpen(false);
    setCancelReason("");
    setCancelReasonError(false);
  };

  const handleCancelBooking = () => {
    if (!cancelReason.trim()) {
      setCancelReasonError(true);
      return;
    }
    cancelBookingMutate(
      {
        booking_id: data?.id,
        guest_id: getGuestId(),
        cancellation_reason: cancelReason.trim(),
      },
      {
        onSuccess: (response) => {
          toast.success(
            response?.content?.message ?? t("Booking cancelled successfully"),
          );
          closeCancelBookingModal();
          refetchTrackOrder?.();
        },
      },
    );
  };

  const summaryData = isBooking
    ? {
        id: data?.id,
        order_status: data?.booking_status,
        payment_status: data?.payment_status,
        payment_method: data?.payment_method,
        offline_payment: mapBookingOfflinePayment(data?.offline_payment),
        // Per-installment breakdown for partial payments (method, status,
        // amount). BookingCalculation reads payments[1] for the non-wallet
        // "Paid By (…)" row; PaymentSummaryCard lists every entry.
        payments: data?.partial_payments ?? [],
        delivery_address: {
          address: data?.service_location?.address,
        },
        order_amount: data?.amount?.booking_amount,
        store_discount_amount: data?.amount?.discount_amount ?? 0,
        flash_admin_discount_amount: 0,
        flash_store_discount_amount: 0,
        coupon_discount_amount: data?.amount?.coupon_discount_amount ?? 0,
        pro_discount: data?.amount?.pro_discount ?? 0,
        ref_bonus_amount: data?.amount?.ref_bonus_amount ?? 0,
        tax_status: data?.amount?.tax_status,
        total_tax_amount: data?.amount?.tax_amount ?? 0,
        additional_charge: data?.amount?.additional_charge ?? 0,
        delivery_charge: 0,
        partially_paid_amount: data?.amount?.partially_paid_amount ?? 0,
        bring_change_amount: data?.bring_change_amount ?? 0,
        delivery_instruction: data?.booking_note,
        cancellation_note: data?.cancellation_reason,
      }
    : trackOrderData;

  const items = isBooking
    ? (data?.booking_details ?? data?.details ?? []).map((detail) => {
        const service = detail?.service ?? {};
        const price =
          detail?.price ?? service?.discounted_price ?? service?.price;
        const calculatedPrice = detail?.calculated_price ?? price;
        return {
          id: detail?.id,
          quantity: detail?.quantity ?? 1,
          price: calculatedPrice,
          add_ons: detail?.add_ons ?? [],
          image_full_url: detail?.image_full_url ?? service?.thumbnail_full_url,
          bundle_details: detail?.bundle_details ?? null,
          item_details: {
            name: detail?.service_name ?? service?.name ?? detail?.name,
            price,
            calculated_price: calculatedPrice,
            variations: detail?.variation ?? detail?.variations ?? [],
          },
        };
      })
    : data;

  const handleImageOnClick = (value) => {
    setModalImage(value);
    setModalOpen(true);
  };
  const handleModalClose = (value) => {
    setModalOpen(value);
    setModalImage(null);
  };

  const REPEAT_PAYMENT_EDITABLE_STATUSES = ["confirmed", "ongoing"];
  const isPaymentFailed = () => {
    const baseFailed =
      (summaryData?.order_status === "failed" ||
        !summaryData?.offline_payment) &&
      (summaryData?.payment_status === "unpaid" ||
        (summaryData?.payments?.[1]?.payment_status === "unpaid" &&
          summaryData?.payments?.[1]?.payment_method !== "cash_on_delivery")) &&
      summaryData?.payment_method !== "cash_on_delivery" &&
      summaryData?.payment_method !== "wallet" &&
      summaryData?.order_status !== "canceled";

    if (!isBooking) return baseFailed;

    if (
      !isSubBooking ||
      !REPEAT_PAYMENT_EDITABLE_STATUSES.includes(data?.booking_status)
    ) {
      return false;
    }

    return baseFailed;
  };

  return (
    <>
      {data && data.module_type === "parcel" ? (
        <ParcelOrderSummery
          data={data}
          trackOrderData={summaryData}
          configData={configData}
          refetchTrackOrder={refetchTrackOrder}
          isPaymentFailed={isPaymentFailed}
          repayOrderLoading={repayOrderLoading}
          setOpenPaymentMethod={setOpenPaymentMethod}
          handlePayment={handlePayment}
          id={id}
          refetchOrderDetails={refetchOrderDetails}
          setOpenModal={setOpenModal}
          onTrackOrder={onTrackOrder}
        />
      ) : (
        <Grid container pr={{ xs: "0px", sm: "0px", md: "40px" }}>
          <Grid container item md={8} xs={12} alignContent="flex-start">
            <Grid
              item
              xs={12}
              pl={{ xs: "0px", sm: "20px", md: "25px" }}
            >
              <OrderDeliveryInfoCard
                t={t}
                summaryData={summaryData}
                configData={configData}
                onTrackOrder={onTrackOrder}
                isBooking={isBooking}
                data={data}
                onSeeCustomSchedule={onSeeCustomSchedule}
                hasCustomSchedule={hasCustomSchedule}
                providerAddress={providerAddress}
                multipleOrders={multipleOrders}
              />
              {multipleOrders && (
                <MultipleOrdersSection
                  {...{ multipleOrders, rootBookingId, configData, isBooking }}
                  onSeeAll={onSeeAllOrders}
                />
              )}
            </Grid>
            {isBooking ? (
              <BookingInfo
                data={data}
                summaryData={summaryData}
                configData={configData}
                items={items}
                t={t}
                isSmall={isSmall}
              />
            ) : (
              <OrderInfo
                data={data}
                summaryData={summaryData}
                configData={configData}
                items={items}
                t={t}
                isSmall={isSmall}
              />
            )}
            <Grid
              item
              xs={12}
              sm={12}
              md={12}
              pl={{ xs: "0px", sm: "20px", md: "25px" }}
              mt="0px"
            >
              {!isParentRepeatBooking && (
                <Box
                  sx={{
                    border: (theme) => `1px solid ${theme.palette.divider}`,
                    borderRadius: "8px",
                    p: "15px",
                    mb: { xs: 2, md: 2.5 },
                    backgroundColor: (theme) => theme.palette.background.paper,
                  }}
                >
                  <PaymentSummaryCard
                    {...{
                      t,
                      summaryData,
                      data,
                      isBooking,
                      isPaymentFailed,
                      setOpenPaymentMethod,
                      handlePayment,
                      repayOrderLoading,
                      refetchTrackOrder,
                      configData,
                    }}
                  />
                </Box>
              )}
            </Grid>
            <Grid
              item
              xs={12}
              sm={12}
              md={12}
              pl={{ xs: "0px", sm: "20px", md: "25px" }}
            >
              {["refund_requested", "refunded", "refund_request_canceled"].includes(
                summaryData?.order_status,
              ) &&
                (() => {
                  const refund = summaryData?.refund;
                  const isRejectedCancellation =
                    summaryData?.order_status === "refund_request_canceled" &&
                    Boolean(refund?.admin_note);
                  const statusLabel =
                    summaryData?.order_status === "refund_requested"
                      ? t("Refund Requested")
                      : summaryData?.order_status === "refunded"
                        ? t("Refunded")
                        : isRejectedCancellation
                          ? t("Refund Rejected")
                          : null;

                  if (
                    summaryData?.order_status === "refund_request_canceled" &&
                    !isRejectedCancellation
                  ) {
                    return (
                      <InstructionBox
                        title="Refund Cancellation Note"
                        note={summaryData?.refund?.admin_note}
                      />
                    );
                  }

                  return (
                    <Box
                      sx={{
                        border: (theme) => `1px solid ${theme.palette.divider}`,
                        borderRadius: "8px",
                        p: "15px",
                        mb: { xs: 2, md: 2.5 },
                        backgroundColor: (theme) =>
                          theme.palette.background.paper,
                      }}
                    >
                      <Stack spacing={2}>
                        {statusLabel && (
                          <Typography
                            sx={{
                              fontSize: { xs: "16px", md: "18px" },
                              fontWeight: 700,
                              lineHeight: 1.1,
                              letterSpacing: "-0.54px",
                              color: theme.palette.neutral[1050],
                            }}
                          >
                            {statusLabel}
                          </Typography>
                        )}
                        {refund?.customer_reason && (
                          <Box>
                            <Typography
                              sx={{
                                fontSize: "13px",
                                fontWeight: 600,
                                color: theme.palette.text.secondary,
                              }}
                            >
                              {t("Reason")}
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: "14px",
                                color: theme.palette.text.primary,
                                wordBreak: "break-word",
                              }}
                            >
                              {refund.customer_reason}
                            </Typography>
                          </Box>
                        )}
                        {refund?.customer_note && (
                          <Box>
                            <Typography
                              sx={{
                                fontSize: "13px",
                                fontWeight: 600,
                                color: theme.palette.text.secondary,
                              }}
                            >
                              {t("Customer Note")}
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: "14px",
                                color: theme.palette.text.primary,
                                wordBreak: "break-word",
                              }}
                            >
                              {refund.customer_note}
                            </Typography>
                          </Box>
                        )}
                        {refund?.admin_note && (
                          <Stack
                            spacing={0.5}
                            sx={{
                              backgroundColor: theme.palette.background.default,
                              borderRadius: "8px",
                              px: "16px",
                              py: "12px",
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: "13px",
                                fontWeight: 600,
                                color: theme.palette.text.secondary,
                              }}
                            >
                              {t("Admin Note")}
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: "14px",
                                color: theme.palette.text.primary,
                                wordBreak: "break-word",
                              }}
                            >
                              {refund.admin_note}
                            </Typography>
                          </Stack>
                        )}
                        {refund?.image_full_url?.length > 0 && (
                          <PrescriptionAttachmentCard
                            mode="view"
                            images={refund.image_full_url}
                            titleLabel={t("Refund Attachment")}
                            iconClass="fi fi-rr-images"
                            titleSx={{
                              fontSize: "13px",
                              fontWeight: 600,
                              lineHeight: 1.4,
                              letterSpacing: "normal",
                              color: theme.palette.text.secondary,
                            }}
                            uploadedLabel={t(
                              "Refund attachment has been uploaded",
                            )}
                            drawerTitle={t("Refund Attachment")}
                            drawerSubtitle={t(
                              "View your refund attachment here.",
                            )}
                            drawerEmptyText={t(
                              "No refund attachment found",
                            )}
                            sx={{ border: "none", p: 0 }}
                          />
                        )}
                      </Stack>
                    </Box>
                  );
                })()}
              {summaryData?.order_status === "canceled" &&
                summaryData?.cancellation_note && (
                  <InstructionBox
                    title="Cancellation Note"
                    note={summaryData?.cancellation_note}
                    variant="card"
                  />
                )}
            </Grid>
          </Grid>

          <Grid item xs={12} md={4} pl={{ xs: "0px", sm: "15px", md: "24px" }}>
            {isBooking ? (
              <>
                <OrderSidebarStoreCard
                  storeData={providerStoreData}
                  title={t("Provider")}
                  t={t}
                />
                {!isParentRepeatBooking &&
                  data?.servicemen?.map((serviceman) => (
                    <OrderSidebarDeliveryManCard
                      key={serviceman?.id}
                      deliveryManData={serviceman}
                      title={t("Serviceman")}
                      t={t}
                    />
                  ))}
              </>
            ) : (
              <>
                <OrderSidebarStoreCard storeData={summaryData?.store} t={t} />
                <OrderSidebarDeliveryManCard
                  deliveryManData={summaryData?.delivery_man}
                  storeData={summaryData?.store}
                  t={t}
                />
              </>
            )}
            {summaryData?.prescription_order ? (
              <PrescriptionOrderCalculation
                data={data}
                t={t}
                trackOrderData={summaryData}
                configData={configData}
              />
            ) : isBooking ? (
              <BookingCalculation
                data={data}
                t={t}
                trackOrderData={summaryData}
              />
            ) : (
              <OrderCalculation
                data={items}
                t={t}
                trackOrderData={summaryData}
                configData={configData}
              />
            )}
            {!summaryData?.prescription_order && (
              <Box mt={{ xs: 2, md: 2.5 }}>
                <OrderActionActions
                  trackData={summaryData}
                  data={data}
                  configData={configData}
                  id={id}
                  refetchOrderDetails={refetchOrderDetails}
                  refetchTrackData={refetchTrackOrder}
                  setOpenModal={setOpenModal}
                  isBooking={isBooking}
                />
              </Box>
            )}
            {isBooking &&
              isLoggedIn &&
              (data?.booking_status ?? "").toLowerCase() === "pending" && (
                <Box mt={{ xs: 2, md: 2.5 }}>
                  <Box
                    onClick={() => setCancelBookingModalOpen(true)}
                    sx={{
                      width: "100%",
                      textAlign: "center",
                      cursor: "pointer",
                      borderRadius: "8px",
                      padding: "12px",
                      backgroundColor: alpha(theme.palette.error.main, 0.1),
                    }}
                  >
                    <Typography
                      fontWeight="700"
                      fontSize="16px"
                      color={theme.palette.error.main}
                    >
                      {t("Cancel Booking")}
                    </Typography>
                  </Box>
                </Box>
              )}
            {isLoggedIn && !summaryData?.prescription_order && (
              <Stack
                direction="row"
                spacing={1}
                justifyContent="center"
                mt={{ xs: 2, md: 2.5 }}
                alignItems="center"
              >
                <CustomImageContainer
                  src={adminImage.src}
                  width="35px"
                  height="35px"
                />

                <Typography
                  fontSize={{ xs: "14px", md: "16px" }}
                  fontWeight="500"
                  sx={{ cursor: "pointer" }}
                  onClick={() => setOpenAdmin(true)}
                >
                  {t(`Massage to `)}
                  <Typography
                    component="span"
                    fontSize={{ xs: "14px", md: "16px" }}
                    fontWeight="500"
                    color="primary"
                    sx={{ cursor: "pointer", textDecoration: "underline" }}
                  >
                    {configData?.business_name}
                  </Typography>
                </Typography>
              </Stack>
            )}
          </Grid>
        </Grid>
      )}
      <CustomModal
        openModal={openAdmin}
        handleClose={() => setOpenAdmin(false)}
        closeButton
      >
        <ChatWithAdmin
          automateMessageData={automateMessageData?.data}
          orderID={summaryData?.id}
          isBooking={isBooking}
        />
      </CustomModal>
      <CustomModal
        openModal={cancelBookingModalOpen}
        handleClose={closeCancelBookingModal}
        closeButton
        maxWidth="460px"
      >
        <DialogTitle sx={{ pb: 0, textAlign: "center" }}>
          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: 700,
              color: theme.palette.text.primary,
            }}
          >
            {t("Cancel Booking")}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography
            sx={{
              fontSize: "14px",
              color: theme.palette.text.secondary,
              textAlign: "center",
              mb: 2,
            }}
          >
            {t("Are you sure you want to cancel this booking?")}
          </Typography>
          <TextField
            label={t("Reason for Cancellation")}
            required
            multiline
            rows={3}
            fullWidth
            value={cancelReason}
            onChange={(e) => {
              setCancelReason(e.target.value);
              if (cancelReasonError) setCancelReasonError(false);
            }}
            error={cancelReasonError}
            helperText={cancelReasonError ? t("Please provide a reason") : ""}
            placeholder={t("Tell us why you're cancelling this booking")}
          />
        </DialogContent>
        <DialogActions sx={{ px: "24px", pb: "20px", gap: "10px" }}>
          <Button
            onClick={closeCancelBookingModal}
            variant="outlined"
            sx={{ flex: 1 }}
          >
            {t("Back")}
          </Button>
          <LoadingButton
            onClick={handleCancelBooking}
            loading={isCancellingBooking}
            variant="contained"
            color="error"
            sx={{ flex: 1 }}
          >
            {t("Cancel Booking")}
          </LoadingButton>
        </DialogActions>
      </CustomModal>
    </>
  );
};

OrderSummery.propTypes = {};

export default memo(OrderSummery);
