import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { useSubmitDeliverymanReview } from "api-manage/hooks/react-query/review/useSubmitDeliverymanReview";
import { useSubmitItemReview } from "api-manage/hooks/react-query/review/useSubmitItemReview";
import { useSubmitServiceReview } from "components/home/module-wise-components/service/service-api-manage/hooks/react-query/service-reviews/useSubmitServiceReview";
import {
  extractReviewableItems,
  extractReviewableServiceItems,
} from "components/review/RateAndReview";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { useRef } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import ReviewSheet from "./ReviewSheet";
import { getReviewVariants } from "./reviewVariants";

const getServiceSubjects = (booking) => ({
  service: extractReviewableServiceItems(
    Array.isArray(booking?.details) ? booking.details : [],
  ).map((service) => ({
    id: service.service_id,
    name: service.service_name,
    caption: booking?.provider?.name,
    image: service.image_full_url,
  })),
});

const getSubjects = (trackData, data) => {
  const { store, delivery_man: deliveryMan, reviews } = trackData ?? {};
  const reviewedItemIds = new Set(
    (reviews ?? []).map((review) => review?.item_id),
  );
  const items = extractReviewableItems(
    Array.isArray(data) ? data : [],
    reviewedItemIds,
  );

  return {
    store: store
      ? [
          {
            id: store.id,
            name: store.name,
            caption: store.address,
            image: store.logo_full_url,
          },
        ]
      : [],
    deliveryman: deliveryMan
      ? [
          {
            id: deliveryMan.id,
            name: `${deliveryMan.f_name ?? ""} ${deliveryMan.l_name ?? ""}`.trim(),
            caption: deliveryMan.phone,
            image: deliveryMan.image_full_url,
          },
        ]
      : [],
    order: items.map((item) => ({
      id: item.id,
      itemId: item.item_id,
      orderId: item.order_id,
      name: item.item_details?.name,
      caption: getAmountWithSign(item.item_details?.price),
      image: item.image_full_url,
    })),
  };
};

const OrderReviewSheet = ({
  open,
  onClose,
  trackData,
  data,
  isBooking,
  onReviewed,
}) => {
  const { t } = useTranslation();
  const { mutateAsync: submitItemReview } = useSubmitItemReview();
  const { mutateAsync: submitDeliverymanReview } = useSubmitDeliverymanReview();
  const { mutateAsync: submitServiceReview } = useSubmitServiceReview();
  const hasSubmitted = useRef(false);
  const subjects = isBooking
    ? getServiceSubjects(data)
    : getSubjects(trackData, data);
  const variants = isBooking
    ? ["service"]
    : getReviewVariants(trackData?.module_type);

  const steps = variants.map((variant) => ({
    variant,
    subjects: subjects[variant],
  }));

  const requestOptions = {
    onSuccess: (response) => toast.success(response?.message),
    onError: onErrorResponse,
  };

  const submitters = {
    order: ({ id, rating, comment }) => {
      const item = subjects.order.find((subject) => subject.id === id);
      return submitItemReview(
        {
          rating,
          comment,
          delivery_man_id: null,
          item_id: item.itemId,
          order_id: item.orderId,
        },
        requestOptions,
      );
    },
    deliveryman: ({ id, rating, comment }) =>
      submitDeliverymanReview(
        { rating, comment, delivery_man_id: id, order_id: trackData.id },
        requestOptions,
      ),
    service: ({ id, rating, comment }) =>
      submitServiceReview(
        { booking_id: data.id, service_id: id, rating, comment },
        {
          ...requestOptions,
          onSuccess: (response) =>
            toast.success(response?.message ?? t("Review submitted")),
        },
      ),
    store: ({ rating, comment }) =>
      submitItemReview(
        {
          rating,
          comment,
          order_id: trackData.id,
        },
        requestOptions,
      ),
  };

  const handleSubmit = async (review, variant) => {
    await submitters[variant](review);
    hasSubmitted.current = true;
  };

  const handleClose = () => {
    onClose();
    if (hasSubmitted.current) {
      hasSubmitted.current = false;
      onReviewed?.();
    }
  };

  return (
    <ReviewSheet
      open={open}
      onClose={handleClose}
      onComplete={handleClose}
      onSubmit={handleSubmit}
      steps={steps}
    />
  );
};

export default OrderReviewSheet;
