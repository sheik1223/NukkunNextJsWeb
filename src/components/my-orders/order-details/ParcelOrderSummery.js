import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import LoadingButton from "@mui/lab/LoadingButton";
import {
  alpha,
  Grid,
  IconButton,
  Skeleton,
  Stack,
  styled,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import Button from "@mui/material/Button";
import { Box } from "@mui/system";
import { useGetOrderCancelReason } from "api-manage/hooks/react-query/order/useGetAutomatedMessage";
import ChatWithAdmin from "components/my-orders/order-details/other-order/ChatWithAdmin";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { getOrderParcelInformationSummary } from "helper-functions/parcelInformationLabel";
import useIsLoggedIn from "hooks/useIsLoggedIn";
import { t } from "i18next";
import { useState } from "react";
import { CustomStackFullWidth } from "styled-components/CustomStyles.style";
import adminImage from "../../../../public/static/profile/fi_4460756 (1).png";
import CustomImageContainer from "../../CustomImageContainer";
import CustomModal from "../../modal";
import nodata from "../assets/test.png";
import OfflineOrderDenied from "./offline-order/OfflineOrderDenied";
import OfflineOrderDetails from "./offline-order/OfflineOrderDetails";
import OfflinePaymentEdit from "./offline-order/OfflinePaymentEdit";
import {
  OrderSummaryCalculationCard,
  rowLabelSx,
  rowValueSx,
} from "./other-order/OrderCalculation";
import OrderActionActions from "./other-order/OrderActionActions";
import OrderSidebarDeliveryManCard from "./other-order/OrderSidebarDeliveryManCard";
import SenderOrReceiverDetails from "./parcel-order/SenderOrReceiverDetails";
import { SummeryShimmer } from "./parcel-order/Shimmers";

export const ParcelOrderSummaryBox = OrderSummaryCalculationCard;

const sectionGap = { xs: 2, md: 2.5 };

const sectionTitleSx = {
  fontSize: { xs: "16px", md: "18px" },
  fontWeight: 700,
  lineHeight: 1.1,
  letterSpacing: "-0.54px",
  color: (theme) => theme.palette.neutral[1050],
};

const cardSubTitleSx = {
  fontSize: { xs: "14px", md: "16px" },
  fontWeight: 700,
  lineHeight: 1.1,
  letterSpacing: "-0.48px",
  color: (theme) => theme.palette.neutral[1050],
};

const detailTextSx = {
  fontSize: { xs: "12px", md: "14px" },
  fontWeight: 400,
  lineHeight: 1.3,
  color: (theme) => theme.palette.customColor.textSecondary,
};

const infoCardSx = {
  backgroundColor: (theme) => theme.palette.background.paper,
  border: (theme) => `1px solid ${theme.palette.divider}`,
  borderRadius: "8px",
  p: "15px",
  mb: sectionGap,
};

const noteCardSx = {
  backgroundColor: (theme) => theme.palette.background.default,
  borderRadius: "8px",
  p: "16px 20px",
  mb: sectionGap,
};

const getReturnFeeTagSx = (theme, isReturned) => {
  const color = isReturned
    ? theme.palette.primary.main
    : theme.palette.error.main;
  return {
    marginInlineStart: "8px",
    px: 0.75,
    py: 0.25,
    fontSize: "11px",
    fontWeight: 600,
    borderRadius: "999px",
    color,
    backgroundColor: alpha(color, 0.12),
  };
};

// The category image can arrive without a source on some orders — this
// wraps it in a soft rounded frame instead of a bare broken-image box, and
// gives the weight/dimension bracket a visible pill instead of the barely-
// there caption text it used to be.
const ParcelCategoryImageFrame = styled(Box)(({ theme }) => ({
  width: "56px",
  height: "56px",
  borderRadius: "8px",
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",
  flexShrink: 0,
}));

const ParcelInfoBadge = styled(Typography)(({ theme }) => ({
  alignSelf: "flex-start",
  maxWidth: "100%",
  fontSize: "12px",
  fontWeight: 600,
  lineHeight: 1.3,
  color: theme.palette.primary.main,
  backgroundColor: alpha(theme.palette.primary.main, 0.12),
  borderRadius: "999px",
  padding: "4px 12px",
  overflowWrap: "anywhere",
}));

const ParcelOrderSummery = ({
  data,
  trackOrderData,
  configData,
  refetchTrackOrder,
  isPaymentFailed,
  repayOrderLoading,
  setOpenPaymentMethod,
  handlePayment,
  id,
  refetchOrderDetails,
  setOpenModal,
  onTrackOrder,
}) => {
  const theme = useTheme();
  const isLoggedIn = useIsLoggedIn();
  // "Small, Light (2-4Kg)" — the brackets this parcel was booked under, shown
  // under the category the same way the checkout billing panel shows them.
  // They ride on the track payload; `data` (order/details) carries neither.
  const orderParcelInformation =
    getOrderParcelInformationSummary(trackOrderData);
  const [openAdmin, setOpenAdmin] = useState(false);
  const { data: automateMessageData } = useGetOrderCancelReason();
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));
  const [openOfflineDetails, setOpenOfflineDetails] = useState(false);
  const [openOfflineModal, setOpenOfflineModal] = useState(false);

  const handleClickOffline = () => {
    setOpenOfflineDetails(!openOfflineDetails);
  };

  const buttonBackgroundColor = () => {
    if (trackOrderData?.offline_payment?.data?.status === "denied") {
      return `${alpha(theme.palette.error.deepLight, 0.9)}`;
    } else if (trackOrderData?.offline_payment?.data?.status === "unpaid") {
      return theme.palette.info.main;
    } else if (trackOrderData?.offline_payment?.data?.status === "verified") {
      return theme.palette.success.main;
    } else {
      return theme.palette.warning.lite;
    }
  };

  return (
    <Grid container pr={{ xs: "0px", sm: "0px", md: "40px" }}>
      <Grid container item md={8} xs={12} alignContent="flex-start">
        <Grid item xs={12} pl={{ xs: "0px", sm: "20px", md: "25px" }}>
          <Box sx={infoCardSx}>
            <Stack spacing={2.5}>
              {onTrackOrder && (
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="flex-end"
                >
                  <Button
                    onClick={onTrackOrder}
                    sx={{
                      backgroundColor: (theme) => theme.palette.primary.main,
                      color: (theme) => theme.palette.whiteContainer.main,
                      height: "26px",
                      minWidth: 0,
                      gap: "6px",
                      fontSize: "12px",
                      fontWeight: 600,
                      lineHeight: "14px",
                      letterSpacing: "-0.02em",
                      padding: "6px 12px",
                      borderRadius: "4px",
                      "&:hover": {
                        backgroundColor: (theme) => theme.palette.primary.main,
                      },
                    }}
                  >
                    {t("Track Your Order")}
                  </Button>
                </Stack>
              )}
              <SenderOrReceiverDetails
                title="Sender Details"
                image={nodata}
                name={data?.delivery_address?.contact_person_name}
                address={data?.delivery_address?.address}
                phone={data?.delivery_address?.contact_person_number}
                house={data?.delivery_address?.house}
                floor={data?.delivery_address?.floor}
                road={data?.delivery_address?.road}
                fullWidth
              />
              <Box
                sx={{
                  width: "100%",
                  borderTop: `1px solid ${theme.palette.divider}`,
                }}
              />
              <SenderOrReceiverDetails
                title="Receiver Details"
                image={nodata}
                name={data?.receiver_details?.contact_person_name}
                address={data?.receiver_details?.address}
                phone={`${data?.receiver_details?.contact_person_number}`}
                house={data?.receiver_details?.house}
                floor={data?.receiver_details?.floor}
                road={data?.receiver_details?.road}
                fullWidth
              />
            </Stack>
          </Box>
          <Box sx={infoCardSx}>
            <CustomStackFullWidth direction="row" spacing={2} overflow="hidden">
              <Box flexGrow="1" width="0">
                <Stack flexDirection="row" justifyContent="space-between">
                  <Stack spacing={0.5}>
                    <Typography sx={cardSubTitleSx}>{t("Payment")}</Typography>
                    {trackOrderData?.payment_method ? (
                      <Typography
                        sx={{
                          ...detailTextSx,
                          textTransform: "capitalize",
                        }}
                      >
                        {t(trackOrderData?.payment_method.replaceAll("_", " "))}
                      </Typography>
                    ) : (
                      <Skeleton width="100px" variant="text" />
                    )}
                    <>
                      {isPaymentFailed() && (
                        <Typography sx={{ ...detailTextSx, maxWidth: "336px" }}>
                          {t(
                            "Your payment was incomplete. Please choose an option below to complete your transaction."
                          )}
                        </Typography>
                      )}
                    </>
                  </Stack>

                  {trackOrderData?.payment_method === "offline_payment" && (
                    <Stack alignItems="flex-end" gap="5px">
                      <Typography
                        component="span"
                        sx={{
                          textTransform: "capitalize",
                          marginLeft: "15px",
                          px: "8px",
                          py: "2px",
                          fontSize: "11px",
                          fontWeight: 700,
                          borderRadius: "999px",
                          color: buttonBackgroundColor(),
                          backgroundColor: alpha(buttonBackgroundColor(), 0.14),
                          border: `1px solid ${alpha(
                            buttonBackgroundColor(),
                            0.3
                          )}`,
                        }}
                      >
                        {trackOrderData?.offline_payment?.data?.status}
                      </Typography>
                      <ExpandMoreIcon
                        onClick={handleClickOffline}
                        sx={{
                          cursor: "pointer",
                          fontSize: "20px",
                          color: theme.palette.neutral[500],
                          transform: openOfflineDetails
                            ? "rotate(180deg)"
                            : "none",
                          transition: "transform 0.2s ease",
                        }}
                      />
                    </Stack>
                  )}
                </Stack>
                {openOfflineDetails &&
                  trackOrderData?.payment_method === "offline_payment" && (
                    <OfflineOrderDetails
                      trackOrderData={trackOrderData}
                      setOpenOfflineModal={setOpenOfflineModal}
                      setOpenPaymentMethod={() => {}}
                      refetchTrackOrder={refetchTrackOrder}
                    />
                  )}
                {trackOrderData?.offline_payment?.data?.status === "denied" && (
                  <OfflineOrderDenied trackOrderData={trackOrderData} />
                )}
                {trackOrderData?.offline_payment?.data?.status === "denied" &&
                  trackOrderData?.payment_method === "offline_payment" &&
                  isLoggedIn && (
                    <Stack
                      direction="row"
                      spacing={1}
                      width="100%"
                      marginTop="12px"
                    >
                      <LoadingButton
                        variant="outlined"
                        fullWidth
                        loading={repayOrderLoading}
                        onClick={handlePayment}
                      >
                        {t("Switch to COD")}
                      </LoadingButton>
                      <Button
                        variant="contained"
                        fullWidth
                        onClick={() => setOpenPaymentMethod(true)}
                      >
                        {t("Update Payment")}
                      </Button>
                    </Stack>
                  )}

                {openOfflineModal && (
                  <CustomModal
                    openModal={openOfflineModal}
                    handleClose={() => setOpenOfflineModal(false)}
                  >
                    <CustomStackFullWidth
                      direction="row"
                      alignItems="center"
                      justifyContent="flex-end"
                      sx={{ position: "relative" }}
                    >
                      <IconButton
                        onClick={() => setOpenOfflineModal(false)}
                        sx={{
                          zIndex: "99",
                          position: "absolute",
                          top: 10,
                          right: 10,
                          backgroundColor: (theme) =>
                            theme.palette.neutral[100],
                          borderRadius: "50%",
                          [theme.breakpoints.down("md")]: {
                            top: 10,
                            right: 5,
                          },
                        }}
                      >
                        <CloseIcon
                          sx={{ fontSize: "24px", fontWeight: "500" }}
                        />
                      </IconButton>
                    </CustomStackFullWidth>
                    <OfflinePaymentEdit
                      trackOrderData={trackOrderData}
                      refetchTrackOrder={refetchTrackOrder}
                      data={data}
                      setOpenOfflineModal={setOpenOfflineModal}
                    />
                  </CustomModal>
                )}
              </Box>
              {isSmall && (
                <Box
                  sx={{
                    width: "1px",
                    alignSelf: "stretch",
                    backgroundColor: theme.palette.divider,
                  }}
                />
              )}
              <Box flexGrow="1" width="0">
                <Stack spacing={0.5}>
                  <Typography sx={cardSubTitleSx}>
                    {t("Charge Pay By")}
                  </Typography>
                  {trackOrderData?.payment_method ? (
                    <Typography
                      sx={{
                        ...detailTextSx,
                        textTransform: "capitalize",
                      }}
                    >
                      {data?.charge_payer}
                    </Typography>
                  ) : (
                    <Skeleton width="100px" variant="text" />
                  )}
                </Stack>
              </Box>
            </CustomStackFullWidth>
            {isPaymentFailed() && (
              <Stack direction="row" spacing={1} width="100%" mt="12px">
                {isLoggedIn && (
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => setOpenPaymentMethod(true)}
                  >
                    {t("Pay Now")}
                  </Button>
                )}
                <LoadingButton
                  variant="outlined"
                  loading={repayOrderLoading}
                  fullWidth
                  onClick={handlePayment}
                >
                  {t("Switch to COD")}
                </LoadingButton>
              </Stack>
            )}
          </Box>

          {(trackOrderData?.order_status === "canceled" ||
            trackOrderData?.order_status === "returned") && (
            <Stack sx={infoCardSx}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                padding="8px 12px"
                backgroundColor={alpha(theme.palette.error.main, 0.1)}
                borderRadius="8px"
              >
                <Typography
                  fontSize={{ xs: "14px", md: "14px" }}
                  fontWeight="400"
                  color={theme.palette.error.main}
                >
                  {t("Cancel By")}
                </Typography>
                <Typography
                  fontSize={{
                    xs: "12px",
                    md: "14px",
                    textTransform: "capitalize",
                  }}
                  fontWeight="400"
                  color={theme.palette.neutral[1000]}
                >
                  {trackOrderData?.parcel_cancellation?.cancel_by?.replaceAll("_", " ") ?? ""}
                </Typography>
              </Stack>
              {(() => {
                let reasonData = trackOrderData?.parcel_cancellation?.reason;
                let reasons = [];
                // 🧠 Handle multiple possible formats
                if (Array.isArray(reasonData)) {
                  // Already an array
                  reasons = reasonData;
                } else if (typeof reasonData === "string") {
                  try {
                    const parsed = JSON.parse(reasonData);

                    if (Array.isArray(parsed)) {
                      // If it’s a JSON array string like '["Late Delivery"]'
                      reasons = parsed;
                    } else if (
                      reasonData.trim() !== "[]" &&
                      reasonData.trim() !== ""
                    ) {
                      // If it’s just plain text string like "Late delivery"
                      reasons = [reasonData.replace(/[\[\]"]/g, "").trim()];
                    }
                  } catch {
                    // 🧩 If JSON.parse fails (invalid JSON), handle as plain string
                    if (reasonData.trim() !== "") {
                      reasons = [reasonData.replace(/[\[\]"]/g, "").trim()];
                    }
                  }
                }

                // 🛑 Nothing to show — return null
                if (!reasons || reasons.length === 0) return null;

                // ✅ Render section if reason exists
                return (
                  <>
                    <Typography
                      mt=".5rem"
                      mb=".5rem"
                      fontSize={{ xs: "12px", md: "14px" }}
                      fontWeight="500"
                      color={theme.palette.neutral[1000]}
                    >
                      {t("Cancellation Reason")}
                    </Typography>

                    <Stack spacing={0.5}>
                      {reasons.map((reason, index) => (
                        <Typography
                          key={index}
                          fontSize={{ xs: "12px", md: "14px" }}
                          fontWeight="400"
                          color={theme.palette.neutral[1000]}
                        >
                          • {reason}
                        </Typography>
                      ))}
                    </Stack>
                  </>
                );
              })()}

              {trackOrderData?.parcel_cancellation?.note && (
                <Stack mt=".5rem">
                  <Typography
                    mt=".5rem"
                    mb=".5rem"
                    fontSize={{ xs: "12px", md: "14px" }}
                    fontWeight="500"
                    color={theme.palette.neutral[1000]}
                  >
                    {t("Comments")}
                  </Typography>
                  <Typography>
                    {trackOrderData?.parcel_cancellation?.note}
                  </Typography>
                </Stack>
              )}
            </Stack>
          )}
          {trackOrderData?.delivery_instruction?.trim() && (
            <Box sx={noteCardSx}>
              <Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>
                {t("Instructions")}
              </Typography>
              <Typography
                sx={{ ...detailTextSx, textTransform: "capitalize" }}
              >
                {trackOrderData.delivery_instruction.trim()}
              </Typography>
            </Box>
          )}
          {!trackOrderData?.delivery_instruction?.trim() &&
            trackOrderData?.order_note?.trim() && (
              <Box sx={noteCardSx}>
                <Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>
                  {t("Order Note")}
                </Typography>
                <Typography sx={detailTextSx}>
                  {trackOrderData.order_note.trim()}
                </Typography>
              </Box>
            )}
        </Grid>
      </Grid>
      <Grid item xs={12} md={4} pl={{ xs: "0px", sm: "15px", md: "24px" }}>
        {data ? (
          <>
            <OrderSidebarDeliveryManCard
              deliveryManData={data?.delivery_man}
              t={t}
              allowChatWithoutStore
            />
            {(trackOrderData?.order_status === "canceled" ||
              trackOrderData?.order_status === "returned") &&
              trackOrderData?.parcel_cancellation?.before_pickup === 0 &&
              trackOrderData?.parcel_cancellation?.return_fee > 0 && (
                <CustomStackFullWidth
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={2}
                  sx={{
                    backgroundColor: alpha(theme.palette.error.main, 0.1),
                    borderRadius: "8px",
                    padding: "12px 20px",
                    mb: sectionGap,
                  }}
                >
                  <Typography sx={rowLabelSx(theme)}>
                    {t("You will  pay return fee")}
                  </Typography>
                  {data ? (
                    <Typography sx={{ ...rowValueSx(theme), fontWeight: 600 }}>
                      {data &&
                        getAmountWithSign(
                          trackOrderData?.parcel_cancellation?.return_fee
                        )}
                    </Typography>
                  ) : (
                    <Skeleton width="100px" variant="text" />
                  )}
                </CustomStackFullWidth>
              )}
            <ParcelOrderSummaryBox spacing={1.5}>
              <Stack
                direction="row"
                alignItems="center"
                spacing={1.5}
                width="100%"
              >
                <ParcelCategoryImageFrame>
                  <CustomImageContainer
                    width="100%"
                    height="100%"
                    src={data?.parcel_category?.image_full_url}
                    alt={data?.parcel_category?.name}
                    objectfit="contain"
                  />
                </ParcelCategoryImageFrame>
                <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: "16px",
                      fontWeight: 700,
                      lineHeight: 1.1,
                      letterSpacing: "-0.48px",
                      color: theme.palette.neutral[1050],
                      overflowWrap: "anywhere",
                    }}
                  >
                    {data?.parcel_category?.name}
                  </Typography>
                  {data?.parcel_category?.description && (
                    <Typography
                      sx={{
                        ...detailTextSx,
                        fontSize: "14px",
                        lineHeight: 1.2,
                        letterSpacing: "-0.42px",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {data?.parcel_category?.description}
                    </Typography>
                  )}
                </Stack>
              </Stack>
              {orderParcelInformation && (
                <ParcelInfoBadge>{orderParcelInformation}</ParcelInfoBadge>
              )}
              <Stack
                width="100%"
                spacing={1.5}
                sx={{
                  borderTop: `1px solid ${theme.palette.divider}`,
                  pt: 1.5,
                }}
              >
                <Typography sx={{ ...sectionTitleSx, mb: 0.5 }}>
                  {t("Summary")}
                </Typography>
                {(data?.delivery_charge !== null ||
                  data?.delivery_charge !== 0) && (
                  <CustomStackFullWidth
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography sx={rowLabelSx(theme)}>
                      {t("Delivery Fee")}
                    </Typography>
                    {data ? (
                      (() => {
                        const reduction = Number(
                          data?.delivery_fee_reduction_amount
                        );
                        const hasProReduction =
                          data?.benefit_type === "delivery_fee" &&
                          Number.isFinite(reduction) &&
                          reduction > 0;
                        const original = hasProReduction
                          ? Number(data?.delivery_charge) + reduction
                          : Number(data?.delivery_charge);
                        return (
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={0.5}
                          >
                            {hasProReduction && (
                              <Typography
                                fontSize="13px"
                                sx={{
                                  textDecoration: "line-through",
                                  color: theme.palette.text.disabled,
                                }}
                              >
                                {getAmountWithSign(original)}
                              </Typography>
                            )}
                            <Typography
                              sx={{
                                ...rowValueSx(theme),
                                ...(hasProReduction && {
                                  fontWeight: 600,
                                  color: theme.palette.primary.main,
                                }),
                              }}
                            >
                              {getAmountWithSign(data?.delivery_charge)}
                            </Typography>
                          </Stack>
                        );
                      })()
                    ) : (
                      <Skeleton width="100px" variant="text" />
                    )}
                  </CustomStackFullWidth>
                )}
                {data?.benefit_type === "delivery_fee" &&
                Number(data?.delivery_fee_reduction_amount) > 0 ? (
                  <CustomStackFullWidth
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={0.75}
                      sx={{ minWidth: 0, flex: 1 }}
                    >
                      <Typography
                        sx={{
                          ...rowLabelSx(theme),
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          minWidth: 0,
                        }}
                      >
                        {t("Delivery Fee Discount")}
                      </Typography>
                      <Typography
                        component="span"
                        sx={{
                          flexShrink: 0,
                          fontSize: "11px",
                          px: 0.75,
                          py: 0.1,
                          borderRadius: "999px",
                          backgroundColor: alpha(
                            theme.palette.primary.main,
                            0.12
                          ),
                          color: theme.palette.primary.main,
                          fontWeight: 600,
                        }}
                      >
                        {t("Pro")}
                      </Typography>
                    </Stack>
                    <Typography
                      sx={{
                        ...rowValueSx(theme),
                        flexShrink: 0,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {`(-) ${getAmountWithSign(
                        data?.delivery_fee_reduction_amount
                      )}`}
                    </Typography>
                  </CustomStackFullWidth>
                ) : null}
                {data?.ref_bonus_amount > 0 ? (
                  <CustomStackFullWidth
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography sx={rowLabelSx(theme)}>
                      {t("Referral Discount")}
                    </Typography>
                    {data ? (
                      <Typography sx={rowValueSx(theme)}>
                        -
                        {data &&
                          getAmountWithSign(trackOrderData?.ref_bonus_amount)}
                      </Typography>
                    ) : (
                      <Skeleton width="100px" variant="text" />
                    )}
                  </CustomStackFullWidth>
                ) : null}
                {data?.tax_status !== "included" &&
                data?.total_tax_amount > 0 ? (
                  <CustomStackFullWidth
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography sx={rowLabelSx(theme)}>{t("VAT/TAX")}</Typography>
                    {data ? (
                      <Typography sx={rowValueSx(theme)}>
                        {data && getAmountWithSign(data?.total_tax_amount)}
                      </Typography>
                    ) : (
                      <Skeleton width="100px" variant="text" />
                    )}
                  </CustomStackFullWidth>
                ) : null}

                {data?.dm_tips !== null || data?.dm_tips !== 0 ? (
                  <CustomStackFullWidth
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography sx={rowLabelSx(theme)}>
                      {t("Delivery Man Tips")}
                    </Typography>
                    {data ? (
                      <Typography sx={rowValueSx(theme)}>
                        {data && getAmountWithSign(data?.dm_tips)}
                      </Typography>
                    ) : (
                      <Skeleton width="100px" variant="text" />
                    )}
                  </CustomStackFullWidth>
                ) : null}
                {data?.additional_charge !== null ||
                data?.additional_charge !== 0 ? (
                  <CustomStackFullWidth
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography sx={rowLabelSx(theme)}>
                      {t("Additional Charge")}
                    </Typography>
                    {data ? (
                      <Typography sx={rowValueSx(theme)}>
                        {data && getAmountWithSign(data?.additional_charge)}
                      </Typography>
                    ) : (
                      <Skeleton width="100px" variant="text" />
                    )}
                  </CustomStackFullWidth>
                ) : null}
                <Box
                  sx={{
                    borderTop: `1px solid ${theme.palette.divider}`,
                    pt: 1.5,
                  }}
                >
                  <CustomStackFullWidth
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography component="span" sx={rowLabelSx(theme, true)}>
                      {t("Total Amount")}
                      {data?.tax_status === "included" ? (
                        <Typography
                          component="span"
                          ml="4px"
                          fontSize="12px"
                          fontWeight="normal"
                          color={theme.palette.customColor.textSecondary}
                        >
                          {t("(Vat/Tax incl.)")}
                        </Typography>
                      ) : null}
                    </Typography>
                    {data ? (
                      <Typography sx={rowValueSx(theme, true)}>
                        {data && getAmountWithSign(data?.order_amount)}
                      </Typography>
                    ) : (
                      <Skeleton width="100px" variant="text" />
                    )}
                  </CustomStackFullWidth>
                </Box>
                {(trackOrderData?.order_status === "canceled" ||
                  trackOrderData?.order_status === "returned") &&
                trackOrderData?.parcel_cancellation?.before_pickup === 0 &&
                trackOrderData?.parcel_cancellation?.return_fee > 0 ? (
                  <CustomStackFullWidth
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography component="span" sx={rowLabelSx(theme)}>
                      {t("Return fee")}
                      <Typography
                        component="span"
                        sx={getReturnFeeTagSx(
                          theme,
                          trackOrderData?.order_status === "returned"
                        )}
                      >
                        {trackOrderData?.order_status === "returned"
                          ? t("Paid")
                          : t("Due")}
                      </Typography>
                    </Typography>
                    {data ? (
                      <Typography sx={rowValueSx(theme)}>
                        {data &&
                          getAmountWithSign(
                            trackOrderData?.parcel_cancellation?.return_fee
                          )}
                      </Typography>
                    ) : (
                      <Skeleton width="100px" variant="text" />
                    )}
                  </CustomStackFullWidth>
                ) : null}
                {trackOrderData?.order_status === "returned" &&
                  trackOrderData?.parcel_cancellation?.before_pickup === 0 &&
                  trackOrderData?.parcel_cancellation?.return_fee > 0 && (
                    <Box
                      sx={{
                        width: "100%",
                        borderTop: `1px solid ${theme.palette.divider}`,
                      }}
                    />
                  )}

                {trackOrderData?.order_status === "returned" &&
                trackOrderData?.parcel_cancellation?.before_pickup === 0 &&
                trackOrderData?.parcel_cancellation?.return_fee > 0 ? (
                  <CustomStackFullWidth
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography component="span" sx={rowLabelSx(theme, true)}>
                      {t("Grand Total Amount")}

                      {trackOrderData?.order_status === "returned" && (
                        <Typography
                          component="span"
                          sx={getReturnFeeTagSx(
                            theme,
                            trackOrderData?.order_status === "returned"
                          )}
                        >
                          {t("Paid")}
                        </Typography>
                      )}
                    </Typography>
                    {data ? (
                      <Typography sx={rowValueSx(theme, true)}>
                        {data &&
                          getAmountWithSign(
                            data?.order_amount +
                              trackOrderData?.parcel_cancellation?.return_fee
                          )}
                      </Typography>
                    ) : (
                      <Skeleton width="100px" variant="text" />
                    )}
                  </CustomStackFullWidth>
                ) : null}
              </Stack>
            </ParcelOrderSummaryBox>
            <Box mt={sectionGap}>
              <OrderActionActions
                trackData={trackOrderData}
                data={data}
                configData={configData}
                id={id}
                refetchOrderDetails={refetchOrderDetails}
                refetchTrackData={refetchTrackOrder}
                setOpenModal={setOpenModal}
              />
            </Box>
          </>
        ) : (
          <SummeryShimmer />
        )}
        {isLoggedIn && (
          <Stack
            direction="row"
            spacing={1}
            justifyContent="center"
            mt={sectionGap}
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
      <CustomModal
        openModal={openAdmin}
        handleClose={() => setOpenAdmin(false)}
        closeButton
      >
        <ChatWithAdmin
          automateMessageData={automateMessageData?.data}
          orderID={trackOrderData?.id}
        />
      </CustomModal>
    </Grid>
  );
};

export default ParcelOrderSummery;
