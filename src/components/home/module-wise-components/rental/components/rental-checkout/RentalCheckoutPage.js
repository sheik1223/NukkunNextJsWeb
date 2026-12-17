import { alpha, Box } from "@mui/system";
import { Skeleton, Stack } from "@mui/material";
import CustomContainer from "components/container";
import RentalHaveCoupon from "components/home/module-wise-components/rental/components/rental-checkout/RentalHaveCoupon";
import { t } from "i18next";
import RentalCheckoutHeader from "./sections/RentalCheckoutHeader";
import RentalCheckoutShimmer from "./sections/RentalCheckoutShimmer";
import RentalCheckoutEmpty from "./sections/RentalCheckoutEmpty";
import RentalCheckoutTripSummary from "./sections/RentalCheckoutTripSummary";
import RentalCheckoutCustomerInfo from "./sections/RentalCheckoutCustomerInfo";
import RentalCheckoutPaymentMethod from "./sections/RentalCheckoutPaymentMethod";
import RentalCheckoutBilling from "./sections/RentalCheckoutBilling";
import RentalDocumentsDrawer from "../rental-documents/RentalDocumentsDrawer";
import { useGetRentalDocuments } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/documents/useRentalDocuments";
import { setCartList } from "redux/slices/cart";
import { ensureCheckoutKey } from "helper-functions/checkoutKey";
import useGetBookingList from "api-manage/hooks/react-query/useGetBookingList";
import RentalDepositMethodDrawer from "./sections/RentalDepositMethodDrawer";
import useMakePayment from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/details/useMakePayment";
import {
  followPaymentRedirect,
  getRedirectLink,
} from "helper-functions/paymentRedirect";
import { useQueryClient } from "react-query";
import { Button, Typography } from "@mui/material";
import usePostLocationUpdate from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/confirm-booking/usePostLocationUpdate";
import { formattedDate } from "components/home/module-wise-components/rental/components/global/search/searchHepler";
import RentalDateTimeModal from "components/home/module-wise-components/rental/components/global/RentalDateTimeModal";
import { isPastRentalTime } from "components/home/module-wise-components/rental/components/utils/rentalTime";
import { useDispatch, useSelector } from "react-redux";
import React, { useEffect, useReducer, useRef, useState } from "react";

const HELD_BILL_STORAGE_KEY = "rental-checkout-held-bill";
import {
  ACTIONS,
  checkoutInitialState,
  rentalCheckoutReducer,
} from "components/home/module-wise-components/rental/components/rental-checkout/state";
import {
  calculateTotalDiscount,
  rentalCouponDiscount,
  getRentalSubTotalPrice,
  getTotalAmount,
  getVat,
  getTotalPrice,
  isCurrentTime,
  calculateProviderWiseDiscount,
  cartBillFromLinePrices,
} from "components/home/module-wise-components/rental/components/rental-checkout/checkoutHeplerFunction";
import { useGetProviderDetails } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/provider/useGetProviderDetails";
import { providerAllowsSchedule } from "components/home/module-wise-components/rental/components/utils/providerSchedule";
import { useTripBooking } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/trip-booking/useTripBooking";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { useQuery } from "react-query";
import { CouponApi } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/coupon/useApplyCoupon";
import { setCouponInfo, setCouponType } from "redux/slices/profileInfo";
import { toast } from "react-hot-toast";
import { setGuestUserOrderId } from "redux/slices/guestUserInfo";
import {
  setOpenSignInModal,
  setOrderDetailsModalOpen,
  setOrderInformation,
} from "redux/slices/utils";
import { coupon_minimum } from "utils/toasterMessages";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import Router, { useRouter } from "next/router";
import { getGuestId, getToken } from "helper-functions/getToken";
import { resolveContactPerson } from "helper-functions/resolveContactPerson";
import useScrollToTop from "api-manage/hooks/custom-hooks/useScrollToTop";
import { fTime } from "components/home/module-wise-components/rental/components/rentalfilter/RentalCarFilterSection";
import useGetCashBackAmount from "api-manage/hooks/react-query/cashback/useGetCashBackAmount";
import { useTheme } from "@mui/material";
import { useGetRentalTax } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/trip-booking/useGetRentalTax";
import { useGetSurgePrice } from "api-manage/hooks/react-query/order-place/useGetSurgePrice";
import useGetProActiveOffer from "api-manage/hooks/react-query/pro-plans/useGetProActiveOffer";
import useSubscribeProPlan from "api-manage/hooks/react-query/pro-plans/useSubscribeProPlan";
import dynamic from "next/dynamic";
import CustomModal from "components/modal";
import RentalDepositFailedModal from "../trip-status/RentalDepositFailedModal";
import {
  getPaymentCallbackFlag,
  withoutPaymentCallbackFlag,
} from "helper-functions/getPaymentCallbackFlag";
import RentalRedirectLoader from "../global/RentalRedirectLoader";

const ProPlanSubscriptionModal = dynamic(() =>
  import("components/pro-plan/ProPlanSubscriptionModal")
);
const ProPlanPaymentModal = dynamic(() =>
  import("components/pro-plan/ProPlanPaymentModal")
);
// The deposit gateway returns to checkout with
// `?trip_id={id}&deposit={amount}&flag=…`; the booking has cleared the cart,
// so the amount travels with the URL for the failed popup.
const DEPOSIT_RETURN_QUERY = "trip_id";
const DEPOSIT_AMOUNT_QUERY = "deposit";
const CHECKOUT_DRAFT_KEY = "rental-checkout-draft";
const tripStatusUrl = (tripId) =>
  `/rental/trip-status/${tripId}?from="place_order"`;

const RentalCheckoutPage = () => {
  useScrollToTop();
  useEffect(() => {
    ensureCheckoutKey();
  }, []);
  const theme = useTheme();
  const router = useRouter();
  const dispatch = useDispatch();
  const { cartList } = useSelector((state) => state.cart);
  // Carts are shared across modules in redux. After a reload a food/grocery
  // cart can land at index 0, so always resolve the rental cart by
  // module_type instead of trusting carts[0].
  const rentalCart = cartList?.carts?.[0];
  const { data: providerDetails } = useGetProviderDetails(
    rentalCart?.provider?.id
  );
  // Self-driven (RENTAL_API_CHANGES §5–7): the car is collected at the
  // provider, the customer's documents are required and a deposit is due.
  const charges = cartList?.charges;
  const isSelfDriven =
    (charges?.driven_by ?? cartList?.user_data?.driven_by) === "self";
  const [documentsOpen, setDocumentsOpen] = useState(false);
  const queryClient = useQueryClient();
  // Documents state: the documents API answers right after a save (the panel
  // writes its response into this query), while the cart's
  // `charges.documents` only follows once the cart is fetched again.
  const { data: savedDocuments } = useGetRentalDocuments(
    isSelfDriven && !!getToken()
  );
  const documentsReady =
    savedDocuments?.ready ?? charges?.documents?.ready === true;
  // Licence and identity are separate admin toggles; with both OFF the
  // self-driven trip needs no documents, so the row is hidden (QA HS-RW-097).
  const requirements = savedDocuments?.requirements;
  const documentsRequired = requirements
    ? Boolean(
        Number(requirements.driving_license) ||
          Number(requirements.identity?.status)
      )
    : true;
  const handleDocumentsSaved = (documents) => {
    // Mirror the new state into the cart so booking checks see it now,
    // then refetch the cart for the backend's own answer.
    if (cartList?.charges) {
      dispatch(
        setCartList({
          ...cartList,
          charges: {
            ...cartList.charges,
            documents: { ready: documents?.ready, missing: documents?.missing },
          },
        })
      );
    }
    queryClient.refetchQueries("booking-items");
  };
  const openDocuments = () => {
    // The documents API is for signed-in customers; guests can't book self-driven.
    if (!getToken()) {
      toast.error(t("Sign in to add your documents for a self-driven trip"), {
        id: "rental-documents",
      });
      dispatch(setOpenSignInModal(true));
      return;
    }
    setDocumentsOpen(true);
  };

  const isRehydrated = useSelector((state) => state?._persist?.rehydrated);
  const { configData } = useSelector((state) => state.configData);
  const { couponInfo, profileInfo } = useSelector((state) => state.profileInfo);
  const { guestUserInfo } = useSelector((state) => state.guestUserInfo);
  // Derived, not state: `get-tax` fires as soon as the cart arrives, and a state
  // set in an effect reached it a render late. The backend then counted the
  // round-way stay days from today instead of from the pickup.
  const scheduleAt = isCurrentTime(cartList) ? 1 : 0;
  const [cashbackAmount, setCashbackAmount] = useState(null);
  const { mutate, isLoading } = useTripBooking();
  const {
    mutate: rentalTaxMutate,
    data,
    isLoading: taxLoading,
    isError: taxFailed,
  } = useGetRentalTax();
  // Self-driven deposit (API §10a, `payment_for=deposit`): wallet for
  // signed-in customers, or a digital gateway; paid right after booking.
  const securityDeposit = isSelfDriven
    ? Number(data?.breakdown?.security_deposit ?? charges?.security_deposit) ||
      0
    : 0;
  const depositGateways = configData?.active_payment_method_list ?? [];
  const walletAvailable =
    !!getToken() && configData?.customer_wallet_status === 1;
  const walletBalance =
    profileInfo?.wallet_balance != null
      ? Number(profileInfo.wallet_balance)
      : undefined;
  const [depositMethodOpen, setDepositMethodOpen] = useState(false);
  const [pickedDepositMethod, setPickedDepositMethod] = useState(null);
  const depositMethod =
    pickedDepositMethod ??
    (depositGateways[0]
      ? {
          method: "digital_payment",
          gateway: depositGateways[0].gateway,
          title: depositGateways[0].gateway_title || t("Digital Gateway"),
        }
      : walletAvailable
      ? { method: "wallet", title: t("Wallet") }
      : null);
  const { mutate: payDeposit, isLoading: depositPaying } = useMakePayment();
  const { data: surgePrice, mutate: surgeMutate } = useGetSurgePrice();
  const [state, checkoutDispatch] = useReducer(
    rentalCheckoutReducer,
    checkoutInitialState
  );

  const text1 = t("After completing the trip, you will receive a");
  const text2 = t(
    "cashback. The minimum purchase required to avail this offer is"
  );
  const text3 = t("However, the maximum cashback amount is");

  const handleCouponChange = (value) => {
    checkoutDispatch({
      type: ACTIONS.setRentalCouponCode,
      payload: value,
    });
  };

  const tripCost = getTotalAmount(cartList);
  const calculateProviderWiseDiscounts = calculateProviderWiseDiscount(
    cartList,
    tripCost
  );
  const isShowDiscount =
    calculateProviderWiseDiscounts > calculateTotalDiscount(cartList, tripCost);
  const tripDiscount =
    calculateProviderWiseDiscounts > calculateTotalDiscount(cartList, tripCost)
      ? calculateProviderWiseDiscounts
      : calculateTotalDiscount(cartList, tripCost);
  const discountDifference =
    calculateProviderWiseDiscounts === 0 ||
    calculateTotalDiscount(cartList, tripCost) === 0
      ? 0
      : Math.abs(
          calculateProviderWiseDiscounts -
            calculateTotalDiscount(cartList, tripCost)
        );

  const rentalCoupon =
    cartList?.carts?.length > 0 &&
    rentalCouponDiscount(
      state?.couponDiscount,
      cartList?.carts[0]?.provider,
      cartList
    );

  const subTotal = getRentalSubTotalPrice(
    cartList,
    rentalCoupon || 0,
    tripCost,
    tripDiscount > tripCost ? tripCost : tripDiscount
  );
  const storeData = cartList?.carts?.length > 0 && cartList?.carts[0]?.provider;
  const referDiscount = null;
  const vat_tax = getVat(cartList, storeData, referDiscount, rentalCoupon);
  const isIncluded = data?.tax_included === 0 ? data?.tax_amount : 0;
  const baseTotalPrice = getTotalPrice(
    cartList,
    isIncluded,
    rentalCoupon || 0,
    configData?.additional_charge || 0,
    tripCost,
    tripDiscount > tripCost ? tripCost : tripDiscount
  );

  const proFeatureEnabled = configData?.pro_member_status === 1;
  const hasToken = !!getToken();
  const { data: activeOfferRaw, isLoading: activeOfferLoading } =
    useGetProActiveOffer({
      enabled: proFeatureEnabled && hasToken,
    });
  const activeOffer = activeOfferRaw?.data ?? activeOfferRaw ?? null;
  const isProMember =
    Number(activeOffer?.plan_details?.days_remaining) > 0 ||
    Boolean(activeOffer?.plan_details?.plan_name);
  const isProActive = activeOffer?.status === true;
  const proBenefit = activeOffer?.benefit ?? null;
  const proOfferResolved =
    !(proFeatureEnabled && hasToken) || !activeOfferLoading;
  const proMinOrderAmount = Number(proBenefit?.min_order_amount) || 0;
  const proSubtotalForMinCheck = Number(subTotal) || 0;
  const proMinSatisfied =
    proBenefit?.min_order_status !== 1 ||
    proSubtotalForMinCheck >= proMinOrderAmount;
  const proOrderDiscountPct = Number(proBenefit?.percentage) || 0;
  const proOrderDiscountMax = Number(proBenefit?.max_amount) || 0;
  const proOrderDiscountActive =
    isProActive &&
    proBenefit?.type === "discount" &&
    proMinSatisfied &&
    proOrderDiscountPct > 0;
  const proOrderDiscountAmount = (() => {
    if (!proOrderDiscountActive) return 0;
    const raw = (proSubtotalForMinCheck * proOrderDiscountPct) / 100;
    return proOrderDiscountMax > 0 ? Math.min(raw, proOrderDiscountMax) : raw;
  })();
  const localTotalPrice = Math.max(
    0,
    Number(baseTotalPrice) - proOrderDiscountAmount
  );
  // `get-tax` answers with the backend's own bill (`breakdown`, API 15 Oct),
  // priced from the cart draft exactly as `trip-booking` will charge it —
  // per-flow rates, distance unit, trip discount, coupon, Pro discount. Use
  // it when present; the local estimate covers older backends.
  // The last bill `get-tax` gave for this cart is kept (across reloads and
  // tabs). When `get-tax` later refuses the cart (the admin turned its driving
  // option off), that bill stays on screen instead of a re-price from the
  // cart's flat driver fares; Confirm stays disabled (`billUnavailable`).
  // Keyed on what prices the trip, not on `updated_at`/`draft_version`: a
  // "now" trip's start is moved to the current time on every reload, which
  // touches the cart without changing its price.
  const cartUserData = cartList?.user_data;
  const heldBillKey =
    cartList?.carts?.length > 0
      ? JSON.stringify([
          cartUserData?.id,
          cartUserData?.driven_by,
          cartUserData?.rental_type,
          cartUserData?.duration ?? null,
          cartUserData?.estimated_hours ?? null,
          cartUserData?.distance ?? null,
          cartUserData?.return_at ?? null,
          cartList.carts.map((line) => [line?.id, line?.quantity, line?.price]),
          state?.couponDiscount?.discount ?? null,
        ])
      : null;
  useEffect(() => {
    if (!data?.breakdown || !heldBillKey) return;
    try {
      localStorage.setItem(
        HELD_BILL_STORAGE_KEY,
        JSON.stringify({ key: heldBillKey, breakdown: data.breakdown })
      );
    } catch {
      // Storage blocked: a refused cart falls back to its line prices.
    }
  }, [data?.breakdown, heldBillKey]);
  const heldBreakdown = (() => {
    if (!taxFailed || !heldBillKey) return null;
    try {
      const held = JSON.parse(
        localStorage.getItem(HELD_BILL_STORAGE_KEY) ?? "null"
      );
      return held?.key === heldBillKey ? held.breakdown : null;
    } catch {
      return null;
    }
  })();
  const breakdown = data?.breakdown ?? heldBreakdown;
  // Refused with no kept bill: the cart's own line prices, never driver fares.
  const lineBill =
    taxFailed && !breakdown ? cartBillFromLinePrices(cartList) : null;
  const bill = breakdown
    ? {
        tripCost: Number(breakdown.subtotal) || 0,
        tripDiscount: Number(breakdown.discount_on_trip) || 0,
        coupon: Number(breakdown.coupon_discount) || 0,
        pro: Number(breakdown.pro_discount) || 0,
        additionalCharge: Number(breakdown.additional_charge) || 0,
        tax: Number(breakdown.tax_amount) || 0,
        taxIncluded: breakdown.tax_status === "included",
        total: Number(breakdown.total) || 0,
      }
    : lineBill
    ? {
        tripCost: lineBill.tripCost,
        tripDiscount: lineBill.tripDiscount,
        coupon: 0,
        pro: 0,
        additionalCharge: Number(configData?.additional_charge) || 0,
        tax: 0,
        taxIncluded: false,
        total: Math.max(
          0,
          lineBill.tripCost -
            Math.min(lineBill.tripDiscount, lineBill.tripCost) +
            (Number(configData?.additional_charge) || 0)
        ),
      }
    : {
        tripCost,
        tripDiscount,
        coupon: Number(rentalCoupon) || 0,
        pro: proOrderDiscountActive ? proOrderDiscountAmount : 0,
        additionalCharge: Number(configData?.additional_charge) || 0,
        tax: Number(data?.tax_amount) || 0,
        taxIncluded: data?.tax_included === 1,
        total: localTotalPrice,
      };
  const totalPrice = bill.total;
  const couponTripCost = breakdown ? bill.tripCost : tripCost;
  const proSavingsMessage = (() => {
    if (!proBenefit) return undefined;
    const offerActive = isProActive;
    if (!offerActive) return undefined;

    const benefitType = proBenefit?.type;
    const offerType = proBenefit?.offer_type;
    const benefitPercentage = Number(proBenefit?.percentage) || 0;
    const benefitMaxAmount = Number(proBenefit?.max_amount) || 0;
    const chargeDiscountPct =
      Number(proBenefit?.charge_discount_percentage) || 0;
    const minOrderStatus = Number(proBenefit?.min_order_status) === 1;
    const minOrderAmount = Number(proBenefit?.min_order_amount) || 0;

    // Rental "cart subtotal" — already computed above as `subTotal` (trip
    // cost minus discounts/coupon). Reusing it keeps this message in sync
    // with the totals row the user sees just below.
    const cartSubtotal = Math.max(0, Number(subTotal) || 0);

    const qualifiesForOffer =
      !minOrderStatus || minOrderAmount <= 0 || cartSubtotal >= minOrderAmount;
    const amountToReachMin = Math.max(0, minOrderAmount - cartSubtotal);

    if (!qualifiesForOffer) {
      const amountToReachText = getAmountWithSign(amountToReachMin);
      return `${t("Add")} ${amountToReachText} ${t(
        "more to save with Pro Plan"
      )}`;
    }
    if (benefitType === "discount") {
      const rawDiscount = (cartSubtotal * benefitPercentage) / 100;
      const savedAmount =
        benefitMaxAmount > 0
          ? Math.min(rawDiscount, benefitMaxAmount)
          : rawDiscount;
      if (savedAmount > 0) {
        const savedText = getAmountWithSign(savedAmount);
        return `${t("You save")} ${savedText} ${t("with Pro Plan")}`;
      }
      return undefined;
    }
    if (benefitType === "delivery_fee") {
      if (offerType === "full_free" || offerType === "free") {
        return t("Free delivery as a Pro member");
      }
      if (offerType === "partial_free" && chargeDiscountPct > 0) {
        return `${chargeDiscountPct}% ${t("off delivery as a Pro member")}`;
      }
      return undefined;
    }
    if (benefitType === "coupon") {
      return t("Pro coupon benefit unlocked");
    }
    return undefined;
  })();
  const [proModalOpen, setProModalOpen] = useState(false);
  const [proPaymentOpen, setProPaymentOpen] = useState(false);
  const [proSelectedPlan, setProSelectedPlan] = useState(null);
  const subscribeProMutation = useSubscribeProPlan();
  const handleProSubscribe = (plan) => {
    if (!plan) return;
    if (plan.price === 0) {
      subscribeProMutation.mutate(
        {
          plan_id: plan.id,
          payment_type: "free_trial",
          payment_method: "free_trial",
          callback_url:
            typeof window !== "undefined" ? window.location.href : "",
        },
        {
          onSuccess: (res) => {
            const redirect = res?.redirect_link ?? res?.data?.redirect_link;
            if (redirect && typeof window !== "undefined") {
              window.location.href = redirect;
              return;
            }
            toast.success(t("Subscribed successfully"));
            setProModalOpen(false);
          },
          onError: (err) => {
            toast.error(
              err?.response?.data?.message || t("Subscription failed")
            );
          },
        }
      );
      return;
    }
    setProSelectedPlan(plan);
    setProModalOpen(false);
    setProPaymentOpen(true);
  };
  // Signed-in customers may edit this trip's contact at checkout; the edit
  // goes into this booking only (the profile is unchanged).
  const [tripContactOverride, setTripContactOverride] = useState(null);

  // The applied coupon and this trip's contact live in this page's state, so a
  // reload dropped them. Keep them for the tab's session, per provider.
  const draftProviderId = rentalCart?.provider?.id;
  const [draftReady, setDraftReady] = useState(false);
  useEffect(() => {
    if (draftReady || !draftProviderId) return;
    try {
      const draft = JSON.parse(sessionStorage.getItem(CHECKOUT_DRAFT_KEY));
      if (draft && String(draft.providerId) === String(draftProviderId)) {
        if (draft.couponDiscount) {
          checkoutDispatch({
            type: ACTIONS.setCouponDiscount,
            payload: draft.couponDiscount,
          });
          checkoutDispatch({
            type: ACTIONS.setRentalCouponCode,
            payload: draft.couponCode || "",
          });
        }
        if (draft.contact) setTripContactOverride(draft.contact);
      }
    } catch {
      // No stored draft, or storage is blocked: start clean.
    }
    setDraftReady(true);
  }, [draftReady, draftProviderId]);
  useEffect(() => {
    if (!draftReady || !draftProviderId) return;
    try {
      if (state.couponDiscount || tripContactOverride) {
        sessionStorage.setItem(
          CHECKOUT_DRAFT_KEY,
          JSON.stringify({
            providerId: draftProviderId,
            couponDiscount: state.couponDiscount || null,
            couponCode: state.rental_coupon_code || "",
            contact: tripContactOverride || null,
          })
        );
      } else {
        sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
      }
    } catch {
      // Storage blocked: the page still works, it just forgets on reload.
    }
  }, [
    draftReady,
    draftProviderId,
    state.couponDiscount,
    state.rental_coupon_code,
    tripContactOverride,
  ]);
  const resolvedContact = resolveContactPerson({
    guestUserInfo,
    profileInfo,
    token: getToken(),
  });
  const tripContactPerson =
    getToken() && tripContactOverride
      ? {
          name: tripContactOverride.name ?? resolvedContact.name,
          number: tripContactOverride.number ?? resolvedContact.number,
          email: tripContactOverride.email ?? resolvedContact.email,
        }
      : resolvedContact;
  const tripObject = {
    provider_id:
      Array.isArray(cartList?.carts) && cartList.carts.length > 0
        ? cartList.carts[0]?.provider?.id
        : null,
    // RENTAL_API_CHANGES §8: any trip type of the cart (one_way, round_way,
    // monthly, …) plus `driven_by`; the backend prices the trip from the cart
    // draft, so `trip_amount` is the same total `get-tax` returned.
    trip_type: cartList?.user_data?.rental_type,
    driven_by: cartList?.user_data?.driven_by || undefined,
    trip_amount: totalPrice,
    additional_note: state.additionalNotes,
    coupon_code: state?.rental_coupon_code,
    coupon_discount_amount: state?.couponDiscount?.discount,
    coupon_discount_title: state?.couponDiscount?.title,
    guest_id: getToken() ? null : getGuestId(),
    // `trip-booking` validates all three as `required`, so the previous `null`
    // for signed-in users answered 422 — and MainApi turns any 422 into a
    // redirect home, losing the booking. Resolve from the profile when signed
    // in, from the guest form otherwise.
    contact_person_name: tripContactPerson.name,
    contact_person_number: tripContactPerson.number,
    contact_person_email: tripContactPerson.email,
    schedule_at:
      scheduleAt === 1
        ? fTime(cartList?.user_data?.pickup_time)
        : fTime(new Date()),
    scheduled: scheduleAt,
  };

  useEffect(() => {
    if (cartList?.carts?.length > 0) {
      rentalTaxMutate(tripObject, {
        onError: onErrorResponse,
      });
    }
  }, [cartList, state?.couponDiscount?.discount]);
  // Problems the booking would be refused for, caught before calling it.
  const bookingBlocker = () => {
    if (charges?.trip_limits_message) return charges.trip_limits_message;
    // Guests book driver-driven trips only with guest checkout ON (QA HS-RW-068).
    if (!getToken() && configData?.guest_checkout_status !== 1) {
      return t("Please sign in to book this trip");
    }
    if (isSelfDriven && !getToken()) {
      return t("Sign in to add your documents for a self-driven trip");
    }
    if (isSelfDriven && documentsRequired && !documentsReady) {
      return t(
        "Upload your driving license and identity document to book a self-driven trip."
      );
    }
    if (isSelfDriven && securityDeposit > 0 && !depositMethod) {
      return t("No payment method is available for the security deposit");
    }
    // A scheduled start that passed while the customer was on this page, or
    // a cart (old search, reorder) whose start has long gone. Booking that
    // would silently turn it into a trip starting now.
    const pickupTime = cartList?.user_data?.pickup_time;
    if (
      isPastRentalTime(pickupTime) ||
      (scheduleAt === 1 &&
        pickupTime &&
        new Date(pickupTime).getTime() < Date.now())
    ) {
      return t("The trip start time has passed. Please choose a new time.");
    }
    return null;
  };

  // Pays a self-driven trip's deposit (API §10a). A gateway comes back to
  // checkout with `flag`; wallet settles in place and calls `onDone`.
  const payTripDeposit = (
    tripId,
    { onDone, onFail, method = depositMethod }
  ) => {
    payDeposit(
      {
        trip_id: tripId,
        payment_for: "deposit",
        payment_method: method.method,
        payment_gateway: method.gateway ?? method.method,
        callback_url: `${
          window.location.origin
        }/rental/checkout?${DEPOSIT_RETURN_QUERY}=${tripId}&${DEPOSIT_AMOUNT_QUERY}=${
          depositFailedAmount || securityDeposit
        }`,
        payment_platform: "web",
        guest_id: getToken() ? undefined : getGuestId(),
      },
      {
        onSuccess: (response) => {
          if (method.method === "digital_payment") {
            const redirect = getRedirectLink(response);
            if (redirect) {
              followPaymentRedirect(redirect, Router);
              return;
            }
          } else if (response?.message) {
            toast.success(response.message);
          }
          onDone();
        },
        onError: (error) => {
          onErrorResponse(error);
          onFail?.();
        },
      }
    );
  };

  // Back from the deposit gateway: success opens the trip; a failed or
  // cancelled payment stays here with the failed popup (the trip is booked
  // and its deposit can be paid again).
  // Gateways often glue "?flag=fail" onto our `?trip_id=…`, so the id can
  // arrive as "777?flag=fail" with no `flag` key: read both through the
  // shared callback helpers.
  const returnQuery = withoutPaymentCallbackFlag(router.query);
  const returnTripId = returnQuery[DEPOSIT_RETURN_QUERY];
  const [depositFailedAmount, setDepositFailedAmount] = useState(0);
  const [depositFailedTripId, setDepositFailedTripId] = useState(null);
  const depositReturnedRef = useRef(false);
  useEffect(() => {
    if (!router.isReady || !returnTripId) return;
    const flag = getPaymentCallbackFlag(router.query, router.asPath);
    if (flag === "fail" || flag === "cancel") {
      depositReturnedRef.current = true;
      setDepositFailedAmount(Number(returnQuery[DEPOSIT_AMOUNT_QUERY]) || 0);
      setDepositFailedTripId(returnTripId);
      return;
    }
    Router.replace(tripStatusUrl(returnTripId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, returnTripId, router.asPath]);
  // A paid deposit only passes through checkout on its way to the trip. The
  // booking has already emptied the cart, so the page below would render an
  // empty summary, a zero bill and a dead "Confirm Booking" bar until the
  // replace lands. `asPath` carries the id before the router is ready, so the
  // very first paint is covered too.
  const depositReturnFlag = getPaymentCallbackFlag(router.query, router.asPath);
  const openingTripAfterDeposit =
    (Boolean(returnTripId) || /[?&]trip_id=/.test(router.asPath || "")) &&
    depositReturnFlag !== "fail" &&
    depositReturnFlag !== "cancel";
  const openFailedTrip = () => Router.push(tripStatusUrl(depositFailedTripId));
  // Closing keeps the customer here: only the gateway's result leaves the URL.
  const closeDepositFailed = () => {
    setDepositFailedTripId(null);
    Router.replace("/rental/checkout", undefined, { shallow: true });
  };
  // Pay: the failed popup steps aside for the payment-method sidebar, and the
  // picked method pays the deposit at once. Closing the sidebar without a
  // pick, or a refused payment, brings the popup back.
  const [payingFailedDeposit, setPayingFailedDeposit] = useState(false);
  const retryPickedRef = useRef(false);
  const retryDeposit = () => {
    retryPickedRef.current = false;
    setPayingFailedDeposit(true);
    setDepositMethodOpen(true);
  };
  const handleDepositMethodPicked = (method) => {
    setPickedDepositMethod(method);
    if (!payingFailedDeposit) return;
    retryPickedRef.current = true;
    payTripDeposit(depositFailedTripId, {
      method,
      onDone: openFailedTrip,
      onFail: () => setPayingFailedDeposit(false),
    });
  };
  const closeDepositMethod = () => {
    setDepositMethodOpen(false);
    if (payingFailedDeposit && !retryPickedRef.current) {
      setPayingFailedDeposit(false);
    }
  };

  const handleTripPlace = () => {
    // No bill from `get-tax`: nothing trustworthy to book (Confirm is disabled).
    if (taxFailed) return;
    const blocker = bookingBlocker();
    if (blocker) {
      toast.error(blocker, { id: "rental-booking-blocked" });
      if (
        !getToken() &&
        (isSelfDriven || configData?.guest_checkout_status !== 1)
      ) {
        // Sign in here; the cart and the page stay as they are.
        dispatch(setOpenSignInModal(true));
      } else if (
        isSelfDriven &&
        getToken() &&
        documentsRequired &&
        !documentsReady
      ) {
        setDocumentsOpen(true);
      }
      return;
    }
    mutate(
      { ...tripObject, draft_version: cartList?.draft_version || undefined },
      {
        onSuccess: (data) => {
          // `trip-booking` answers with the v4.2 envelope, so the mutation hands
          // back the unwrapped `content` — an object carrying the new trip's id,
          // where this used to receive the bare id. Interpolating the object
          // built `/rental/trip-status/[object Object]`, and the details endpoint
          // answers that with "Trip data not found". Accept either shape.
          const tripId =
            data?.trip_id ??
            data?.id ??
            (data && typeof data === "object" ? null : data);
          if (!tripId) return;
          try {
            sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
          } catch {
            // ignore
          }
          // Guests go back home after booking; signed-in customers see the trip.
          const isGuest = !getToken();
          const finishBooking = () => {
            if (isGuest) {
              // Like the other modules: the trip id and phone feed the success
              // popup the rental home shows to guests.
              dispatch(setGuestUserOrderId(tripId));
              dispatch(setOrderInformation({ phone: tripContactPerson.number }));
              dispatch(setOrderDetailsModalOpen(true));
            }
            Router.push(isGuest ? "/home" : tripStatusUrl(tripId));
          };
          if (securityDeposit > 0 && depositMethod) {
            // The trip is booked either way; the deposit can be paid later.
            payTripDeposit(tripId, {
              onDone: finishBooking,
              onFail: finishBooking,
            });
            return;
          }
          finishBooking();
        },
        onError: (error) => {
          onErrorResponse(error);
          const codes = error?.response?.data?.errors?.map((e) => e?.code) ?? [];
          if (codes.includes("documents") && getToken()) setDocumentsOpen(true);
        },
      },
    );
  };

  const handleSuccess = (response) => {
    if (
      Number.parseInt(response?.data?.min_purchase) <= Number.parseInt(tripCost)
    ) {
      if (response?.data?.discount_type === "percent") {
        dispatch(setCouponInfo(response.data));
        toast.success(t("Coupon Applied"));
        dispatch(setCouponType(response.data.coupon_type));
        checkoutDispatch({
          type: ACTIONS.setCouponDiscount,
          payload: { ...response.data },
        });
      } else {
        if (response?.data?.discount && tripCost >= response?.data?.discount) {
          dispatch(setCouponInfo(response.data));
          toast.success(t("Coupon Applied"));
          dispatch(setCouponType(response.data.coupon_type));
          checkoutDispatch({
            type: ACTIONS.setCouponDiscount,
            payload: { ...response.data },
          });
        } else {
          toast.error(t("Your total price must be more then coupon amount"));
        }
      }
    } else {
      toast.error(
        `${t(coupon_minimum)} ${getAmountWithSign(
          response?.data?.min_purchase
        )}`
      );
    }
  };

  const { isLoading: couponIsLoading, refetch } = useQuery(
    "apply-coupon-rental",
    () =>
      CouponApi.applyCoupon(state.rental_coupon_code, rentalCart?.provider?.id),
    {
      onSuccess: handleSuccess,
      onError: onErrorResponse,
      enabled: false,
      retry: 1,
    }
  );

  const handleApply = async () => {
    if (state.rental_coupon_code) {
      await refetch();
    } else {
      toast.error(t("Enter your coupon code"));
    }
  };

  const removeCoupon = () => {
    checkoutDispatch({
      type: ACTIONS.setCouponDiscount,
      payload: null,
    });
    checkoutDispatch({
      type: ACTIONS.setRentalCouponCode,
      payload: "",
    });
    dispatch(setCouponInfo(null));
  };

  let zoneId;
  if (typeof window !== "undefined") {
    zoneId = JSON.parse(localStorage.getItem("zoneid"));
  }

  // An empty cart here can be a stale copy written over the fresh one, so
  // ask the backend before leaving: go home only when its cart is empty too.
  const { refetch: refetchRentalCart } = useGetBookingList(getGuestId());
  // Checked once per visit; `zoneId` is re-parsed every render, so the effect
  // keys on whether there is one, not on the parsed array.
  const cartCheckedRef = useRef(false);
  const [cartCheckFailed, setCartCheckFailed] = useState(false);
  // The backend confirmed there is nothing to check out.
  const [cartEmpty, setCartEmpty] = useState(false);
  const hasZone = Boolean(zoneId);
  const zoneWarnedRef = useRef(false);
  useEffect(() => {
    if (!isRehydrated) return; // wait for redux-persist to restore cart
    // The backend derives the trip's zone from the pickup coordinates server
    // side (it doesn't require this header), so a missing zoneid shouldn't
    // bounce the customer home and lose their cart (QA HS-RW-054) — just
    // prompt them to pick a location, once.
    if (!hasZone) {
      if (!zoneWarnedRef.current) {
        zoneWarnedRef.current = true;
        toast.error(t("Please select your delivery location to continue"), {
          id: "rental-checkout-no-zone",
        });
      }
      return;
    }
    // Back from the deposit gateway the booking has emptied the cart; the
    // customer stays on checkout even after closing the failed popup.
    if (returnTripId || depositReturnedRef.current) return;
    // `cartList` starts as an empty array (no `carts` at all) for a visitor
    // with nothing in the cart, so check on "no carts", not only `carts: []`.
    if (cartList?.carts?.length > 0 || cartCheckedRef.current) return;
    cartCheckedRef.current = true;
    refetchRentalCart().then(({ data, isError }) => {
      // A failed check proves nothing: stay rather than lose the cart.
      if (isError || !data) {
        setCartCheckFailed(true);
        return;
      }
      if (data.carts?.length > 0) {
        dispatch(setCartList(data));
      } else {
        setCartEmpty(true);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartList?.carts?.length, hasZone, isRehydrated, returnTripId]);

  const [tripTimeOpen, setTripTimeOpen] = useState(false);
  const { mutate: updateTripTime, isLoading: tripTimeSaving } =
    usePostLocationUpdate();
  const handleTripTimeConfirm = (start, end) => {
    const userData = cartList?.user_data;
    updateTripTime(
      {
        ...userData,
        userId: userData?.id,
        pickup_time: formattedDate(start),
        ...(end ? { return_at: formattedDate(end) } : {}),
        guest_id: getToken() ? null : getGuestId(),
      },
      {
        onSuccess: (res) => {
          if (res?.carts) dispatch(setCartList(res));
          else
            refetchRentalCart().then(({ data: fresh }) => {
              if (fresh?.carts) dispatch(setCartList(fresh));
            });
        },
        onError: onErrorResponse,
      }
    );
  };

  // A start time that has passed (an old search, a cart left open, a reorder)
  // moves to the current time, instead of asking the customer to pick again.
  // Tried once per stale time, so a refused update can't loop; then the notice
  // below with its "choose a new time" button stays.
  const autoTimeTriedRef = useRef(null);
  useEffect(() => {
    const userData = cartList?.user_data;
    const pickup = userData?.pickup_time;
    if (!cartList?.carts?.length || !pickup || tripTimeSaving) return;
    if (!isPastRentalTime(pickup) || autoTimeTriedRef.current === pickup) return;
    // Round way keeps its return date; if that has passed too, both need a pick.
    if (
      userData?.rental_type === "round_way" &&
      userData?.return_at &&
      new Date(userData.return_at).getTime() < Date.now()
    ) {
      autoTimeTriedRef.current = pickup;
      return;
    }
    autoTimeTriedRef.current = pickup;
    handleTripTimeConfirm(new Date());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartList?.user_data?.pickup_time, cartList?.carts?.length]);

  // Ignores stale onSuccess resolutions from a superseded amount.
  const latestTotalPriceRef = useRef(totalPrice);
  useEffect(() => {
    latestTotalPriceRef.current = totalPrice;
  }, [totalPrice]);
  const handleCashbackAmount = (data) => {
    if (totalPrice !== latestTotalPriceRef.current) return;
    setCashbackAmount(data);
  };
  const { refetch: refetchCashbackAmount } = useGetCashBackAmount({
    amount: totalPrice,
    handleSuccess: handleCashbackAmount,
  });
  useEffect(() => {
    if (totalPrice > 0) {
      refetchCashbackAmount();
    }
  }, [totalPrice]);
  const cashbackNote =
    getToken() && cashbackAmount?.cashback_amount > 0
      ? `${text1} ${
          cashbackAmount?.cashback_type === "percentage"
            ? cashbackAmount?.cashback_amount + "%"
            : getAmountWithSign(cashbackAmount?.cashback_amount)
        } ${text2} ${getAmountWithSign(cashbackAmount?.min_purchase)}. ${
          cashbackAmount?.cashback_type === "percentage"
            ? `${text3} ${getAmountWithSign(cashbackAmount?.max_discount)}.`
            : ""
        }`
      : null;

  // Passing through to the trip: confirm the deposit went through and say
  // where the customer is being taken, instead of flashing a stripped
  // checkout until the replace to `/rental/trip-status/[id]` lands.
  if (openingTripAfterDeposit) {
    return (
      <CustomContainer>
        <RentalRedirectLoader
          title="Security deposit payment successful!"
          subtitle="Opening your trip..."
        />
      </CustomContainer>
    );
  }

  // Nothing to show until the cart is known: no empty summary, zero bill or
  // live buttons. A deposit retry stays on the page with its cart already gone.
  if (
    !cartList?.carts?.length &&
    !returnTripId &&
    !depositReturnedRef.current &&
    !cartCheckFailed
  ) {
    return cartEmpty ? <RentalCheckoutEmpty /> : <RentalCheckoutShimmer />;
  }

  // Shown only once the automatic reset to now was tried (or can't be).
  const pickupPassed =
    isPastRentalTime(cartList?.user_data?.pickup_time) &&
    !tripTimeSaving &&
    autoTimeTriedRef.current !== null;
  // The bill comes from `get-tax`; until it answers, the local estimate could
  // differ from what is charged, so neither amounts nor Confirm are offered.
  const billLoading =
    cartList?.carts?.length > 0 && (taxLoading || (!data && !taxFailed));
  // `get-tax` refused the cart (e.g. the admin turned its driving option off).
  // The local estimate would re-price it from the cart's flat driver fares, so
  // no amounts are shown and the trip can't be confirmed.
  const billUnavailable =
    cartList?.carts?.length > 0 && !taxLoading && taxFailed;

  // Figma 5506-63207 (Checkout - Hour wise, Day wise); phones 5506-128591.
  return (
    <CustomContainer>
      <Stack
        direction={{ xs: "column", md: "row" }}
        alignItems={{ xs: "stretch", md: "flex-start" }}
        gap={{ xs: "16px", md: "32px" }}
        sx={{
          mt: { xs: "20px", md: "24px" },
          mb: { xs: 0, md: "40px" },
        }}
      >
        <Stack gap={{ xs: "16px", md: "20px" }} sx={{ flex: 1, minWidth: 0 }}>
          <RentalCheckoutHeader
            provider={rentalCart?.provider}
            vehicle={rentalCart?.vehicle}
          />
          {charges?.trip_limits_message && (
            // The cart is outside the provider's trip limits; booking is blocked.
            <Box
              role="alert"
              sx={{
                px: "16px",
                py: "12px",
                borderRadius: "8px",
                fontSize: "14px",
                lineHeight: 1.3,
                color: theme.palette.error.dangerText,
                backgroundColor: theme.palette.error.dangerTertiary,
              }}
            >
              {charges.trip_limits_message}
            </Box>
          )}
          {pickupPassed && (
            <Stack
              role="alert"
              direction={{ xs: "column", sm: "row" }}
              alignItems={{ xs: "stretch", sm: "center" }}
              gap="12px"
              sx={{
                px: "16px",
                py: "12px",
                borderRadius: "8px",
                backgroundColor: theme.palette.error.dangerTertiary,
              }}
            >
              <Typography
                sx={{
                  flex: 1,
                  fontSize: "14px",
                  lineHeight: 1.3,
                  color: theme.palette.error.dangerText,
                }}
              >
                {t("The trip start time has passed. Please choose a new time.")}
              </Typography>
              <Button
                variant="contained"
                disabled={tripTimeSaving}
                onClick={() => setTripTimeOpen(true)}
                sx={{
                  flexShrink: 0,
                  height: "36px",
                  px: 2,
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: 600,
                  textTransform: "none",
                  boxShadow: "none",
                  "&:hover": { boxShadow: "none" },
                }}
              >
                {t("Change Time")}
              </Button>
            </Stack>
          )}
          {!cartList?.user_data ? (
            <Skeleton
              variant="rounded"
              height={226}
              sx={{ borderRadius: "16px" }}
            />
          ) : (
            <RentalCheckoutTripSummary
              userData={cartList?.user_data}
              providerPickup={charges?.pickup_location}
              provider={{
                name: providerDetails?.name ?? rentalCart?.provider?.name,
                logo: providerDetails?.logo_full_url,
                address:
                  providerDetails?.address ?? rentalCart?.provider?.address,
              }}
            />
          )}
          <RentalCheckoutCustomerInfo
            configData={configData}
            needsDocuments={isSelfDriven && documentsRequired}
            documentsReady={documentsReady}
            onAddDocuments={openDocuments}
            contactOverride={tripContactOverride}
            onContactOverride={setTripContactOverride}
          />
          <RentalCheckoutPaymentMethod
            totalPrice={totalPrice}
            selfDriven={isSelfDriven}
            securityDeposit={securityDeposit}
            depositMethodTitle={depositMethod?.title}
            depositMethodIcon={
              depositMethod?.method === "wallet"
                ? "fi-sr-wallet"
                : "fi-sr-credit-card"
            }
            onEditDepositMethod={() => setDepositMethodOpen(true)}
          />
          {getToken() && rentalCart?.provider?.id && (
            <RentalHaveCoupon
              provider_id={rentalCart.provider.id}
              // The coupon's minimum purchase is checked against the trip cost
              // on the bill (`get-tax`), which prices every trip type; the
              // local estimate only knows hourly, day and distance trips.
              tripCost={couponTripCost}
              appliedCoupon={state?.couponDiscount}
              setCouponDiscount={(data) => {
                checkoutDispatch({
                  type: ACTIONS.setCouponDiscount,
                  payload: data ? { ...data } : null,
                });
                checkoutDispatch({
                  type: ACTIONS.setRentalCouponCode,
                  payload: data ? data.code : "",
                });
              }}
            />
          )}
        </Stack>
        <Box
          sx={{
            width: { xs: "100%", md: "366px" },
            flexShrink: 0,
            position: { md: "sticky" },
            top: { md: "80px" },
          }}
        >
          <RentalCheckoutBilling
            carts={cartList?.carts}
            userData={cartList?.user_data}
            tripCost={bill.tripCost}
            tripDiscount={bill.tripDiscount}
            couponDiscount={bill.coupon}
            proDiscount={bill.pro}
            taxAmount={bill.tax}
            taxIncluded={bill.taxIncluded}
            additionalCharge={bill.additionalCharge}
            totalPrice={totalPrice}
            isLoading={isLoading || depositPaying}
            billLoading={billLoading}
            confirmDisabled={billUnavailable}
            onConfirm={handleTripPlace}
          >
            {cashbackNote && (
              <Box
                sx={{
                  borderRadius: "8px",
                  px: "12px",
                  py: "8px",
                  fontSize: "12px",
                  lineHeight: 1.3,
                  borderLeft: `2px solid ${theme.palette.primary.main}`,
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                  color: theme.palette.neutral[1050],
                }}
              >
                {cashbackNote}
              </Box>
            )}
          </RentalCheckoutBilling>
        </Box>
      </Stack>
      <RentalDateTimeModal
        open={tripTimeOpen}
        mode={cartList?.user_data?.rental_type === "round_way" ? "range" : "single"}
        value={null}
        endValue={null}
        // No scheduled booking: the new start is "now", only a return is picked.
        startLocked={!providerAllowsSchedule(providerDetails)}
        onClose={() => setTripTimeOpen(false)}
        onConfirm={handleTripTimeConfirm}
      />
      <RentalDepositMethodDrawer
        open={depositMethodOpen}
        onClose={closeDepositMethod}
        value={depositMethod}
        onChange={handleDepositMethodPicked}
        gateways={depositGateways}
        walletAvailable={walletAvailable}
        walletBalance={walletBalance}
        amount={depositFailedAmount || securityDeposit}
        confirmLabel={payingFailedDeposit ? "Pay" : undefined}
      />
      <RentalDocumentsDrawer
        open={documentsOpen}
        onClose={() => setDocumentsOpen(false)}
        // The cart's `charges.documents` follows the saved documents.
        onSaved={handleDocumentsSaved}
      />
      <CustomModal
        openModal={!!depositFailedTripId && !payingFailedDeposit}
        handleClose={closeDepositFailed}
      >
        <RentalDepositFailedModal
          tripId={depositFailedTripId}
          amount={depositFailedAmount || securityDeposit}
          onClose={closeDepositFailed}
          onRetry={retryDeposit}
          retrying={depositPaying}
          closeLabel="Cancel"
          retryLabel="Pay"
        />
      </CustomModal>
      {proFeatureEnabled && proModalOpen && (
        <ProPlanSubscriptionModal
          open={proModalOpen}
          onClose={() => setProModalOpen(false)}
          onSubscribe={handleProSubscribe}
          isSubmitting={subscribeProMutation.isLoading}
        />
      )}
      {proFeatureEnabled && proPaymentOpen && (
        <ProPlanPaymentModal
          open={proPaymentOpen}
          onClose={() => setProPaymentOpen(false)}
          plan={proSelectedPlan}
        />
      )}
    </CustomContainer>
  );
};

export default RentalCheckoutPage;
