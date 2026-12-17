import MainApi from "../MainApi";
import { getToken } from "helper-functions/getToken";
import { getApiContent } from "../getApiContent";

// Callers read payload fields straight off the axios response — e.g.
// `response.data.order_id` after placing an order — and some also read
// `response.data.message` for the success toast. v4.2 moved the payload into
// `content` while leaving `message` on the envelope, so expose both: the
// envelope message first, then the payload spread over it so real fields win.
// Only success responses pass through here; axios rejects on failure, so
// `error.response.data.message` in the error handlers is unaffected.
const unwrap = (request) =>
  request.then((response) => {
    const content = getApiContent(response?.data);
    const isObject =
      !!content && typeof content === "object" && !Array.isArray(content);
    return {
      ...response,
      data: isObject
        ? { message: response?.data?.message, ...content }
        : content,
    };
  });

export const OrderApi = {
  placeOrder: (formData) => {
    return unwrap(MainApi.post("/api/v1/customer/order/place", formData));
  },
  // `customer/order/prescription/place` places an order from a chosen
  // prescription offer — it no longer takes a cart or order_attachment, the
  // request's own images are attached to the order automatically.
  prescriptionOfferPlaceOrder: ({
    store_id,
    order_type,
    payment_method,
    prescription_offer_id,
    prescription_offer_item_ids,
    distance,
    address,
    latitude,
    longitude,
    dm_tips,
    coupon_code,
    partial_payment,
    bring_change_amount,
    extra_packaging_amount,
    delivery_id,
    delivery_type,
    area_id,
    zip_code_id,
    instructions,
  }) => {
    return unwrap(
      MainApi.post("/api/v1/customer/order/prescription/place", {
        store_id,
        order_type,
        payment_method,
        prescription_offer_id,
        prescription_offer_item_ids,
        dm_tips,
        ...(coupon_code && { coupon_code }),
        ...(partial_payment && { partial_payment }),
        ...(bring_change_amount != null && { bring_change_amount }),
        ...(extra_packaging_amount > 0 && { extra_packaging_amount }),
        ...(delivery_id != null && { delivery_id }),
        ...(delivery_type && { delivery_type }),
        ...(instructions && { order_note: instructions }),
        // Sent only when the customer picked one here; otherwise the server
        // falls back to the ones saved on the original prescription request.
        ...(area_id != null && { area_id }),
        ...(zip_code_id != null && { zip_code_id }),
        // Required by PlaceOrderRequest unless order_type is take_away —
        // area_id/zip_code_id auto-fill server-side from the request's saved
        // address, but these do not.
        ...(order_type !== "take_away" && { distance, address, latitude, longitude }),
      }),
    );
  },
  // new feature -->
  prescriptionRequest: (orderData) => {
    const {
      store_id,
      distance,
      address,
      longitude,
      latitude,
      prescriptionImages,
      contact_person_name,
      contact_person_number,
      contact_person_email,
      order_type,
      payment_method,
      order_note,
      dm_tips,
      unavailable_item_note,
      delivery_instruction,
      instructions,
      area_id,
      zip_code_id,
      guest_id,
      is_prescription,
      delivery_id,
      delivery_type,
    } = orderData;
    let formData = new FormData();
    store_id && formData.append("store_id", store_id);
    formData.append("distance", distance);
    formData.append("address", address);
    formData.append("longitude", longitude);
    formData.append("latitude", latitude);

    const filterBinaryImages = prescriptionImages.filter((img) => !img.name);
    const filterUrlImages = prescriptionImages.filter((img) => img.name);

    filterBinaryImages?.length &&
      filterBinaryImages.forEach((image) => {
        formData.append("images[]", image?.file);
      });
    filterUrlImages?.length &&
      filterUrlImages.forEach((image) => {
        formData.append("saved_images[]", image?.name);
      });

    contact_person_number &&
      formData.append("contact_person_number", contact_person_number);
    contact_person_name &&
      formData.append("contact_person_name", contact_person_name);
    contact_person_email &&
      formData.append("contact_person_email", contact_person_email);

    formData.append("order_type", order_type);
    formData.append("payment_method", payment_method);
    formData.append("dm_tips", dm_tips);
    formData.append("guest_id", guest_id);
    formData.append("is_prescription", is_prescription);
    order_note && formData.append("order_note", order_note);
    unavailable_item_note &&
      formData.append("unavailable_item_note", unavailable_item_note);
    delivery_instruction &&
      formData.append("delivery_instruction", delivery_instruction);
    instructions && formData.append("instructions", instructions);
    area_id != null && formData.append("area_id", area_id);
    zip_code_id != null && formData.append("zip_code_id", zip_code_id);
    delivery_id && formData.append("delivery_id", delivery_id);
    delivery_type && formData.append("delivery_type", delivery_type);

    return unwrap(
      MainApi.post("/api/v1/customer/prescription-requests", formData),
    );
  },
  prescriptionOfferDetails: (requestId, offerId) => {
    return unwrap(
      MainApi.get(
        `/api/v1/customer/prescription-requests/${requestId}/offers/${offerId}`,
      ),
    );
  },
  cancelPrescriptionRequest: (requestId) => {
    return unwrap(
      MainApi.put(`/api/v1/customer/prescription-requests/${requestId}/cancel`),
    );
  },
  orderHistory: (orderType, limit, offset) => {
    return unwrap(
      MainApi.get(
        `/api/v1/customer/order/${orderType}?limit=${limit}&offset=${offset}`,
      ),
    );
  },
  orderDetails: (order_id) => {
    return unwrap(
      MainApi.get(`/api/v1/customer/order/details?order_id=${order_id}`),
    );
  },
  orderTracking: (order_id) => {
    return unwrap(
      MainApi.get(`/api/v1/customer/order/track?order_id=${order_id}`),
    );
  },
  CancelOrder: (formData) => {
    return unwrap(MainApi.post("/api/v1/customer/order/cancel", formData));
  },
  FailedPaymentMethodUpdate: (formData) => {
    return unwrap(
      MainApi.post("/api/v1/customer/order/payment-method", formData),
    );
  },
  FailedPaymentMethodCancel: (formData) => {
    return unwrap(MainApi.post("/api/v1/customer/order/cancel", formData));
  },
};
