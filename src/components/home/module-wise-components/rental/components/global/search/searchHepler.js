import cookie from "js-cookie";
import { getGuestId, getToken } from "helper-functions/getToken";
import { updateDestinationLocations } from "components/home/module-wise-components/rental/components/utils/bookingHepler";

export const formattedDate = (isoString) => {
  const date = new Date(isoString);
  const updatedDate = new Date(date.getTime()); // Add 6 hours

  const pad = (num) => num.toString().padStart(2, '0');

  return `${updatedDate.getFullYear()}-${pad(updatedDate.getMonth() + 1)}-${pad(updatedDate.getDate())} ` +
    `${pad(updatedDate.getHours())}:${pad(updatedDate.getMinutes())}:${pad(updatedDate.getSeconds())}`;
};


// Trip fields of the new rental cart API (RENTAL_API_CHANGES.md §5–7):
// `driven_by`, the new trip type names, `duration` in the type's unit,
// one way `destination_time`, round way `return_at` and the both-ways distance.
export const newTripApiFields = ({ search, drivenBy, routeData, userDate }) => {
  const direction = search?.trip_direction;
  const isMonth = search?.duration_unit === "month";
  const rentalType =
    direction === "one_way" || direction === "round_way"
      ? direction
      : search?.tripType === "distance_wise"
      ? "one_way"
      : isMonth
      ? "monthly"
      : search?.tripType;
  const routeKm = Number(routeData?.distanceMeters) / 1000 || 0;
  const routeHours = Number(String(routeData?.duration ?? "").replace("s", "")) / 3600 || 0;
  const stored = Number(search?.duration) || 0;
  // The search keeps a month as 30 days; the API takes months.
  const duration = isMonth ? Math.max(1, Math.round(stored / 30)) : stored;
  const fields = { rental_type: rentalType, driven_by: drivenBy || "driver" };
  // Distance trips carry no hours; an empty value fails the cart's > 0 check.
  if (rentalType === "one_way") {
    return { ...fields, estimated_hours: undefined, distance: routeKm, destination_time: routeHours };
  }
  if (rentalType === "round_way") {
    return {
      ...fields,
      estimated_hours: undefined,
      distance: routeKm * 2,
      destination_time: routeHours * 2,
      return_at: search?.return_date ? formattedDate(search.return_date) : null,
    };
  }
  return {
    ...fields,
    duration,
    estimated_hours: rentalType === "hourly" ? duration : undefined,
    destination_time: null,
    distance: null,
    pickup_time: formattedDate(userDate),
  };
};

// Why a cart draft can't go to checkout as is (a translation key or the API's
// own message), or null: the provider's trip limits, and a self-driven trip's
// documents.
export const cartBookingProblem = (cart) => {
  const charges = cart?.charges;
  if (charges?.trip_limits_message) return charges.trip_limits_message;
  if (charges?.driven_by === "self" && charges?.documents?.ready === false) {
    return "Upload your driving license and identity document to book a self-driven trip.";
  }
  return null;
};

export const bookingConfirm = ({
  id,
  locations,
  searchKey1,
  searchKey2,
  tripType,
  durationValue,
  dateValue,
  data,
  confirmMutate,
  dispatch,
  setCartList,
  toast,
  handleClose,
  onErrorResponse,
  quantity = 1,
  newTripApi = false,
  drivenBy,
  search,
  onBooked,
}) => {
  // 2025-01-22 03:48:00 PM
  const userDate = new Date(dateValue);
  const legacyCartObject = {
    vehicle_id: id,
    quantity: Math.max(1, Number(quantity) || 1),
    pickup_location: { ...locations?.pickup, location_name: searchKey1 },
    destination_location: {
      ...locations?.destination,
      location_name: searchKey2,
    },
    rental_type: tripType,
    estimated_hours: tripType === "day_wise" ? durationValue * 24 : durationValue,
    pickup_time: formattedDate(userDate),
    destination_time: Number(data?.duration?.replace('s', '')) / (60 * 60),
    distance: Math.floor(
      data?.distanceMeters
    ) / 1000,
    guest_id: getToken() ? null : getGuestId(),
  };
  // Older backends don't know the new fields or trip type names.
  const cartObject = newTripApi
    ? {
        ...legacyCartObject,
        ...newTripApiFields({ search, drivenBy, routeData: data, userDate }),
      }
    : legacyCartObject;

  confirmMutate(cartObject, {
    onSuccess: (res) => {
      if (res) {

        dispatch(setCartList(res));
        updateDestinationLocations({
          latitude: res.user_data?.destination_location?.lat,
          longitude: res.user_data?.destination_location?.lng,
          location_name: searchKey2,
        });
        cookie.set("cart-list", res?.carts?.length);
        // "Continue To Checkout" (`onBooked`) goes straight on, so no toast.
        if (!onBooked) {
          toast.success("The vehicle successfully added to your cart.");
        }
        handleClose?.();
        // Gets the cart payload (`carts`, `user_data`, `charges`) to decide what follows.
        onBooked?.(res);
      }
    },
    onError: onErrorResponse,
  });
};
