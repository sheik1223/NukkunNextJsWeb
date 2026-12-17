import { CustomStackFullWidth } from "../../styled-components/CustomStyles.style";
import OrderDetails from "../my-orders/order-details";
import BookingDetails from "../home/module-wise-components/service/components/my-bookings/booking-details";
import RentalTripDetails from "../home/module-wise-components/rental/components/trip-status/RentalTripDetails";

const TrackOrderDetails = ({
  trackOrderData,
  configData,
  rawTripDetails,
  rawServiceBookingTrackData,
}) => {
  const isBooking = trackOrderData?.module_type === "service";
  const isRental = trackOrderData?.module_type === "rental";

  return (
    <CustomStackFullWidth paddingTop="30px" spacing={2}>
      {trackOrderData?.id && (
        <CustomStackFullWidth>
          {isBooking ? (
            <BookingDetails
              configData={configData}
              id={trackOrderData?.id}
              page="track-order"
              initialData={rawServiceBookingTrackData}
            />
          ) : isRental ? (
            <RentalTripDetails
              configData={configData}
              id={trackOrderData?.id}
              initialData={rawTripDetails}
            />
          ) : (
            <OrderDetails
              configData={configData}
              id={trackOrderData?.id}
              page="track-order"
            />
          )}
        </CustomStackFullWidth>
      )}
    </CustomStackFullWidth>
  );
};

export default TrackOrderDetails;
