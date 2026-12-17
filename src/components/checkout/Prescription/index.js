import React, { useEffect, useState } from "react";
import {
  alpha,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Grid,
  Typography,
  useMediaQuery,
} from "@mui/material";
import dayjs from "dayjs";
import DeliveryDetails from "../item-checkout/DeliveryDetails";
import useGetCheckoutSummary from "api-manage/hooks/react-query/checkout/useGetCheckoutSummary";
import { Stack } from "@mui/system";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import useGetStoreDetails from "../../../api-manage/hooks/react-query/store/useGetStoreDetails";
import { useDispatch, useSelector } from "react-redux";
import { useMutation, useQuery } from "react-query";
import { GoogleApi } from "api-manage/hooks/react-query/googleApi";
import {
  onErrorResponse,
  onSingleErrorResponse,
} from "api-manage/api-error-response/ErrorResponses";
import { ProfileApi } from "api-manage/another-formated-api/profileApi";
import { t } from "i18next";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import PrescriptionOrderCalculation from "../../Prescription/PrescriptionOrderCalculation";
import useAreaZipSelection from "api-manage/hooks/react-query/checkout/useAreaZipSelection";
import {
  getDigitalMethodFromZone,
  handleDistance,
} from "utils/CustomFunctions";
import { OrderApi } from "api-manage/another-formated-api/orderApi";
import { toast } from "react-hot-toast";
import { useRouter } from "next/router";
import Router from "next/router";
import { baseUrl } from "api-manage/MainApi";
import { prescription_image_error_text } from "utils/toasterMessages";
import CheckoutStepper from "../item-checkout/CheckoutStepper";
import DeliveryManTip from "../DeliveryManTip";
import AddPaymentMethod from "../item-checkout/AddPaymentMethod";
import HaveCoupon from "../item-checkout/HaveCoupon";
import PrescriptionAttachmentViewDrawer from "components/home/module-wise-components/pharmacy/PrescriptionAttachmentViewDrawer";
import PolicyAgreementBox from "../PolicyAgreementBox";
import useGetMostTrips from "../../../api-manage/hooks/react-query/useGetMostTrips";
import { useTheme } from "@emotion/react";
import { getGuestId, getToken } from "helper-functions/getToken";
import {
  setOfflineInfoStep,
  setOfflineMethod,
  setOrderDetailsModal,
} from "redux/slices/offlinePaymentData";
import { useGetTax } from "api-manage/hooks/react-query/order-place/useGetTax";
import useGetPrescriptionOfferDetails from "api-manage/hooks/react-query/order/useGetPrescriptionOfferDetails";
import { useGetProActiveOffer } from "api-manage/hooks/react-query/pro-plans/useGetProActiveOffer";
import { calculatePrescriptionBilling } from "helper-functions/calculatePrescriptionBilling";
import {
  clearPrescriptionState,
  clearOfferSelection,
} from "redux/slices/prescriptionSlice";
import { useOfflinePayment } from "api-manage/hooks/react-query/offlinePayment/useOfflinePayment";
import useGetOfflinePaymentOptions from "../../../api-manage/hooks/react-query/offlinePayment/useGetOfflinePaymentOptions";
import OfflineForm from "../item-checkout/offline-payment/OfflineForm";
import {
  CustomPaperBigCard,
  CustomStackFullWidth,
} from "styled-components/CustomStyles.style";

// areaZip.summaryParams is keyed `areaId`/`zipCodeId` (useGetCheckoutSummary's
// param names) — the prescription-requests API wants `area_id`/`zip_code_id`.
const AREA_ZIP_BACKEND_KEY = { areaId: "area_id", zipCodeId: "zip_code_id" };
const getAreaZipOrderParams = (summaryParams) =>
  Object.fromEntries(
    Object.entries(summaryParams || {}).map(([key, value]) => [
      AREA_ZIP_BACKEND_KEY[key] ?? key,
      value,
    ]),
  );

const PrescriptionCheckout = ({
  storeId,
  storeSlug,
  allStore = false,
  confirmRequest = false,
  requestId,
  offerId,
  page,
}) => {
  const prescriptionFiles = useSelector((state) => state?.prescriptionFiles);

  const router = useRouter();
  const { method, order_id } = router.query;
  const theme = useTheme();
  const dispatch = useDispatch();
  const checkoutCase = confirmRequest ? 3 : allStore ? 1 : 2;
  useEffect(() => {
    if (checkoutCase !== 3) return;
    const handleRouteChangeStart = (nextUrl) => {
      if (!nextUrl.startsWith("/checkout")) {
        dispatch(clearOfferSelection());
      }
    };
    router.events.on("routeChangeStart", handleRouteChangeStart);
    return () => {
      router.events.off("routeChangeStart", handleRouteChangeStart);
    };
  }, [checkoutCase]);
  const matches = useMediaQuery("(max-width:1180px)");
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));
  const { data: tripsData } = useGetMostTrips();
  const [orderType, setOrderType] = useState("delivery");
  const [quoteUnavailable, setQuoteUnavailable] = useState(false);
  const [address, setAddress] = useState(undefined);
  const [prescriptionImages, setPrescriptionImages] = useState([]);
  const [viewPrescriptionOpen, setViewPrescriptionOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [unavailable_item_note, setUnavailable_item_note] = useState(null);
  const [deliveryTip, setDeliveryTip] = useState(0);
  const [note, setNote] = useState("");
  const [paymentMethodImage, setPaymentMethodImage] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(null);
  const [switchToWallet, setSwitchToWallet] = useState(false);
  const [usePartialPayment, setUsePartialPayment] = useState(false);
  const [changeAmount, setChangeAmount] = useState();
  const [isPackaging, setIsPackaging] = useState(false);
  const [deliveryFee, setDeliveryFee] = useState(0);

  useEffect(() => {
    if (paymentMethod !== "wallet") {
      setSwitchToWallet(false);
    }
  }, [paymentMethod]);

  const { configData } = useSelector((state) => state.configData);
  const { data: storeData, refetch } = useGetStoreDetails(storeId);
  const areaZip = useAreaZipSelection({
    orderType,
    selfDelivery: Number(storeData?.self_delivery_system) === 1,
  });
  const { guestUserInfo } = useSelector((state) => state.guestUserInfo);
  const { profileInfo } = useSelector((state) => state.profileInfo);
  const guestId = getGuestId();
  const [payableAmount, setPayableAmount] = useState(0);
  const [offlineOrderId, setOfflineOrderId] = useState("");
  const { mutate: taxMutate, data } = useGetTax();
  const { mutate: offlineMutate, isLoading: offlinePaymentLoading } =
    useOfflinePayment();
  const { data: offlinePaymentOptions, refetch: refetchOfflinePaymentOptions } =
    useGetOfflinePaymentOptions();
  useEffect(() => {
    refetchOfflinePaymentOptions();
  }, []);
  const { data: customerData } = useQuery(
    ["profile-info"],
    ProfileApi.profileInfo,
    { onError: onSingleErrorResponse },
  );

  useEffect(() => {
    refetch();
  }, [storeId]);
  useEffect(() => {
    const currentLatLng = JSON.parse(localStorage.getItem("currentLatLng"));
    const location = localStorage.getItem("location");
    setAddress({
      ...currentLatLng,
      latitude: currentLatLng?.lat,
      longitude: currentLatLng?.lng,
      address: location,
      address_type: "Selected Address",
    });
    refetch();
  }, []);

  useEffect(() => {
    if (!getToken() || !profileInfo) return;
    setAddress((prev) =>
      prev?.contact_person_name ||
      prev?.contact_person_number ||
      prev?.contact_person_email
        ? prev
        : {
            ...prev,
            contact_person_name: [profileInfo?.f_name, profileInfo?.l_name]
              .filter(Boolean)
              .join(" "),
            contact_person_number: profileInfo?.phone,
            contact_person_email: profileInfo?.email,
          },
    );
  }, [profileInfo]);

  const currentLatLng = JSON.parse(
    window.localStorage.getItem("currentLatLng"),
  );
  const handleChange = (e) => {
    setNote(e.target.value);
  };

  const { data: zoneData } = useQuery(
    ["zoneId", location],
    async () => GoogleApi.getZoneId(currentLatLng),
    {
      retry: 1,
    },
  );
  const { data: distanceData, refetch: refetchDistance } = useQuery(
    ["get-distance", storeData, address],
    () => GoogleApi.distanceApi(storeData, address),
    {
      enabled: false,
      onError: onErrorResponse,
    },
  );
  const { data: offerDetailsData, isLoading: offerDetailsLoading } =
    useGetPrescriptionOfferDetails(requestId, offerId, checkoutCase === 3);
  useEffect(() => {
    storeData && address && refetchDistance();
  }, [storeData, address]);

  useEffect(() => {
    if (checkoutCase === 3) {
      if (offerDetailsData?.images?.length > 0) {
        setPrescriptionImages(offerDetailsData.images);
      }
      return;
    }
    const saveImage = prescriptionFiles?.savedImageNames || [];
    const uploadedImage = prescriptionFiles?.uploadedImages || [];
    setPrescriptionImages([...saveImage, ...uploadedImage]);
  }, [checkoutCase, prescriptionFiles, offerDetailsData?.images]);
  const { mutate: prescriptionRequestMutation, isLoading: orderLoading } =
    useMutation("prescription-request", OrderApi.prescriptionRequest);
  const {
    mutate: prescriptionOfferPlaceMutation,
    isLoading: offerPlaceLoading,
  } = useMutation(
    "prescription-offer-place-order",
    OrderApi.prescriptionOfferPlaceOrder,
  );
  const handleOrderMutationObject = () => {
    const originData = {
      latitude: storeData?.latitude,
      longitude: storeData?.longitude,
    };
    return {
      ...address,
      payment_method: paymentMethod,
      order_type: orderType,
      store_id: storeData?.id,
      distance: handleDistance(distanceData?.data, originData, address),
      prescriptionImages: prescriptionImages,
      order_note: note,
      dm_tips: deliveryTip,
      unavailable_item_note,
      ...(checkoutCase !== 3 &&
        prescriptionFiles?.instructions?.trim() && {
          instructions: prescriptionFiles.instructions.trim(),
        }),
      ...getAreaZipOrderParams(areaZip.summaryParams),
      guest_id: guestId,
      is_prescription: true,
      ...(checkoutCase === 3 && {
        prescription_offer_id: offerId,
        prescription_offer_item_ids: [
          ...(offerDetailsData?.available_items || []),
          ...confirmSelectedAlternatives,
        ].map((item) => item.id),
      }),
    };
  };

  useEffect(() => {
    if (checkoutCase === 3 && !offerDetailsData) return;
    if (storeData) {
      const order = handleOrderMutationObject();
      taxMutate(order, {
        onError: (error) => {
          error?.response?.data?.errors?.forEach((item) =>
            toast.error(item.message),
          );
        },
      });
    }
  }, [storeData?.id, checkoutCase, offerDetailsData]);

  const handlePlaceOrder = () => {
    const handleSuccessSecond = (res) => {
      if (res) {
        toast.success(res?.data?.message);
        dispatch(clearPrescriptionState());
        router.push(
          {
            pathname: "/profile",
            query: { page: "prescription-orders", module: "pharmacy" },
          },
          undefined,
          { shallow: false },
        );
      }
    };
    let order = handleOrderMutationObject();
    prescriptionRequestMutation(order, {
      onSuccess: handleSuccessSecond,
      onError: (error) => {
        error?.response?.data?.errors?.forEach((item) =>
          toast.error(item.message),
        );
      },
    });
  };
  const goToOrderResult = (orderId) => {
    if (getToken()) {
      router.push(
        {
          pathname: "/profile",
          query: { orderId, page: "my-orders", from: "checkout" },
        },
        undefined,
        { shallow: false },
      );
    } else {
      router.push({ pathname: "/home" }, undefined, { shallow: true });
    }
  };

  // Confirming an offer places an order straight from it — no cart, no
  // `order_attachment`, the request's own images are attached server-side.
  const handleConfirmOrderFromOffer = () => {
    const isDigital =
      paymentMethod !== "cash_on_delivery" &&
      paymentMethod !== "wallet" &&
      paymentMethod !== "offline_payment" &&
      paymentMethod !== ""
        ? "digital_payment"
        : paymentMethod;

    const handleSuccess = (res) => {
      if (!res) return;
      const resData = res?.data;
      if (paymentMethod === "offline_payment") {
        toast.success(t("Order is successful placed"), {
          id: paymentMethod,
        });
        setOfflineOrderId(resData?.order_id);
        dispatch(setOfflineInfoStep(2));
        router.push(
          {
            pathname: "/checkout",
            query: {
              ...router.query,
              method: "offline",
              order_id: resData?.order_id,
            },
          },
          undefined,
          { shallow: true },
        );
        return;
      }
      if (paymentMethod !== "cash_on_delivery" && paymentMethod !== "wallet") {
        toast.success(resData?.message);
        const page = "my-orders";
        const callBackUrl = getToken()
          ? `${window.location.origin}/profile?page=${page}`
          : `${window.location.origin}/order?order_id=${resData?.order_id}&total=${resData?.total_ammount}`;
        const url = `${baseUrl}/payment-mobile?order_id=${
          resData?.order_id
        }&customer_id=${
          customerData?.data?.id ?? guestId
        }&payment_platform=web&callback=${callBackUrl}&payment_method=${paymentMethod}`;
        dispatch(clearPrescriptionState());
        dispatch(clearOfferSelection());
        Router.push(url);
        return;
      }
      toast.success(resData?.message);
      dispatch(clearPrescriptionState());
      dispatch(clearOfferSelection());
      goToOrderResult(resData?.order_id);
    };
    const confirmOrderType = offerDetailsData?.order_type ?? orderType;
    prescriptionOfferPlaceMutation(
      {
        store_id: offerDetailsData?.store?.id ?? storeData?.id ?? storeId,
        order_type: confirmOrderType,
        payment_method: isDigital,
        prescription_offer_id: offerId,
        prescription_offer_item_ids: [
          ...(offerDetailsData?.available_items || []),
          ...confirmSelectedAlternatives,
        ].map((item) => item.id),
        dm_tips: deliveryTip,
        coupon_code: couponDiscount?.code,
        partial_payment: usePartialPayment,
        bring_change_amount: changeAmount,
        extra_packaging_amount: confirmPackagingAmount,
        ...(offerDetailsData?.instructions?.trim() && {
          instructions: offerDetailsData.instructions.trim(),
        }),
        ...(confirmOrderType !== "take_away" && {
          distance: confirmDistanceKm,
          address: offerDetailsData?.address?.address,
          latitude: offerDetailsData?.latitude,
          longitude: offerDetailsData?.longitude,
        }),
        // Sent only when the customer picked one here; otherwise the server
        // falls back to the ones saved on the original prescription request.
        ...(confirmOrderType !== "take_away" && confirmAreaZipParams),
      },
      {
        onSuccess: handleSuccess,
        onError: (error) => {
          error?.response?.data?.errors?.forEach((item) =>
            toast.error(item.message),
          );
        },
      },
    );
  };

  const handleOffineOrder = async (data) => {
    const offlinePaymentData = {
      ...data,
      order_id: offlineOrderId || order_id,
      guest_id: guestId,
    };
    dispatch(setOfflineInfoStep(3));
    dispatch(setOrderDetailsModal(true));
    try {
      await offlineMutate(offlinePaymentData);
      dispatch(clearPrescriptionState());
      dispatch(clearOfferSelection());
      goToOrderResult(offlineOrderId || order_id);
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          t("Failed to process offline payment"),
      );
    }
  };

  const placeOrder = () => {
    if (orderLoading || offerPlaceLoading) return;
    if (checkoutCase === 3) {
      if (confirmBillingLoading) {
        toast.error(t("Loading checkout details, please wait"));
        return;
      }
      if (confirmRequestFinal) {
        toast.error(
          confirmRequestStatus === "approved"
            ? t("An order has already been placed for this request")
            : t("This prescription request is no longer available"),
        );
        return;
      }
      if (!paymentMethod) {
        toast.error(t("Please select a payment method"));
        return;
      }
      if (
        paymentMethod === "wallet" &&
        Number(customerData?.data?.wallet_balance) < Number(confirmSubtotal)
      ) {
        toast.error(t("Wallet balance is below total amount."), {
          id: "wallet",
        });
        return;
      }
      handleConfirmOrderFromOffer();
      return;
    }

    if (prescriptionImages.length === 0) {
      toast.error(t(prescription_image_error_text), {
        id: "prescription-image-error",
      });
      return;
    }
    // The server refused to quote this delivery (e.g. an area/zip the zone no
    // longer covers). The fee reads 0 out of the empty payload, so placing here
    // would bill a price the server never agreed — stop instead.

    if (!areaZip.validate()) {
      toast.error(t("Please select an area/zip code to continue"));
      return;
    }
    if (orderType === "delivery" && !address?.address?.trim()) {
      toast.error(t("Please select a delivery address to continue"));
      return;
    }
    handlePlaceOrder();
  };
  const handleItemUnavailableNote = (value) => {
    setUnavailable_item_note(value);
  };
  const handlePartialPayment = (setters = {}) => {
    const {
      setUsePartialPayment: setUsePartialPaymentFn = setUsePartialPayment,
      setPaymentMethod: setPaymentMethodFn = setPaymentMethod,
      setSwitchToWallet: setSwitchToWalletFn = setSwitchToWallet,
    } = setters;
    const walletBalance = customerData?.data?.wallet_balance;
    if (
      confirmSubtotal > walletBalance &&
      configData?.partial_payment_status === 1
    ) {
      setUsePartialPaymentFn(true);
      setPaymentMethodFn("");
      dispatch(setOfflineMethod(""));
    } else if (walletBalance >= confirmSubtotal) {
      setPaymentMethodFn("wallet");
      setSwitchToWalletFn(true);
      dispatch(setOfflineMethod(""));
    } else {
      toast.error(t("Your wallet balance is insufficient for payment."));
    }
  };
  const removePartialPayment = (setters = {}) => {
    const {
      setUsePartialPayment: setUsePartialPaymentFn = setUsePartialPayment,
      setPaymentMethod: setPaymentMethodFn = setPaymentMethod,
      setSwitchToWallet: setSwitchToWalletFn = setSwitchToWallet,
    } = setters;
    if (confirmSubtotal > customerData?.data?.wallet_balance) {
      setUsePartialPaymentFn(false);
      setPaymentMethodFn("");
      dispatch(setOfflineMethod(""));
    } else {
      setPaymentMethodFn("");
      setSwitchToWalletFn(false);
      dispatch(setOfflineMethod(""));
    }
  };
  const isZoneDigital = getDigitalMethodFromZone(
    storeData?.zone_id,
    zoneData?.data,
  );

  useEffect(() => {
    if (isZoneDigital?.cash_on_delivery && configData?.cash_on_delivery) {
      setPaymentMethod("cash_on_delivery");
    }
  }, [isZoneDigital, configData?.cash_on_delivery]);

  const confirmRequestStatus = offerDetailsData?.status;
  const confirmRequestFinal =
    checkoutCase === 3 &&
    (confirmRequestStatus === "approved" ||
      confirmRequestStatus === "not_accepted" ||
      confirmRequestStatus === "cancelled");

  useEffect(() => {
    if (
      checkoutCase === 3 &&
      (confirmRequestStatus === "not_accepted" ||
        confirmRequestStatus === "cancelled")
    ) {
      toast.error(t("This prescription offer is no longer available"));
      router.replace("/home");
    }
  }, [checkoutCase, confirmRequestStatus]);

  // `order/prescription/place` still requires distance/address/lat/long for a
  // delivery order (only area_id/zip_code_id auto-fill server-side from the
  // request) — compute it against the REQUEST's saved address, not the
  // browser's current location (that's what `address`/`distanceData` above
  // are for, used by cases 1/2).
  const confirmNeedsDistance =
    checkoutCase === 3 &&
    offerDetailsData?.order_type !== "take_away" &&
    !!offerDetailsData?.latitude &&
    !!offerDetailsData?.longitude;

  const { data: confirmDistanceData, isFetching: confirmDistanceFetching } =
    useQuery(
      [
        "get-prescription-offer-distance",
        storeData?.id,
        offerDetailsData?.latitude,
        offerDetailsData?.longitude,
      ],
      () =>
        GoogleApi.distanceApi(storeData, {
          latitude: offerDetailsData?.latitude,
          longitude: offerDetailsData?.longitude,
        }),
      {
        enabled: confirmNeedsDistance && !!storeData?.id,
        onError: onErrorResponse,
      },
    );

  const confirmBillingLoading =
    checkoutCase === 3 &&
    (offerDetailsLoading ||
      !offerDetailsData ||
      (confirmNeedsDistance && confirmDistanceFetching));
  const confirmDistanceKm = handleDistance(
    confirmDistanceData?.data,
    { latitude: storeData?.latitude, longitude: storeData?.longitude },
    {
      latitude: offerDetailsData?.latitude,
      longitude: offerDetailsData?.longitude,
    },
  );

  const offerSelection = useSelector(
    (state) => state.prescriptionFiles.offerSelection,
  );
  const selectionMatchesThisOffer =
    checkoutCase === 3 &&
    String(offerSelection?.requestId ?? "") === String(requestId ?? "") &&
    String(offerSelection?.offerId ?? "") === String(offerId ?? "");
  const confirmSelectedAlternatives = selectionMatchesThisOffer
    ? (offerDetailsData?.unavailable_items || []).flatMap((item) =>
        (item?.alternatives || []).filter((alt) =>
          (offerSelection?.selectedAlternativeIds || []).includes(alt?.id),
        ),
      )
    : [];

  // Case-3 (confirm-from-offer) display data, built from the offer-details
  // API response instead of hardcoded demo values.
  const confirmItems = [
    ...(offerDetailsData?.available_items || []),
    ...confirmSelectedAlternatives,
  ].map((item) => ({
    id: item.id,
    name: item.name,
    image: item.image_full_url,
    price: item.price,
    originalPrice: item.base_price > item.price ? item.base_price : null,
    unit: item.unit_type,
    qty: item.quantity,
  }));
  const { data: proActiveOfferData } = useGetProActiveOffer({
    enabled:
      checkoutCase === 3 && configData?.pro_member_status === 1 && !!getToken(),
  });
  const proActiveOffer = proActiveOfferData?.data ?? proActiveOfferData ?? null;
  const isProActive = proActiveOffer?.status === true;
  const proBenefit = proActiveOffer?.benefit ?? null;

  // No status flag gates this anywhere in the codebase — a store only has
  // extra packaging to offer when it's priced > 0 (StoreCartSidebar.js,
  // item-checkout/index.js use the same amount-only check).
  const extraPackagingAvailable = Number(storeData?.extra_packaging_amount) > 0;
  const confirmPackagingAmount =
    checkoutCase !== 3 && isPackaging && extraPackagingAvailable
      ? Number(storeData?.extra_packaging_amount) || 0
      : 0;

  const confirmBilling = calculatePrescriptionBilling({
    items: [
      ...(offerDetailsData?.available_items || []),
      ...confirmSelectedAlternatives,
    ],
    deliveryFee: offerDetailsData?.delivery_fee,
    deliveryTip,
    additionalCharge:
      configData?.additional_charge_status === 1
        ? configData?.additional_charge
        : 0,
    extraPackagingAmount: confirmPackagingAmount,
    couponDiscount,
    storeData,
    isProActive,
    proBenefit,
  });
  const confirmItemPrice = confirmBilling.itemPrice;
  const confirmDiscount = confirmBilling.itemDiscount;
  const confirmCoupon = confirmBilling.couponDiscount;
  const confirmOrderType = offerDetailsData?.order_type ?? orderType;
  // Same area/zip the customer may have picked for this checkout — sent on
  // both checkout-summary and prescription/place, per the API doc. When
  // nothing is selected the server falls back to the ones saved on the
  // original prescription request.
  const confirmAreaZipParams = getAreaZipOrderParams(areaZip.summaryParams);
  const confirmCheckoutSummaryQuery = useGetCheckoutSummary(
    {
      orderType: confirmOrderType,
      storeId: offerDetailsData?.store?.id ?? storeData?.id ?? storeId,
      orderAmount: Math.max(confirmItemPrice - confirmDiscount, 0),
      distance: confirmDistanceKm,
      latitude: offerDetailsData?.latitude,
      longitude: offerDetailsData?.longitude,
      couponCode: couponDiscount?.code,
      ...(areaZip.summaryParams || {}),
      prescriptionOfferId: offerId,
      prescriptionOfferItemIds: [
        ...(offerDetailsData?.available_items || []),
        ...confirmSelectedAlternatives,
      ].map((item) => item.id),
    },
    {
      enabled:
        checkoutCase === 3 &&
        confirmOrderType === "delivery" &&
        Boolean(offerDetailsData),
    },
  );
  const confirmSummary = confirmCheckoutSummaryQuery?.data;
  const confirmSummaryDelivery = confirmSummary?.delivery;
  const confirmSummaryHasData = Boolean(confirmSummary);
  // While the first quote for this offer/selection hasn't landed yet, fall
  // back to calculatePrescriptionBilling's client-side approximation
  // (mirrors OrderCalculation.js's keepPreviousData pattern — the query keeps
  // showing the previous quote across refetches, so this only applies once,
  // on first load).
  const confirmDeliveryFee =
    confirmOrderType !== "delivery"
      ? 0
      : confirmSummaryHasData
      ? Number(confirmSummaryDelivery?.delivery_charge) || 0
      : confirmBilling.deliveryFee;
  const confirmDeliveryFeeBeforeProDiscount =
    confirmSummaryHasData
      ? Number(confirmSummaryDelivery?.delivery_charge_before_pro_discount) ||
        Number(confirmSummaryDelivery?.base_delivery_charge) ||
        0
      : confirmDeliveryFee;
  // The server's own free-delivery signal (admin / vendor / coupon rule) —
  // not just the local coupon_type === "free_delivery" check, so an
  // admin/vendor free-delivery rule or the coupon applied server-side both
  // zero the fee shown here.
  const confirmFreeDeliveryBy = confirmSummaryHasData
    ? confirmSummaryDelivery?.free_delivery_by ?? null
    : null;
  const confirmIsFreeDeliveryCoupon =
    confirmBilling.isFreeDeliveryCoupon ||
    (confirmFreeDeliveryBy != null && confirmDeliveryFee === 0);
  const confirmProDiscount = confirmSummaryHasData
    ? Number(confirmSummary?.pro?.discount) || 0
    : confirmBilling.proDiscount;
  const confirmProDeliveryDiscount = confirmSummaryHasData
    ? Math.max(confirmDeliveryFeeBeforeProDiscount - confirmDeliveryFee, 0)
    : confirmBilling.proDeliveryDiscount;
  const confirmDeliveryTip = confirmBilling.deliveryTip;
  const confirmAdditionalCharge = confirmBilling.additionalCharge;
  const confirmExtraPackaging = confirmBilling.extraPackaging;
  const confirmTaxAmount = confirmSummaryHasData
    ? Number(confirmSummary?.tax?.tax_amount) || 0
    : 0;
  const confirmTaxIncluded = confirmSummary?.tax?.tax_included;
  const confirmSubtotal = Math.max(
    confirmItemPrice -
      confirmDiscount -
      confirmCoupon -
      confirmProDiscount +
      confirmDeliveryFee +
      confirmDeliveryTip +
      confirmAdditionalCharge +
      confirmExtraPackaging +
      confirmTaxAmount,
    0,
  );
  const confirmOrderTypeLabel =
    offerDetailsData?.order_type === "take_away"
      ? t("Take Away")
      : t("Home Delivery");
  const confirmContactName =
    offerDetailsData?.address?.contact_person_name ||
    [profileInfo?.f_name, profileInfo?.l_name].filter(Boolean).join(" ") ||
    guestUserInfo?.contact_person_name ||
    "";
  const confirmContactPhone =
    offerDetailsData?.address?.contact_person_number ||
    profileInfo?.phone ||
    guestUserInfo?.contact_person_number ||
    "";

  const renderOverviewSection = () => {
    switch (checkoutCase) {
      case 3:
        return (
          <Stack spacing={3}>
            <CheckoutStepper
              storeData={storeData}
              text="Checkout"
              titleColor={theme.palette.neutral[1050]}
            />

            <Box
              sx={{
                backgroundColor: theme.palette.background.paper,
                borderRadius: "16px",
                p: "20px",
              }}
            >
              <Stack spacing={0.25} sx={{ mb: 2 }}>
                <Typography
                  sx={{
                    fontSize: { xs: "16px", md: "18px" },
                    fontWeight: 700,
                    letterSpacing: "-0.54px",
                    color: theme.palette.neutral[1050],
                  }}
                >
                  {t("Delivery Info")}
                </Typography>
                <Typography
                  sx={{
                    fontSize: { xs: "12px", md: "14px" },
                    color: theme.palette.neutral[500],
                  }}
                >
                  {t("Created")}:{" "}
                  {offerDetailsData?.created_at
                    ? dayjs(offerDetailsData.created_at).format(
                        "D MMM, YYYY h:mm A",
                      )
                    : ""}
                </Typography>
                <Typography
                  sx={{
                    fontSize: { xs: "12px", md: "14px" },
                    color: theme.palette.neutral[500],
                  }}
                >
                  {t("Order type")}: {confirmOrderTypeLabel}
                </Typography>
              </Stack>

              <Stack
                direction={{ xs: "column", md: "row" }}
                sx={{
                  backgroundColor: theme.palette.background.default,
                  borderRadius: "8px",
                  p: "12px 8px",
                  gap: "12px",
                }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  sx={{ flex: 1, minWidth: 0 }}
                >
                  <Stack
                    alignItems="center"
                    justifyContent="center"
                    sx={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      flexShrink: 0,
                      backgroundColor: theme.palette.background.secondary,
                    }}
                  >
                    <i
                      className="fi fi-rr-marker"
                      style={{
                        display: "flex",
                        lineHeight: 1,
                        fontSize: "13px",
                        color: theme.palette.neutral[1050],
                      }}
                    />
                  </Stack>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontSize: { xs: "14px", md: "16px" },
                        fontWeight: 500,
                        color: theme.palette.neutral[1050],
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {offerDetailsData?.store?.name || storeData?.name}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: { xs: "12px", md: "14px" },
                        color: theme.palette.neutral[500],
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {storeData?.address}
                    </Typography>
                  </Box>
                </Stack>

                <Box
                  sx={{
                    display: { xs: "none", md: "block" },
                    width: "1px",
                    backgroundColor: theme.palette.divider,
                  }}
                />

                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  sx={{ flex: 1, minWidth: 0 }}
                >
                  <Stack
                    alignItems="center"
                    justifyContent="center"
                    sx={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      flexShrink: 0,
                      backgroundColor: theme.palette.background.secondary,
                    }}
                  >
                    <i
                      className="fi fi-rr-user"
                      style={{
                        display: "flex",
                        lineHeight: 1,
                        fontSize: "13px",
                        color: theme.palette.neutral[1050],
                      }}
                    />
                  </Stack>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontSize: { xs: "14px", md: "16px" },
                        fontWeight: 500,
                        color: theme.palette.neutral[1050],
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {confirmContactName}
                    </Typography>
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={0.5}
                      sx={{ minWidth: 0 }}
                    >
                      {confirmContactPhone && (
                        <Typography
                          component="span"
                          sx={{
                            fontSize: { xs: "12px", md: "14px" },
                            color: theme.palette.neutral[500],
                            flexShrink: 0,
                          }}
                        >
                          {`(${confirmContactPhone})`}
                        </Typography>
                      )}
                      <Typography
                        sx={{
                          fontSize: { xs: "12px", md: "14px" },
                          color: theme.palette.neutral[500],
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          minWidth: 0,
                        }}
                      >
                        {offerDetailsData?.address?.address}
                      </Typography>
                    </Stack>
                  </Box>
                </Stack>
              </Stack>
            </Box>

            {Number.parseInt(configData?.dm_tips_status) === 1 &&
              orderType !== "take_away" && (
                <DeliveryManTip
                  deliveryTip={deliveryTip}
                  setDeliveryTip={setDeliveryTip}
                  tripsData={tripsData}
                  isSmall={isSmall}
                />
              )}

            {extraPackagingAvailable && checkoutCase !== 3 && (
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{
                  backgroundColor: theme.palette.background.paper,
                  borderRadius: "16px",
                  p: "16px 20px",
                }}
              >
                <Stack spacing={0.25} sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: { xs: "14px", md: "16px" },
                      fontWeight: 600,
                      color: theme.palette.neutral[1050],
                    }}
                  >
                    {t("Need Extra Packaging?")}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: { xs: "11px", md: "12px" },
                      color: theme.palette.neutral[500],
                    }}
                  >
                    {`${t("An additional")} ${getAmountWithSign(
                      storeData?.extra_packaging_amount,
                    )} ${t("will be applied.")}`}
                  </Typography>
                </Stack>
                <Checkbox
                  checked={isPackaging}
                  onChange={(e) => setIsPackaging(e.target.checked)}
                  size="small"
                />
              </Stack>
            )}

            <HaveCoupon
              store_id={storeData?.id ?? storeId}
              setCouponDiscount={setCouponDiscount}
              totalAmount={confirmSubtotal}
              deliveryFee={confirmDeliveryFee}
              deliveryTip={deliveryTip}
              setSwitchToWallet={setSwitchToWallet}
              payableAmount={confirmSubtotal}
              min_order_amount={0}
            />

            <AddPaymentMethod
              setPaymentMethod={setPaymentMethod}
              paymentMethod={paymentMethod}
              zoneData={zoneData}
              configData={configData}
              orderType={orderType}
              forprescription="true"
              isZoneDigital={isZoneDigital}
              setPaymentMethodImage={setPaymentMethodImage}
              paymentMethodImage={paymentMethodImage}
              payableAmount={confirmSubtotal}
              walletBalance={customerData?.data?.wallet_balance}
              customerData={customerData}
              usePartialPayment={usePartialPayment}
              setUsePartialPayment={setUsePartialPayment}
              handlePartialPayment={handlePartialPayment}
              removePartialPayment={removePartialPayment}
              switchToWallet={switchToWallet}
              remainingBalance={
                customerData?.data?.wallet_balance - confirmSubtotal
              }
              changeAmount={changeAmount}
              setChangeAmount={setChangeAmount}
            />
          </Stack>
        );
      case 1:
      case 2:
      default:
        return (
          <Stack spacing={3}>
            <CheckoutStepper
              storeData={storeData}
              hideStoreBreadcrumb={allStore}
              text="Request Overview"
              titleColor={theme.palette.neutral[1050]}
            />
            <DeliveryDetails
              areaZip={areaZip}
              storeData={storeData}
              setOrderType={setOrderType}
              orderType={orderType}
              setAddress={setAddress}
              address={address}
              configData={configData}
              forprescription
              setDeliveryTip={setDeliveryTip}
              isHomeDelivery={configData?.home_delivery_status}
              page={page}
              zoneData={zoneData?.data}
              deliveryFee={deliveryFee}
              couponDiscount={null}
              skipStoreCapabilityCheck={allStore}
              labelColor={theme.palette.neutral[1050]}
              isStoreWisePrescriptionCheckout={true}
            />
          </Stack>
        );
    }
  };

  const handleViewPrescription = () => {
    if (prescriptionImages.length === 0) {
      toast.error(t(prescription_image_error_text), {
        id: "prescription-image-error",
      });
      return;
    }
    setViewPrescriptionOpen(true);
  };

  const UploadPrescriptionCard = () => (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        borderRadius: "16px",
        p: "20px",
      }}
    >
      <Stack spacing={0.5} sx={{ mb: 2 }}>
        <Typography
          sx={{
            fontSize: { xs: "16px", md: "18px" },
            fontWeight: 700,
            letterSpacing: "-0.54px",
            color: theme.palette.neutral[1050],
          }}
        >
          {t("Uploaded Prescription")}
        </Typography>
      </Stack>
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{
          backgroundColor: theme.palette.background.default,
          borderRadius: "8px",
          p: "8px",
        }}
      >
        <i
          className="fi fi-rr-file"
          style={{
            display: "flex",
            lineHeight: 1,
            fontSize: "16px",
            color: theme.palette.neutral[1050],
          }}
        />
        <Typography
          sx={{
            fontSize: { xs: "12px", md: "14px" },
            color: theme.palette.neutral[1050],
          }}
        >
          {t("Prescription has been uploaded")}
        </Typography>
        <Typography
          onClick={handleViewPrescription}
          sx={{
            fontSize: { xs: "12px", md: "14px" },
            fontWeight: 500,
            color: theme.palette.info.main,
            cursor: "pointer",
            letterSpacing: "-0.42px",
          }}
        >
          {t("View Here")}
        </Typography>
      </Stack>
    </Box>
  );

  const renderSummarySection = () => {
    switch (checkoutCase) {
      case 3:
        return (
          <Stack spacing={2.5}>
            <UploadPrescriptionCard />

            <Box
              sx={{
                backgroundColor: theme.palette.background.paper,
                borderRadius: "16px",
                overflow: "hidden",
                position: { xs: "static", md: "sticky" },
                top: "24px",
              }}
            >
              <Stack sx={{ px: "20px", pt: "20px" }}>
                <Typography
                  sx={{
                    fontSize: { xs: "16px", md: "18px" },
                    fontWeight: 700,
                    letterSpacing: "-0.54px",
                    color: theme.palette.neutral[1050],
                  }}
                >
                  {t("Billing")}
                </Typography>
              </Stack>

              <Box
                sx={{
                  mt: 2,
                  "& .simplebar-scrollbar:before": {
                    backgroundColor: "#c1c1c1",
                    opacity: 1,
                    borderRadius: "8px",
                  },
                  "& .simplebar-track.simplebar-vertical": {
                    width: "6px",
                  },
                }}
              >
                <SimpleBar style={{ maxHeight: "180px", width: "100%" }}>
                  <Box sx={{ pl: "20px", pr: "20px" }}>
                    <Stack spacing={2}>
                      {confirmItems.map((item, index) => (
                        <Stack key={item.id}>
                          <Stack direction="row" spacing={1.5}>
                            <Box
                              component="img"
                              src={item.image ?? "/static/no-image-found.png"}
                              alt={item.name}
                              sx={{
                                width: "44px",
                                height: "44px",
                                borderRadius: "8px",
                                backgroundColor:
                                  theme.palette.background.default,
                                objectFit: "cover",
                                flexShrink: 0,
                              }}
                            />
                            <Stack sx={{ flex: 1, minWidth: 0 }} spacing={0.25}>
                              <Typography
                                sx={{
                                  fontSize: { xs: "12px", md: "14px" },
                                  color: theme.palette.neutral[1050],
                                }}
                                noWrap
                              >
                                {item.name}
                              </Typography>
                              <Stack
                                direction="row"
                                alignItems="center"
                                spacing={0.75}
                              >
                                <Typography
                                  sx={{
                                    fontSize: { xs: "14px", md: "16px" },
                                    fontWeight: 700,
                                    color: theme.palette.neutral[1050],
                                  }}
                                >
                                  {getAmountWithSign(item.price)}
                                </Typography>
                                {item.originalPrice ? (
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "12px", md: "14px" },
                                      color: theme.palette.neutral[500],
                                      textDecoration: "line-through",
                                    }}
                                  >
                                    {getAmountWithSign(item.originalPrice)}
                                  </Typography>
                                ) : null}
                              </Stack>
                              <Typography
                                sx={{
                                  fontSize: { xs: "11px", md: "12px" },
                                  color: theme.palette.neutral[1050],
                                }}
                              >
                                {item.unit &&
                                  t("per {{unit}}", { unit: item.unit })}
                              </Typography>
                            </Stack>
                            <Stack
                              alignItems="center"
                              justifyContent="center"
                              sx={{
                                width: "32px",
                                height: "32px",
                                borderRadius: "8px",
                                flexShrink: 0,
                                backgroundColor:
                                  theme.palette.background.secondary,
                              }}
                            >
                              <Typography
                                sx={{
                                  fontSize: { xs: "14px", md: "16px" },
                                  fontWeight: 700,
                                  color: theme.palette.neutral[1050],
                                }}
                              >
                                {item.qty}
                              </Typography>
                            </Stack>
                          </Stack>
                          {index < confirmItems.length - 1 ? (
                            <Box
                              sx={{
                                height: "1px",
                                backgroundColor:
                                  theme.palette.background.secondary,
                                mt: 2,
                              }}
                            />
                          ) : null}
                        </Stack>
                      ))}
                    </Stack>
                  </Box>
                </SimpleBar>
              </Box>

              <Stack spacing={2} sx={{ px: "20px", pb: "20px", pt: 2 }}>
                <Box
                  sx={{
                    height: "1px",
                    backgroundColor: theme.palette.background.secondary,
                  }}
                />

                <Stack spacing={1.5}>
                  {[
                    {
                      key: "item-price",
                      label: t("Item Price"),
                      value: getAmountWithSign(confirmItemPrice),
                    },
                    {
                      key: "discount",
                      label: t("Discount"),
                      value: `- ${getAmountWithSign(confirmDiscount)}`,
                    },
                    {
                      key: "pro-discount",
                      label: t("Pro Discount"),
                      value: `- ${getAmountWithSign(confirmProDiscount)}`,
                      badge: true,
                    },
                    {
                      key: "delivery-fee",
                      label: t("Delivery Fee"),
                      value: confirmIsFreeDeliveryCoupon
                        ? t("Free")
                        : getAmountWithSign(confirmDeliveryFee),
                    },
                    confirmProDeliveryDiscount > 0 &&
                      !confirmIsFreeDeliveryCoupon &&
                      confirmDeliveryFee > 0 && {
                        key: "pro-delivery-discount",
                        label: t("Delivery Fee Discount"),
                        value: `- ${getAmountWithSign(confirmProDeliveryDiscount)}`,
                        badge: true,
                      },
                    confirmCoupon > 0 && {
                      key: "coupon",
                      label: t("Coupon"),
                      value: `- ${getAmountWithSign(confirmCoupon)}`,
                    },
                    confirmTaxIncluded === 0 && {
                      key: "tax",
                      label: t("VAT/TAX"),
                      value: `+ ${getAmountWithSign(confirmTaxAmount)}`,
                    },
                    confirmDeliveryTip > 0 && {
                      key: "deliveryman-tips",
                      label: t("Deliveryman tips"),
                      value: getAmountWithSign(confirmDeliveryTip),
                    },
                    confirmExtraPackaging > 0 && {
                      key: "extra-packaging",
                      label: t("Extra Packaging"),
                      value: getAmountWithSign(confirmExtraPackaging),
                    },
                    configData?.additional_charge_status === 1 && {
                      key: "additional-charge",
                      label: t(configData?.additional_charge_name),
                      value: getAmountWithSign(confirmAdditionalCharge),
                    },
                  ]
                    .filter(Boolean)
                    .map(({ key, label, value, badge }) => (
                    <Stack
                      key={key}
                      direction="row"
                      justifyContent="space-between"
                    >
                      <Stack direction="row" alignItems="center" spacing={0.75}>
                        <Typography
                          sx={{
                            fontSize: { xs: "12px", md: "14px" },
                            color: theme.palette.neutral[500],
                          }}
                        >
                          {label}
                        </Typography>
                        {badge ? (
                          <Typography
                            component="span"
                            sx={{
                              flexShrink: 0,
                              fontSize: { xs: "10px", md: "11px" },
                              px: 0.75,
                              py: 0.1,
                              borderRadius: "999px",
                              backgroundColor: (theme) =>
                                alpha(theme.palette.primary.main, 0.12),
                              color: theme.palette.primary.main,
                              fontWeight: 600,
                            }}
                          >
                            {t("Pro")}
                          </Typography>
                        ) : null}
                      </Stack>
                      <Typography
                        sx={{
                          fontSize: { xs: "12px", md: "14px" },
                          color: theme.palette.neutral[1050],
                        }}
                      >
                        {value}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>

                <PolicyAgreementBox />
              </Stack>

              <Box
                sx={{
                  p: "16px",
                  borderTop: `1px solid ${theme.palette.divider}`,
                }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={2}
                >
                  <Box>
                    <Typography
                      component="span"
                      sx={{
                        fontSize: { xs: "12px", md: "14px" },
                        color: theme.palette.neutral[1050],
                      }}
                    >
                      {t("Subtotal")}
                      {confirmTaxIncluded === 1 && (
                        <Typography
                          component="span"
                          sx={{
                            ml: "3px",
                            fontSize: { xs: "11px", md: "12px" },
                            fontWeight: 400,
                            color: "text.secondary",
                          }}
                        >
                          {t("(Vat/Tax incl.)")}
                        </Typography>
                      )}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: { xs: "16px", md: "18px" },
                        fontWeight: 700,
                        color: theme.palette.neutral[1050],
                      }}
                    >
                      {getAmountWithSign(confirmSubtotal)}
                    </Typography>
                  </Box>
                  <Button
                    onClick={placeOrder}
                    variant="contained"
                    disableElevation
                    sx={{
                      height: "44px",
                      px: "24px",
                      borderRadius: "8px",
                      textTransform: "none",
                      fontWeight: 700,
                      fontSize: { xs: "13px", md: "14px" },
                      gap: "8px",
                      backgroundColor: theme.palette.primary.main,
                      color: theme.palette.primary.contrastText,
                      boxShadow: "none",
                      "&:hover": {
                        backgroundColor: theme.palette.primary.dark,
                        boxShadow: "none",
                      },
                    }}
                  >
                    {offerPlaceLoading && (
                      <CircularProgress size={16} color="inherit" />
                    )}
                    {t("Place Order")}
                  </Button>
                </Stack>
              </Box>
            </Box>
          </Stack>
        );
      case 1:
      case 2:
      default:
        return (
          <Stack spacing={2.5}>
            <UploadPrescriptionCard />

            <Box
              sx={{
                backgroundColor: theme.palette.background.paper,
                borderRadius: "16px",
                overflow: "hidden",
                position: { xs: "static", md: "sticky" },
                top: "24px",
              }}
            >
              <Stack spacing={2} sx={{ p: "20px" }}>
                <Typography
                  sx={{
                    fontSize: { xs: "16px", md: "18px" },
                    fontWeight: 700,
                    letterSpacing: "-0.54px",
                    color: theme.palette.neutral[1050],
                  }}
                >
                  {t("Billing")}
                </Typography>

                <Stack spacing={1.5}>
                  {[
                    [t("Item Price"), getAmountWithSign(0)],
                    [t("Delivery Fee"), getAmountWithSign(deliveryFee)],
                    [t("Discount"), `- ${getAmountWithSign(0)}`],
                    [t("Coupon"), `- ${getAmountWithSign(0)}`],
                  ].map(([label, value]) => (
                    <Stack
                      key={label}
                      direction="row"
                      justifyContent="space-between"
                    >
                      <Typography
                        sx={{
                          fontSize: { xs: "12px", md: "14px" },
                          color: theme.palette.neutral[500],
                        }}
                      >
                        {label}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: { xs: "12px", md: "14px" },
                          color: theme.palette.neutral[1050],
                        }}
                      >
                        {value}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>

                <Stack
                  direction="row"
                  alignItems="flex-start"
                  spacing={1}
                  sx={{
                    backgroundColor: theme.palette.warning.lighter,
                    borderRadius: "8px",
                    p: "8px",
                  }}
                >
                  <i
                    className="fi fi-rr-triangle-warning"
                    style={{
                      display: "flex",
                      lineHeight: 1,
                      fontSize: "14px",
                      marginTop: "2px",
                      color: theme.palette.warning.secondary,
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: { xs: "12px", md: "14px" },
                      color: theme.palette.warning.secondary,
                      lineHeight: 1.3,
                    }}
                  >
                    {t(
                      "Final price will be confirmed after pharmacist review.",
                    )}
                  </Typography>
                </Stack>
              </Stack>
              <Box
                sx={{
                  p: "20px",
                  borderTop: `1px solid ${theme.palette.divider}`,
                }}
              >
                <Button
                  fullWidth
                  onClick={placeOrder}
                  variant="contained"
                  disableElevation
                  sx={{
                    height: "44px",
                    borderRadius: "8px",
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: { xs: "13px", md: "14px" },
                    gap: "8px",
                    backgroundColor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                    boxShadow: "none",
                    "&:hover": {
                      backgroundColor: theme.palette.primary.dark,
                      boxShadow: "none",
                    },
                  }}
                >
                  {orderLoading && (
                    <CircularProgress size={16} color="inherit" />
                  )}
                  {t("Submit Request")}
                </Button>
              </Box>
            </Box>
          </Stack>
        );
    }
  };

  if (checkoutCase === 3 && method === "offline") {
    return (
      <Grid container mb="2rem" paddingTop={{ xs: "1.5rem", md: "2.5rem" }}>
        <Grid item xs={12} md={12}>
          <Typography variant="h5" fontWeight="600">
            {t("Offline Payment Information")}
          </Typography>
          <CustomStackFullWidth
            marginTop={{ xs: "1.5rem", md: "2.5rem" }}
            alignItems="center"
          >
            <CustomPaperBigCard
              sx={{
                width: { xs: "100%", sm: "90%", md: "80%" },
                padding: { xs: "1rem", md: "1.8rem" },
              }}
            >
              <OfflineForm
                offlinePaymentOptions={offlinePaymentOptions}
                total_order_amount={confirmSubtotal}
                placeOrder={placeOrder}
                offlinePaymentLoading={offlinePaymentLoading}
                usePartialPayment={usePartialPayment}
                handleOffineOrder={handleOffineOrder}
              />
            </CustomPaperBigCard>
          </CustomStackFullWidth>
        </Grid>
      </Grid>
    );
  }

  return (
    <>
      <Grid
        container
        spacing={3}
        mb="2rem"
        paddingTop={{ xs: "1.5rem", md: "2.5rem" }}
      >
        <Grid item xs={12} md={matches ? 12 : 8.5}>
          {renderOverviewSection()}
        </Grid>

        <Grid item xs={12} md={matches ? 12 : 3.5} sx={{ display: "flex" }}>
          {renderSummarySection()}
        </Grid>
      </Grid>

      <PrescriptionAttachmentViewDrawer
        open={viewPrescriptionOpen}
        onClose={() => setViewPrescriptionOpen(false)}
        images={prescriptionImages}
      />
    </>
  );
};

export default PrescriptionCheckout;
