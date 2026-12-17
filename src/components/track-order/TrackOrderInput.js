import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import {
  CustomPaperBigCard,
  CustomStackFullWidth,
} from "styled-components/CustomStyles.style";
import {
  CircularProgress,
  Grid,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import { t } from "i18next";
import CustomTextFieldWithFormik from "../form-fields/CustomTextFieldWithFormik";
import CustomPhoneInput from "../custom-component/CustomPhoneInput";
import { useFormik } from "formik";
import * as Yup from "yup";
import { setGuestUserInfo } from "redux/slices/guestUserInfo";
import { getLanguage, getModule } from "helper-functions/getLanguage";
import { PrimaryButton } from "../Map/map.style";
import TrackOrderDetails from "./TrackOrderDetails";
import { getGuestId, getToken } from "helper-functions/getToken";
import useGetTrackOrderData from "../../api-manage/hooks/react-query/order/useGetTrackOrderData";
import { useDispatch, useSelector } from "react-redux";

import { useGetTripDetails } from "api-manage/hooks/react-query/useGetTripDetails";
import useGetServiceBookingTrack from "components/home/module-wise-components/service/service-api-manage/hooks/react-query/booking/useGetServiceBookingTrack";
import useIsLoggedIn from "hooks/useIsLoggedIn";

const BOOKING_STATUS_TO_ORDER_STATUS = {
  pending: "pending",
  confirmed: "confirmed",
  ongoing: "processing",
  completed: "delivered",
};

const mapBookingToTrackOrderData = (booking) =>
  booking && {
    id: booking.id,
    order_amount: booking.amount?.booking_amount,
    order_status: BOOKING_STATUS_TO_ORDER_STATUS[booking.booking_status],
    booking_status: booking.booking_status,
    otp: booking.otp,
    module_type: "service",
    store: { name: booking.provider?.name },
    delivery_address: { address: booking.service_location?.address },
    confirmed: booking.status_history?.confirmed,
    processing: booking.status_history?.ongoing,
    delivered: booking.status_history?.completed,
  };

const TRIP_STATUS_TO_ORDER_STATUS = {
  pending: "pending",
  confirmed: "confirmed",
  ongoing: "processing",
  completed: "delivered",
};

const mapTripToTrackOrderData = (trip) =>
  trip && {
    id: trip.id,
    order_amount: trip.trip_amount,
    order_status: TRIP_STATUS_TO_ORDER_STATUS[trip.trip_status],
    trip_status: trip.trip_status,
    payment_status: trip.payment_status,
    module_type: "rental",
    store: { name: trip.provider?.name },
    delivery_address: {
      address:
        trip.destination_location?.address ?? trip.pickup_location?.address,
    },
  };

const TrackOrderInput = ({ configData, pt = "62px", initialOrderId }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const router = useRouter();
  const isLoggedIn = useIsLoggedIn();
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [trackInlineError, setTrackInlineError] = useState("");
  const { selectedModule } = useSelector((state) => state.utilsData);
  const isServiceModule = selectedModule?.module_type === "service";
  const isRentalModule = selectedModule?.module_type === "rental";

  useEffect(() => {
    // WhatsApp deep links (/track-order/<id>) keep the tracking page open even
    // for signed-in users so the prefilled order can be looked up right away.
    if (isLoggedIn && !initialOrderId) {
      router.replace({ pathname: "/profile", query: { page: "my-orders" } });
    }
  }, [isLoggedIn, initialOrderId]);

  const trackOrderFormik = useFormik({
    initialValues: {
      order_id: initialOrderId ? String(initialOrderId) : "",
      contact_person_number: "",
    },
    validationSchema: Yup.object().shape({
      order_id: Yup.string().trim().required(t("This field is required")),
    }),
    onSubmit: async (values, helpers) => {
      try {
        setTrackInlineError("");
        dispatch(setGuestUserInfo(values));
        setShowOrderDetails(true);
        if (getModule()?.module_type === "rental") {
          refetchData();
        } else if (getModule()?.module_type === "service") {
          refetchServiceBookingTrack();
        } else {
          refetchTrackOrder();
        }
      } catch (err) {}
    },
  });
  const lanDirection = getLanguage() ? getLanguage() : "ltr";
  const nameHandler = (value) => {
    trackOrderFormik.setFieldValue("order_id", value);
  };
  const numberHandler = (value) => {
    trackOrderFormik.setFieldValue("contact_person_number", `+${value}`);
  };
  useEffect(() => {
    setTrackInlineError("");
  }, [
    trackOrderFormik.values.order_id,
    trackOrderFormik.values.contact_person_number,
  ]);
  const guestId = getGuestId();
  const handleSuccess = () => {
    setShowOrderDetails(true);
  };
  const {
    refetch: refetchTrackOrder,
    data: trackOrderData,
    isLoading,
    isError: trackOrderIsError,
    error: trackOrderError,
  } = useGetTrackOrderData(
    trackOrderFormik?.values?.order_id,
    trackOrderFormik?.values?.contact_person_number,
    guestId,
    setShowOrderDetails,
    handleSuccess,
    { suppressAuthToast: true },
  );
  const {
    data: tripDetails,
    refetch: refetchData,
    isFetching,
    isError: tripIsError,
  } = useGetTripDetails(trackOrderFormik?.values?.order_id);

  const {
    refetch: refetchServiceBookingTrack,
    data: serviceBookingTrackData,
    isError: serviceBookingTrackIsError,
    isFetching: isServiceBookingTrackFetching,
  } = useGetServiceBookingTrack(
    {
      bookingId: trackOrderFormik?.values?.order_id,
      contactNumber: trackOrderFormik?.values?.contact_person_number,
    },
    false,
  );

  useEffect(() => {
    if (serviceBookingTrackIsError) setShowOrderDetails(false);
  }, [serviceBookingTrackIsError]);

  useEffect(() => {
    if (tripIsError) setShowOrderDetails(false);
  }, [tripIsError]);

  useEffect(() => {
    if (!initialOrderId) return;
    const orderId = String(initialOrderId);
    if (trackOrderFormik.values.order_id !== orderId) {
      trackOrderFormik.setFieldValue("order_id", orderId, false);
    }
    if (!getToken()) return;

    setShowOrderDetails(true);
    if (getModule()?.module_type === "rental") {
      refetchData();
    } else if (getModule()?.module_type === "service") {
      refetchServiceBookingTrack();
    } else {
      refetchTrackOrder();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOrderId]);

  const autoFillDoneRef = useRef(false);
  const pendingAutoSearchRef = useRef(false);

  useEffect(() => {
    if (!router.isReady || autoFillDoneRef.current) return;
    const { order_id: urlOrderId, phone: urlPhone } = router.query;
    if (!urlOrderId || !urlPhone) return;

    autoFillDoneRef.current = true;
    pendingAutoSearchRef.current = true;
    trackOrderFormik.setValues({
      order_id: String(urlOrderId),
      contact_person_number: String(urlPhone),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady]);

  useEffect(() => {
    if (!pendingAutoSearchRef.current) return;
    const { order_id, contact_person_number } = trackOrderFormik.values;
    if (!order_id || !contact_person_number) return;

    pendingAutoSearchRef.current = false;
    dispatch(setGuestUserInfo(trackOrderFormik.values));
    setShowOrderDetails(true);
    if (getModule()?.module_type === "rental") {
      refetchData();
    } else if (getModule()?.module_type === "service") {
      refetchServiceBookingTrack();
    } else {
      refetchTrackOrder();
    }
  }, [
    trackOrderFormik.values.order_id,
    trackOrderFormik.values.contact_person_number,
  ]);

  const isSearching = isServiceModule
    ? isServiceBookingTrackFetching
    : isRentalModule
    ? isFetching
    : isLoading;

  const resolvedTrackOrderData = isServiceModule
    ? mapBookingToTrackOrderData(serviceBookingTrackData)
    : isRentalModule
    ? mapTripToTrackOrderData(tripDetails)
    : trackOrderData;

  const trackCopy = isRentalModule
    ? {
        title: t("Track Your Trip"),
        subtitle: t("Enter your trip ID and phone number to get live updates"),
        placeholder: t("Enter your trip id"),
        label: t("Trip Id"),
        button: t("Search Trip"),
      }
    : isServiceModule
    ? {
        title: t("Track Your Booking"),
        subtitle: t(
          "Enter your booking ID and phone number to get live updates",
        ),
        placeholder: t("Enter your booking id"),
        label: t("Booking Id"),
        button: t("Search Booking"),
      }
    : {
        title: t("Track Your Order"),
        subtitle: t("Enter your order ID and phone number to get live updates"),
        placeholder: t("Enter your order id"),
        label: t("Order Id"),
        button: t("Search Order"),
      };

  const trackFailed = isRentalModule
    ? tripIsError
    : isServiceModule
    ? serviceBookingTrackIsError
    : trackOrderIsError;

  useEffect(() => {
    if (trackFailed) {
      const errorCode = trackOrderError?.response?.data?.errors?.[0]?.code;
      const errorMessage = trackOrderError?.response?.data?.errors?.[0]?.message;
      if (!isRentalModule && !isServiceModule && errorCode === "auth-001" && errorMessage) {
        setTrackInlineError(errorMessage);
      } else {
        setTrackInlineError(
          t("No tracking information found for this {{label}}", {
            label: trackCopy.label,
          }),
        );
      }
    }
  }, [trackFailed]);

  return (
    <CustomStackFullWidth pt={pt} spacing={2}>
      <Stack
        spacing={3}
        alignItems="center"
        sx={{
          width: "100%",
          backgroundColor: "background.paper",
          borderRadius: "12px",
          boxShadow: (theme) => theme.shadows[1],
          py: { xs: 3, lg: 6 },
          px: { xs: 2, lg: 8 },
        }}
      >
        {/* Title */}
        <Stack spacing={1} alignItems="center">
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: { xs: "24px", md: "32px" },
              lineHeight: 1.1,
              letterSpacing: "-0.64px",
              color: "neutral.1050",
              textAlign: "center",
            }}
          >
            {trackCopy.title}
          </Typography>
          <Typography
            sx={{
              fontWeight: 400,
              fontSize: "16px",
              lineHeight: 1.3,
              letterSpacing: "-0.48px",
              color: "neutral.500",
              textAlign: "center",
            }}
          >
            {trackCopy.subtitle}
          </Typography>
        </Stack>

        {/* Form */}
        <form
          noValidate
          onSubmit={trackOrderFormik.handleSubmit}
          style={{ width: "100%" }}
        >
          <Grid container spacing={2} paddingX={{ xs: ".5rem", md: "1rem" }}>
            <Grid item xs={12} md={5}>
              <CustomTextFieldWithFormik
                placeholder={trackCopy.placeholder}
                required="true"
                type="text"
                label={trackCopy.label}
                touched={trackOrderFormik.touched.order_id}
                errors={trackOrderFormik.errors.order_id}
                fieldProps={trackOrderFormik.getFieldProps("order_id")}
                onChangeHandler={nameHandler}
                value={trackOrderFormik.values.order_id}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <CustomPhoneInput
                value={trackOrderFormik.values.contact_person_number}
                onHandleChange={numberHandler}
                initCountry={configData?.country}
                touched={trackOrderFormik.touched.contact_person_number}
                errors={trackOrderFormik.errors.contact_person_number}
                rtlChange="true"
                lanDirection={lanDirection}
                height="45px"
                borderRadius="8px"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography
                sx={{
                  fontWeight: 400,
                  fontSize: "16px",
                  lineHeight: "110%",
                  marginBottom: "6px",
                  visibility: "hidden",
                  display: { xs: "none", md: "block" },
                }}
              >
                {trackCopy.label}
              </Typography>
              <PrimaryButton type="submit" disabled={isSearching}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="center"
                  gap="6px"
                  sx={{ whiteSpace: "nowrap" }}
                >
                  {isSearching ? (
                    <CircularProgress size={15} color="inherit" />
                  ) : (
                    <i
                      className="fi fi-rr-search"
                      style={{ fontSize: 15, lineHeight: 1, display: "flex" }}
                    />
                  )}
                  {trackCopy.button}
                </Stack>
              </PrimaryButton>
            </Grid>
          </Grid>

          {trackInlineError && (
            <Stack
              direction="row"
              alignItems="flex-start"
              gap={0.75}
              sx={{
                mt: 2,
                mx: { xs: ".5rem", md: "1rem" },
                backgroundColor: alpha(theme.palette.error.main, 0.06),
                border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`,
                borderRadius: "8px",
                px: { xs: 1.25, md: 1.5 },
                py: { xs: 0.75, md: 1 },
              }}
            >
              <i
                className="fi fi-rr-triangle-warning"
                style={{
                  fontSize: "13px",
                  lineHeight: 1,
                  display: "flex",
                  marginTop: "2px",
                  color: theme.palette.error.main,
                  flexShrink: 0,
                }}
              />
              <Typography
                sx={{
                  fontSize: { xs: "12px", md: "13px" },
                  color: theme.palette.error.main,
                }}
              >
                {trackInlineError}
              </Typography>
            </Stack>
          )}
        </form>

        {/* Results */}
        {resolvedTrackOrderData && showOrderDetails && (
          <TrackOrderDetails
            trackOrderFormik={trackOrderFormik}
            showOrderDetails={setShowOrderDetails}
            trackOrderData={resolvedTrackOrderData}
            configData={configData}
            rawTripDetails={tripDetails}
            rawServiceBookingTrackData={serviceBookingTrackData}
          />
        )}
      </Stack>
    </CustomStackFullWidth>
  );
};

export default TrackOrderInput;
