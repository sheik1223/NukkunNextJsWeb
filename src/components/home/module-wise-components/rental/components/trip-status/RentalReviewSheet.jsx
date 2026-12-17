import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { useSubmitRentalReview } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/review/useSubmitRentalReview";
import ReviewSheet from "components/my-orders/order-details/other-order/reviews/ReviewSheet";
import { useRef } from "react";
import toast from "react-hot-toast";

const RentalReviewSheet = ({
  open,
  onClose,
  tripId,
  vehicleIdentity,
  tripLines,
  refetchTripDetails,
}) => {
  const { mutateAsync: submitRentalReview } = useSubmitRentalReview();
  const hasSubmitted = useRef(false);

  const subjects = (vehicleIdentity ?? [])
    .filter((item) => !item?.rating)
    .map((item) => ({
      id: item.vehicle_identity_id,
      vehicleId: item.vehicle_id,
      name: item.vehicles?.name,
      caption: item.vehicle_identity_data?.license_plate_number,
      // Same source order as RentalVehicleInfoCard; `||` so an empty-string
      // URL falls through to the next candidate.
      image:
        tripLines?.find((line) => line?.id === item.trip_details_id)
          ?.vehicle_details?.thumbnail_full_url ||
        item.vehicle_thumbnail ||
        item.vehicles?.thumbnail_full_url,
    }));

  const handleSubmit = async ({ id, rating, comment }) => {
    if (!comment) {
      toast.error("Please write a comment");
      throw new Error("comment required");
    }
    const { vehicleId } = subjects.find((subject) => subject.id === id);
    await submitRentalReview(
      {
        rating,
        comment,
        trip_id: tripId,
        vehicle_identity_id: id,
        vehicle_id: vehicleId,
      },
      {
        onSuccess: (response) => toast.success(response?.message),
        onError: onErrorResponse,
      },
    );
    hasSubmitted.current = true;
  };

  const handleClose = () => {
    onClose();
    if (hasSubmitted.current) {
      hasSubmitted.current = false;
      refetchTripDetails?.();
    }
  };

  return (
    <ReviewSheet
      open={open}
      onClose={handleClose}
      onComplete={handleClose}
      onSubmit={handleSubmit}
      steps={[{ variant: "vehicle", subjects }]}
    />
  );
};

export default RentalReviewSheet;
