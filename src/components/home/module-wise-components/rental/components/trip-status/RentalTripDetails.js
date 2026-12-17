import {
  getPaymentCallbackFlag,
  withoutPaymentCallbackFlag,
} from "helper-functions/getPaymentCallbackFlag";
import InfoIcon from "@mui/icons-material/Info";
import LoadingButton from "@mui/lab/LoadingButton";
import {
  Button,
  ButtonBase,
  Grid,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha, Box } from "@mui/system";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { ProfileApi } from "api-manage/another-formated-api/profileApi";
import { onSingleErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import PushNotificationLayout from "components/PushNotificationLayout";
import { usePusherChannel } from "contexts/pusher-context";
import RentalPaymentMethod from "components/home/module-wise-components/rental/components/trip-status/RentalPaymentMethod";
import RentalReviewSheet from "components/home/module-wise-components/rental/components/trip-status/RentalReviewSheet";
import RentalSuccessModal from "components/home/module-wise-components/rental/components/trip-status/RentalSuccessModal";
import useMakePayment from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/details/useMakePayment";
import useClaimDeposit from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/details/useClaimDeposit";
import CustomModal from "components/modal";
import { getGuestId, getToken } from "helper-functions/getToken";
import useIsLoggedIn from "hooks/useIsLoggedIn";
import {
  followPaymentRedirect,
  getRedirectLink,
} from "helper-functions/paymentRedirect";
import { t } from "i18next";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useQuery } from "react-query";
import { CustomStackFullWidth } from "styled-components/CustomStyles.style";
import { useGetTripDetails } from "../../rental-api-manage/hooks/react-query/details/useGetTripDetails";
import RentalAdditionalNote from "../global/RentalAdditionalNote";
import RentalMap from "../global/RentalMap";
import RentalProceedtoCheckout from "../global/RentalProceedtoCheckout";
import TripStatusDetailsSkeleton from "../global/SkeletonLoaders/TripStatusDetailsSkeleton";
import RentalCancelBooking from "./RentalCancelBooking";
import { shouldShowBottomNav } from "helper-functions/shouldShowBottomNav";
import { useFixedBarClearance } from "../utils/useFixedBarClearance";
import RentalTripHeader from "./RentalTripHeader";
import RentalTripDeniedBanner from "./RentalTripDeniedBanner";
import RentalTripSummaryCard from "./RentalTripSummaryCard";
import RentalVehicleInfoCard from "./RentalVehicleInfoCard";
import RentalPaymentInfoCard from "./RentalPaymentInfoCard";
import RentalSecurityDepositCard from "./RentalSecurityDepositCard";
import RentalClaimDepositModal from "./RentalClaimDepositModal";
import RentalDepositFailedModal from "./RentalDepositFailedModal";
import RentalTripDocumentsCard from "./RentalTripDocumentsCard";
import RentalOfflineDepositDrawer from "./RentalOfflineDepositDrawer";
import RentalDepositSuccessModal from "./RentalDepositSuccessModal";
import RentalProviderCard from "./RentalProviderCard";
import RentalDriverCard from "./RentalDriverCard";
import RentalBillingSummaryCard from "./RentalBillingSummaryCard";
import RentalDepositMethodDrawer from "../rental-checkout/sections/RentalDepositMethodDrawer";
import { useSelector } from "react-redux";

// "Message To {name}" (Figma 5506-87131): the support icon for Nukkun.
const MessageLink = ({ name, onClick, support = false }) => (
  <ButtonBase
    onClick={onClick}
    sx={{ gap: "6px", borderRadius: "8px", px: "4px" }}
  >
    <Box
      component="i"
      className={`fi ${support ? "fi-sr-headset" : "fi-sr-comment-dots"}`}
      sx={{
        display: "flex",
        lineHeight: 1,
        fontSize: "24px",
        color: (theme) => theme.palette.text.info,
      }}
    />
    <Typography
      component="span"
      sx={{
        fontSize: "16px",
        fontWeight: 700,
        lineHeight: 1.1,
        letterSpacing: "-0.48px",
        color: (theme) => theme.palette.neutral[1050],
      }}
    >
      {t("Message To")}{" "}
      <Box
        component="span"
        sx={{
          textDecoration: "underline",
          color: (theme) => theme.palette.text.info,
        }}
      >
        {name}
      </Box>
    </Typography>
  </ButtonBase>
);

const RentalTripDetails = ({ configData, id, initialData }) => {
  const router = useRouter();
  const theme = useTheme();
  const isLoggedIn = useIsLoggedIn();
  const [openModal, setOpenModal] = useState(false);
  const [openReviewModal, setOpenReviewModal] = useState(false);
  const [openCancelModal, setOpenCancelModal] = useState(false);
  const [openPaymentModal, setOpenPaymentModal] = useState(false);
  // Keeps Proceed busy while the browser leaves for the payment gateway.
  const [redirecting, setRedirecting] = useState(false);
  const [openClaimDepositModal, setOpenClaimDepositModal] = useState(false);
  const [openOfflineDepositDrawer, setOpenOfflineDepositDrawer] =
    useState(false);
  const [openDepositSuccessModal, setOpenDepositSuccessModal] = useState(false);
  // The deposit-claim response (§10d): amount, claimed_at, processing_days.
  const [depositClaim, setDepositClaim] = useState(null);
  const { mutate: claimDeposit, isLoading: isClaimingDeposit } =
    useClaimDeposit();
  const [openFailedModal, setOpenFailedModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [switchToWallet, setSwitchToWallet] = useState(false);
  const [openSuccessModal, setOpenSuccessModal] = useState(false);
  const { modules } = useSelector((state) => state.configData);
  // The gateway's result, also when it was glued onto another parameter.
  const paymentFlag = getPaymentCallbackFlag(router.query, router.asPath);

  useEffect(() => {
    // A gateway that failed or was cancelled returns with `flag`; show only
    // the failed popup then, not the booking success one.
    if (
      withoutPaymentCallbackFlag(router.query).from === '"place_order"' &&
      paymentFlag !== "fail" &&
      paymentFlag !== "cancel"
    ) {
      setOpenSuccessModal(true);
    }
  }, [router.query.from, paymentFlag]);

  useEffect(() => {
    if (!router.isReady) return;
    if (paymentFlag === "fail" || paymentFlag === "cancel") {
      setOpenFailedModal(true);
    }
  }, [router.isReady, paymentFlag]);

  const closeFailedModal = () => {
    setOpenFailedModal(false);
    if (paymentFlag) {
      router.replace(
        {
          pathname: router.pathname,
          query: withoutPaymentCallbackFlag(router.query),
        },
        undefined,
        { shallow: true }
      );
    }
  };

  const tripReturnUrl = () => {
    const url = new URL(window.location.href);
    // `orderTabModule` stays: on /profile it is what opens this as a trip.
    ["flag", "status", "payment_status", "from"].forEach(
      (key) => url.searchParams.delete(key)
    );
    return url.toString();
  };

  const userOnSuccessHandler = (res) => {};

  const { data: customerData } = useQuery(
    ["profile-info"],
    ProfileApi.profileInfo,
    {
      onSuccess: userOnSuccessHandler,
      onError: onSingleErrorResponse,
    }
  );

  const { mutate, isLoading } = useMakePayment();

  const {
    data: tripDetails,
    refetch: refetchData,
    isLoading: isLoadingTripDetails,
    isError: isTripDetailsError,
  } = useGetTripDetails(id, initialData);

  useEffect(() => {
    if (id) refetchData();
  }, [id]);

  // The provider changes the trip (accepts, assigns, completes) while this page
  // is open: a notification on the customer's channel reloads the trip, as the
  // order page does. Chat and referral messages don't concern the trip, and a
  // notification that names another trip is ignored.
  const { channel } = usePusherChannel();
  useEffect(() => {
    if (!channel || !id) return;
    const handleNotification = (raw) => {
      let data = raw;
      if (typeof raw === "string") {
        try {
          data = JSON.parse(raw);
        } catch {
          return;
        }
      }
      if (!data || ["message", "referral_code"].includes(data.type)) return;
      const named = data.trip_id ?? data.order_id;
      if (named != null && String(named) !== String(id)) return;
      refetchData();
    };
    channel.bind("notification", handleNotification);
    return () => channel.unbind("notification", handleNotification);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel, id]);

  const isReviewBtnShow = tripDetails?.vehicle_identity?.some(
    (item) => !item?.rating
  );

  const trip_id = tripDetails?.id;
  const vehicle_identity = tripDetails?.vehicle_identity;

  const handlePayment = (overrideMethod) => {
    const activeMethod = overrideMethod ?? paymentMethod;
    // The profile page opens a trip only when told the module is rental.
    const rentalModuleId = modules?.find(
      (item) => item.module_type === "rental"
    )?.id;
    const callBackUrl = `${window.location.origin}/profile?page=my-orders${
      rentalModuleId ? `&orderTabModule=${rentalModuleId}` : ""
    }&orderId=${tripDetails?.id}`;

    // API §10a: `payment_gateway` only names a gateway (digital / partial);
    // `guest_id` only for guests.
    const createPaymentObject = ({ paymentMethod, gateway = null }) => ({
      trip_id: tripDetails?.id,
      payment_method: paymentMethod,
      payment_gateway: gateway || undefined,
      callback_url: callBackUrl,
      payment_platform: "web",
      guest_id: getToken() ? undefined : getGuestId(),
    });

    const handleMutate = (paymentObject) =>
      mutate(paymentObject, {
        onSuccess: async (response) => {
          const settlesInPlace =
            paymentObject.payment_method === "cash_payment" ||
            paymentObject.payment_method === "wallet";

          if (settlesInPlace) {
            // Cash on a trip with a deposit only records the method: the API
            // says to show its message (the provider confirms it later).
            if (response?.message) toast.success(response.message);
            await refetchData();
          } else {
            // A gateway answers with the redirect link inside `content`, so the
            // payload itself is an object — pushing it handed Next a Url with
            // no pathname and the gateway hop went nowhere.
            const redirect = getRedirectLink(response);
            if (!redirect) {
              toast.error(t("Payment gateway did not return a redirect link."));
              return;
            }
            setRedirecting(true);
            followPaymentRedirect(redirect, router);
            return;
          }
          setOpenPaymentModal(false);
          closeFailedModal();
        },
        onError: onSingleErrorResponse,
      });

    // Case 1: Cash or Wallet payment (rental never supports partial payment)
    if (activeMethod === "cash_payment" || activeMethod === "wallet") {
      const paymentObject = createPaymentObject({
        paymentMethod: activeMethod,
      });
      return handleMutate(paymentObject);
    }

    // Case 2: Digital payment (rental never supports partial payment)
    if (
      activeMethod !== "partial_payment" &&
      activeMethod !== "wallet" &&
      activeMethod !== "cash_payment"
    ) {
      const paymentObject = createPaymentObject({
        paymentMethod: "digital_payment",
        gateway: activeMethod,
      });
      return handleMutate(paymentObject);
    }
  };

  const tripDetailsTotalPrice = () => {
    if (!tripDetails?.trip_details?.length) return 0;
    const total = tripDetails.trip_details.reduce((sum, trip) => {
      const price = trip?.calculated_price || 0;
      return sum + price;
    }, 0);

    return total;
  };

  const tripCost = tripDetailsTotalPrice();

  const handleClick = () => {
    router.push({
      pathname: "/profile",
      query: {
        page: "inbox",
        type: "vendor",
        id: tripDetails?.provider?.id,
        routeName: "store_id",
        storeId: tripDetails?.provider?.id,
        chatFrom: "true",
        deliveryman_name: tripDetails?.provider?.name,
        deliveryManData_image: tripDetails?.provider?.logo_full_url,
      },
    });
  };

  // "Message To Nukkun": the customer's support inbox with the admin.
  const handleAdminChat = () => {
    router.push({
      pathname: "/profile",
      query: {
        page: "inbox",
        type: "admin",
        id: "admin",
        routeName: "admin_id",
        chatFrom: "true",
        orderId: tripDetails?.id,
      },
    });
  };

  const handleCloseSuccessModal = () => {
    const { from, ...remainingQueries } = router.query;
    // Replace: an entry that keeps `from` would reopen this modal on going back.
    router.replace(
      {
        pathname: router.pathname,
        query: remainingQueries,
      },
      undefined,
      { shallow: true }
    );
    setOpenSuccessModal(false);
  };

  const buttonContent = (tripStatus) => {
    if (tripDetails?.payment_status === "paid" && tripStatus === "completed") {
      return (
        <Stack direction="row" spacing={2} width="100%">
          {isReviewBtnShow &&
            isLoggedIn &&
            tripDetails?.provider?.reviews_section && (
              <Button
                variant="outlined"
                color="primary"
                onClick={() => setOpenReviewModal(true)}
                sx={{ width: "100%" }}
              >
                {t("Give Review")}
              </Button>
            )}
        </Stack>
      );
    }

    switch (tripStatus) {
      case "pending":
        if (!isLoggedIn) return null;
        return (
          <Button
            fullWidth
            onClick={() => setOpenCancelModal(true)}
            sx={{
              height: "40px",
              borderRadius: "8px",
              textTransform: "capitalize",
              fontSize: "16px",
              fontWeight: 700,
              letterSpacing: "-0.48px",
              color: (theme) => theme.palette.error.danger,
              backgroundColor: (theme) => theme.palette.error.dangerTertiary,
              "&:hover": {
                backgroundColor: (theme) => theme.palette.error.dangerLight,
              },
            }}
          >
            {t("Cancel Request")}
          </Button>
        );
      case "completed":
      case "payment_failed":
      case "failed":
        if (!isLoggedIn) return null;
        return (
          <RentalProceedtoCheckout
            rentalUserData={{
              total_cart_price: tripDetails?.trip_amount,
            }}
            textKey="trip-status"
            onClick={() => {
              setOpenPaymentModal(true);
            }}
            hover={{
              background: (theme) => alpha(theme.palette.primary.dark, 0.9),
            }}
            border={(theme) => `1px solid ${theme.palette.neutral[200]}`}
            backgroundColor={(theme) => theme.palette.primary.main}
            color={(theme) => theme.palette.neutral[100]}
            text="Pay Now"
          />
        );

      default:
        return null;
    }
  };

  const activityStatus =
    tripDetails?.trip_status === "failed" ||
    tripDetails?.trip_status === "payment_failed" ||
    tripDetails?.payment_status === "failed" ||
    tripDetails?.payment_status === "payment_failed"
      ? "payment_failed"
      : tripDetails?.trip_status || tripDetails?.payment_status;

  // Phones: Cancel Request stays fixed to the bottom of the screen.
  const showCancelBar = activityStatus === "pending" && isLoggedIn;
  const cancelBarRef = useFixedBarClearance(showCancelBar);

  // Self-driven security deposit still unpaid (its payment after booking
  // failed or was skipped): pay it here (API §10a, `payment_for=deposit`);
  // the provider can't confirm the trip until it is paid.
  const { configData: storeConfig } = useSelector((state) => state.configData);
  const paymentConfig = configData ?? storeConfig;
  const [depositDrawerOpen, setDepositDrawerOpen] = useState(false);
  const depositUnpaid =
    tripDetails?.driven_by === "self" &&
    (tripDetails?.deposit?.status ?? tripDetails?.deposit_status) ===
      "unpaid" &&
    tripDetails?.trip_status !== "canceled" &&
    Number(tripDetails?.security_deposit) > 0;
  const depositGateways = paymentConfig?.active_payment_method_list ?? [];
  // A failed gateway return can only be the deposit while it is unpaid and
  // the trip isn't completed: the fare is paid only after completion (§10a).
  const depositPaymentFailed =
    depositUnpaid && tripDetails?.trip_status !== "completed";
  const walletBalance =
    customerData?.data?.wallet_balance != null
      ? Number(customerData.data.wallet_balance)
      : undefined;
  const handlePayDeposit = (method) => {
    if (!method) return;
    mutate(
      {
        trip_id: tripDetails?.id,
        payment_for: "deposit",
        payment_method: method.method,
        payment_gateway: method.gateway ?? undefined,
        // Back to this trip (the page lives at /profile?page=my-orders&orderId=…);
        // only the old gateway result is dropped.
        callback_url: tripReturnUrl(),
        payment_platform: "web",
        guest_id: getToken() ? undefined : getGuestId(),
      },
      {
        onSuccess: async (response) => {
          if (method.method === "digital_payment") {
            const redirect = getRedirectLink(response);
            if (redirect) {
              followPaymentRedirect(redirect, router);
              return;
            }
          }
          if (response?.message) toast.success(response.message);
          await refetchData();
        },
        onError: onSingleErrorResponse,
      }
    );
  };

  // The held deposit can be claimed once the trip is completed with the fare
  // paid, or cancelled (API §9). `deposit.claimable` says so when sent.
  const depositAmount =
    tripDetails?.deposit?.amount ?? tripDetails?.security_deposit;

  // POST deposit-claim (§10d); on success the trip's deposit reads `claimed`.
  const submitDepositClaim = (payload) =>
    claimDeposit(
      { trip_id: tripDetails?.id, ...payload },
      {
        onSuccess: (response) => {
          setDepositClaim(response);
          setOpenClaimDepositModal(false);
          setOpenOfflineDepositDrawer(false);
          setOpenDepositSuccessModal(true);
          refetchData();
        },
        onError: onSingleErrorResponse,
      }
    );

  const isDepositClaimable =
    tripDetails?.deposit && typeof tripDetails.deposit.claimable === "boolean"
      ? tripDetails.deposit.claimable
      : tripDetails?.driven_by === "self" &&
        tripDetails?.deposit_status === "paid" &&
        Number(tripDetails?.security_deposit) > 0 &&
        ((tripDetails?.trip_status === "completed" &&
          tripDetails?.payment_status === "paid") ||
          tripDetails?.trip_status === "canceled");

  return (
    <PushNotificationLayout pathName="profile" refetchTrackOrder={refetchData}>
      {isLoadingTripDetails ? (
        <TripStatusDetailsSkeleton />
      ) : (
        <CustomStackFullWidth
          mb="2rem"
          sx={{
            backgroundColor: "background.paper",
            borderRadius: { xs: 0, md: "12px" },
            pb: "20px",
          }}
        >
          {tripDetails && (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: { xs: "4px", md: "10px" },
              }}
            >
              <RentalTripHeader
                tripDetails={tripDetails}
                activityStatus={activityStatus}
              />
              {tripDetails?.trip_status === "canceled" && (
                <Box
                  sx={{
                    padding: {
                      xs: "0 16px",
                      sm: "0 20px 0 25px",
                      md: "0 20px 0 25px",
                    },
                  }}
                >
                  <RentalTripDeniedBanner
                    canceledBy={tripDetails?.canceled_by}
                    reason={tripDetails?.cancellation_reason}
                    note={tripDetails?.cancellation_note}
                  />
                </Box>
              )}
              <Grid
                container
                spacing={3.5}
                sx={{
                  padding: {
                    xs: "0 16px",
                    sm: "0 20px 0 25px",
                    md: "0 20px 0 25px",
                  },
                }}
              >
                <Grid item xs={12} md={7}>
                  <RentalTripSummaryCard
                    tripDetails={tripDetails}
                    onMapView={() => setOpenModal(true)}
                  />
                  <RentalVehicleInfoCard tripDetails={tripDetails} />
                  <RentalPaymentInfoCard tripDetails={tripDetails} />
                  <RentalSecurityDepositCard
                    tripDetails={tripDetails}
                    claimable={isDepositClaimable}
                    gateways={depositGateways}
                  />
                  <RentalTripDocumentsCard
                    documents={tripDetails?.customer_documents}
                  />
                  {tripDetails?.trip_note && (
                    <RentalAdditionalNote
                      text={tripDetails?.trip_note}
                      isShowTextArea={false}
                    />
                  )}
                </Grid>
                <Grid item xs={12} md={5}>
                  <Box
                    sx={{
                      position: { xs: "static", md: "sticky" },
                      top: { md: "80px" },
                      minHeight: {
                        xs: "100%",
                        md: "auto",
                      },
                    }}
                  >
                    <RentalProviderCard tripDetails={tripDetails} />
                    <RentalDriverCard tripDetails={tripDetails} />
                    <RentalBillingSummaryCard
                      tripCost={tripCost}
                      tripDetails={tripDetails}
                    />
                    <Box
                      ref={cancelBarRef}
                      sx={{
                        mb: 2.5,
                        ...(showCancelBar && {
                          [theme.breakpoints.down("md")]: {
                            position: "fixed",
                            left: 0,
                            right: 0,
                            bottom: shouldShowBottomNav(router) ? "65px" : 0,
                            zIndex: theme.zIndex.appBar,
                            mb: 0,
                            px: "16px",
                            pt: "12px",
                            pb: "calc(12px + env(safe-area-inset-bottom))",
                            borderTop: `1px solid ${theme.palette.customColor.tagBg}`,
                            backgroundColor: theme.palette.background.paper,
                          },
                        }),
                      }}
                    >
                      {buttonContent(activityStatus)}
                    </Box>
                    {depositUnpaid && isLoggedIn && (
                      <LoadingButton
                        fullWidth
                        variant="contained"
                        loading={isLoading}
                        onClick={() => setDepositDrawerOpen(true)}
                        sx={{
                          mb: 2.5,
                          height: "40px",
                          borderRadius: "8px",
                          textTransform: "none",
                          fontSize: "16px",
                          fontWeight: 700,
                          boxShadow: "none",
                          "&:hover": { boxShadow: "none" },
                        }}
                      >
                        {t("Pay Security Deposit")} (
                        {getAmountWithSign(tripDetails?.security_deposit)})
                      </LoadingButton>
                    )}
                    {isDepositClaimable && isLoggedIn && (
                      <Button
                        fullWidth
                        variant="contained"
                        onClick={() => setOpenClaimDepositModal(true)}
                        sx={{
                          mb: 2.5,
                          height: "40px",
                          borderRadius: "8px",
                          textTransform: "none",
                          fontSize: "16px",
                          fontWeight: 700,
                          backgroundColor: (theme) =>
                            theme.palette.primary.main,
                          boxShadow: "none",
                          "&:hover": {
                            backgroundColor: (theme) =>
                              theme.palette.primary.dark,
                            boxShadow: "none",
                          },
                        }}
                      >
                        {t("Claim Security Deposit Money")}
                      </Button>
                    )}
                    {isLoggedIn && (
                      <Stack alignItems="center" gap="12px">
                        {tripDetails?.provider?.chat ? (
                          <MessageLink
                            name={tripDetails?.provider?.name}
                            onClick={handleClick}
                          />
                        ) : null}
                        <MessageLink
                          name={paymentConfig?.business_name}
                          onClick={handleAdminChat}
                          support
                        />
                      </Stack>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}
          {!tripDetails && (isTripDetailsError || !isLoadingTripDetails) && (
            <Stack
              alignItems="center"
              textAlign="center"
              spacing={2}
              sx={{ py: { xs: "40px", md: "80px" }, px: "16px" }}
            >
              <Typography variant="h5">
                {t("Trip not found")}
              </Typography>
              <Typography sx={{ color: "neutral.500" }}>
                {t("This trip doesn't exist or you don't have access to it.")}
              </Typography>
              <Button
                variant="contained"
                onClick={() =>
                  router.push({
                    pathname: "/profile",
                    query: { page: "my-orders" },
                  })
                }
              >
                {t("Back to My Trips")}
              </Button>
            </Stack>
          )}
        </CustomStackFullWidth>
      )}

      <CustomModal
        openModal={openModal}
        handleClose={() => setOpenModal(false)}
      >
        <Box sx={{ width: { xs: "300px", md: "700px", padding: ".8rem" } }}>
          <RentalMap
            location={{
              latitude: tripDetails?.destination_location?.latitude,
              longitude: tripDetails?.destination_location?.longitude,
            }}
            height="400px"
            locations={{
              destination: tripDetails?.destination_location,
              pickup: tripDetails?.pickup_location,
            }}
          />
        </Box>
      </CustomModal>

      <CustomModal
        openModal={openCancelModal}
        handleClose={() => setOpenCancelModal(false)}
      >
        <RentalCancelBooking
          tripDetails={tripDetails}
          refetchData={refetchData}
          handleClose={() => setOpenCancelModal(false)}
        />
      </CustomModal>

      <CustomModal
        openModal={openPaymentModal}
        handleClose={() => setOpenPaymentModal(false)}
      >
        <RentalPaymentMethod
          tripDetails={tripDetails}
          refetchData={refetchData}
          handleClose={() => setOpenPaymentModal(false)}
          paymentMethod={paymentMethod}
          setPaymentMethod={setPaymentMethod}
          setSwitchToWallet={setSwitchToWallet}
          customerData={customerData}
          payableAmount={tripDetails?.trip_amount}
          switchToWallet={switchToWallet}
          handlePayment={handlePayment}
          isLoading={isLoading || redirecting}
          tripCost={tripCost}
        />
      </CustomModal>

      <CustomModal
        openModal={openClaimDepositModal}
        handleClose={() => setOpenClaimDepositModal(false)}
      >
        <RentalClaimDepositModal
          depositAmount={depositAmount}
          claimOptions={tripDetails?.deposit?.claim_options}
          isLoading={isClaimingDeposit}
          onClose={() => setOpenClaimDepositModal(false)}
          onConfirm={(method) => {
            if (method === "offline") {
              setOpenClaimDepositModal(false);
              setOpenOfflineDepositDrawer(true);
            } else {
              submitDepositClaim({ method: "wallet" });
            }
          }}
        />
      </CustomModal>

      <RentalOfflineDepositDrawer
        open={openOfflineDepositDrawer}
        onClose={() => setOpenOfflineDepositDrawer(false)}
        depositAmount={depositAmount}
        isLoading={isClaimingDeposit}
        onSubmit={({ offlineMethodId, offlineInfo }) =>
          submitDepositClaim({
            method: "offline",
            offline_method_id: offlineMethodId,
            offline_info: offlineInfo,
          })
        }
      />

      <CustomModal
        openModal={openDepositSuccessModal}
        handleClose={() => setOpenDepositSuccessModal(false)}
      >
        <RentalDepositSuccessModal
          depositAmount={depositClaim?.amount ?? depositAmount}
          claimedAt={depositClaim?.claimed_at}
          processingDays={
            depositClaim?.processing_days ??
            tripDetails?.deposit?.processing_days
          }
          onClose={() => setOpenDepositSuccessModal(false)}
        />
      </CustomModal>

      <CustomModal
        openModal={openFailedModal && !!tripDetails && depositPaymentFailed}
        handleClose={closeFailedModal}
      >
        <RentalDepositFailedModal
          tripId={tripDetails?.id ?? id}
          amount={Number(tripDetails?.security_deposit) || 0}
          onClose={closeFailedModal}
          onRetry={() => {
            closeFailedModal();
            setDepositDrawerOpen(true);
          }}
        />
      </CustomModal>

      <CustomModal
        openModal={openFailedModal && !!tripDetails && !depositPaymentFailed}
        handleClose={closeFailedModal}
      >
        <Stack
          width="100%"
          alignItems="center"
          justifyContent="center"
          spacing={1}
          p={{ xs: "2rem 1.5rem", md: "2rem 6rem" }}
          borderRadius="20px"
        >
          <InfoIcon
            sx={{
              fontSize: "50px",
              color: (theme) => theme.palette.error.main,
            }}
          />
          <Stack spacing={2} alignItems="center" textAlign="center">
            <Typography
              fontWeight="500"
              fontSize="1rem"
              color={theme.palette.primary.main}
            >
              {`${t("Trip")} #${tripDetails?.id ?? id}`}
            </Typography>
            <Typography
              component="span"
              backgroundColor={alpha(theme.palette.error.light, 0.3)}
              fontSize="18px"
              fontWeight="600"
              color={theme.palette.error.main}
              padding="5px 10px"
              borderRadius="5px"
            >
              {t("Payment failed !!")}
            </Typography>
            <Box
              sx={{
                padding: "1rem",
                borderRadius: "5px",
                backgroundColor: alpha(theme.palette.neutral[600], 0.1),
                minWidth: "235px",
              }}
            >
              <Typography fontSize="0.9rem" color={theme.palette.neutral[700]}>
                {t("Due Amount")}
              </Typography>
              <Typography
                fontSize="20px"
                fontWeight="700"
                color={theme.palette.neutral[1000]}
              >
                {getAmountWithSign(tripDetails?.trip_amount)}
              </Typography>
            </Box>
            <Typography sx={{ maxWidth: "235px" }}>
              {t(
                "Please choose an option from below to continue with this trip"
              )}
            </Typography>
            <Button
              variant="contained"
              disabled={isLoading}
              onClick={() => {
                closeFailedModal();
                setOpenPaymentModal(true);
              }}
              sx={{ maxWidth: "250px" }}
            >
              {t("Pay Now")}
            </Button>
            <LoadingButton
              loading={isLoading}
              variant="contained"
              fullWidth
              onClick={() => handlePayment("cash_payment")}
              sx={{ maxWidth: "250px" }}
            >
              {t("Switch to Cash Payment")}
            </LoadingButton>
          </Stack>
        </Stack>
      </CustomModal>

      <RentalReviewSheet
        open={openReviewModal}
        onClose={() => setOpenReviewModal(false)}
        tripId={trip_id}
        vehicleIdentity={vehicle_identity}
        tripLines={tripDetails?.trip_details}
        refetchTripDetails={refetchData}
      />

      <CustomModal
        openModal={openSuccessModal}
        handleClose={handleCloseSuccessModal}
      >
        <RentalSuccessModal
          tripDetails={tripDetails}
          handleCloseSuccessModal={handleCloseSuccessModal}
        />
      </CustomModal>
      <RentalDepositMethodDrawer
        open={depositDrawerOpen}
        onClose={() => setDepositDrawerOpen(false)}
        value={null}
        onChange={handlePayDeposit}
        gateways={depositGateways}
        walletAvailable={
          isLoggedIn && paymentConfig?.customer_wallet_status === 1
        }
        walletBalance={walletBalance}
        amount={Number(tripDetails?.security_deposit) || 0}
      />
    </PushNotificationLayout>
  );
};

export default RentalTripDetails;
