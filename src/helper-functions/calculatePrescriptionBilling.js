import { getCouponDiscount } from "utils/CustomFunctions";

// getCouponDiscount() reads a cart-shaped array (handlePurchasedAmount /
// getApplicableStoreDiscount expect .price / .quantity / .food_variations /
// .selectedOption). A prescription offer has none of the variation/addon
// machinery, so map each line down to the minimal shape that falls through
// to the plain `product.price * product.quantity` branch. `.price` here must
// be the pre-item-discount price (`base_price`), matching what the real cart
// stores in `.price` before getProductDiscount() is subtracted separately.
const toCartShape = (items) =>
  (items || []).map((item) => ({
    price: Number(item?.base_price) || 0,
    quantity: Number(item?.quantity) || 0,
  }));

/**
 * Prescription offer confirm screen has no cart and no checkout-summary API
 * call to lean on, so this mirrors the regular checkout's billing rows
 * (OrderCalculation.js) entirely client-side, reusing the same pure
 * `getCouponDiscount` helper the cart checkout uses.
 *
 * Pro discount has no pure client-side formula anywhere in the codebase —
 * the real checkout always reads `checkoutSummary.pro.discount` from the
 * server. This re-derives it from the Pro plan's own metadata
 * (`proBenefit.percentage` / `max_amount` / `min_order_status` /
 * `min_order_amount`), so treat it as a close approximation, not a
 * guaranteed byte-for-byte match with the backend.
 */
export const calculatePrescriptionBilling = ({
  items = [],
  deliveryFee = 0,
  deliveryTip = 0,
  additionalCharge = 0,
  extraPackagingAmount = 0,
  couponDiscount,
  storeData,
  isProActive = false,
  proBenefit,
}) => {
  const itemPrice = items.reduce(
    (total, item) =>
      total + (Number(item?.base_price) || 0) * (Number(item?.quantity) || 0),
    0,
  );
  const itemDiscount = items.reduce(
    (total, item) =>
      total +
      Math.max(
        (Number(item?.base_price) || 0) - (Number(item?.price) || 0),
        0,
      ) *
        (Number(item?.quantity) || 0),
    0,
  );

  const isFreeDeliveryCoupon = couponDiscount?.coupon_type === "free_delivery";

  // Free-delivery coupons don't discount the subtotal — they only zero the
  // delivery fee below, same as item-checkout/OrderCalculation.js.
  const couponAmount =
    couponDiscount && !isFreeDeliveryCoupon
      ? Number(
          getCouponDiscount(
            couponDiscount,
            storeData,
            toCartShape(items),
            itemDiscount,
          ),
        ) || 0
      : 0;

  const subtotalForPro = Math.max(itemPrice - itemDiscount - couponAmount, 0);

  let proDiscount = 0;
  if (isProActive && proBenefit?.type === "discount") {
    const percentage = Number(proBenefit?.percentage) || 0;
    const maxAmount = Number(proBenefit?.max_amount) || 0;
    const minOrderRequired = Number(proBenefit?.min_order_status) === 1;
    const minOrderAmount = Number(proBenefit?.min_order_amount) || 0;
    const meetsMinOrder = !minOrderRequired || subtotalForPro >= minOrderAmount;

    if (meetsMinOrder && percentage > 0) {
      proDiscount = subtotalForPro * (percentage / 100);
      if (maxAmount > 0) proDiscount = Math.min(proDiscount, maxAmount);
    }
  }

  const rawDeliveryFee = Number(deliveryFee) || 0;

  // Pro delivery-fee benefit — same 3-branch formula used client-side
  // elsewhere without a checkout-summary quote to lean on (parcel/Index.js,
  // RentalCartPage.js, StoreCartSidebar.js): full_free/free -> 0,
  // partial_free -> percentage off. Never stacks with a free-delivery coupon.
  let proDeliveryDiscount = 0;
  if (
    isProActive &&
    proBenefit?.type === "delivery_fee" &&
    !isFreeDeliveryCoupon &&
    rawDeliveryFee > 0
  ) {
    const minOrderRequired = Number(proBenefit?.min_order_status) === 1;
    const minOrderAmount = Number(proBenefit?.min_order_amount) || 0;
    const meetsMinOrder = !minOrderRequired || rawDeliveryFee >= minOrderAmount;
    if (meetsMinOrder) {
      const offerType = proBenefit?.offer_type;
      const chargeDiscountPct =
        Number(proBenefit?.charge_discount_percentage) || 0;
      if (offerType === "full_free" || offerType === "free") {
        proDeliveryDiscount = rawDeliveryFee;
      } else if (offerType === "partial_free" && chargeDiscountPct > 0) {
        proDeliveryDiscount = Math.min(
          rawDeliveryFee * (chargeDiscountPct / 100),
          rawDeliveryFee,
        );
      }
    }
  }

  const resolvedDeliveryFee = isFreeDeliveryCoupon
    ? 0
    : Math.max(rawDeliveryFee - proDeliveryDiscount, 0);
  const resolvedDeliveryTip = Number(deliveryTip) || 0;
  const resolvedAdditionalCharge = Number(additionalCharge) || 0;
  const resolvedExtraPackaging = Number(extraPackagingAmount) || 0;
  const total = Math.max(
    subtotalForPro -
      proDiscount +
      resolvedDeliveryFee +
      resolvedDeliveryTip +
      resolvedAdditionalCharge +
      resolvedExtraPackaging,
    0,
  );

  return {
    itemPrice,
    itemDiscount,
    couponDiscount: couponAmount,
    isFreeDeliveryCoupon,
    proDiscount,
    proDeliveryDiscount,
    deliveryFee: resolvedDeliveryFee,
    deliveryTip: resolvedDeliveryTip,
    additionalCharge: resolvedAdditionalCharge,
    extraPackaging: resolvedExtraPackaging,
    total,
  };
};
