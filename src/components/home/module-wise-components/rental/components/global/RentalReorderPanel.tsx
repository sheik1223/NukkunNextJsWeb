import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useDispatch, useSelector } from "react-redux";
import { useQueryClient } from "react-query";
import { useTranslation } from "react-i18next";
import { toast } from "react-hot-toast";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import usePostReorder, {
  reOrderToastMessageHandler,
} from "api-manage/hooks/react-query/order/usePostReorder";
import { setCartList } from "redux/slices/cart";
import { setRentalSearch } from "redux/slices/rentalSearch";
import usePostLocationUpdate from "../../rental-api-manage/hooks/react-query/confirm-booking/usePostLocationUpdate";
import { useGetVehicleDetails } from "../../rental-api-manage/hooks/react-query/details/useGetVehicleDetails";
import { useGetProviderDetails } from "../../rental-api-manage/hooks/react-query/provider/useGetProviderDetails";
import { useGetTripDetails } from "../../rental-api-manage/hooks/react-query/details/useGetTripDetails";
import RentalModifySearchDrawer from "../vehicle-search/RentalModifySearchDrawer";
import {
  bookableDriverTypes,
  searchFromTrip,
  tripLimitError,
  tripTypesByDriver,
} from "../vehicle-details/vehicleTripOptions";
import {
  cartBookingProblem,
  formattedDate,
  newTripApiFields,
} from "./search/searchHepler";
import { providerAllowsSchedule } from "../utils/providerSchedule";

interface Props {
  trip: any;
  /** The panel is about to show, so the card can stop its loader. */
  onReady: () => void;
  onClose: () => void;
}

// Reorder on a past trip: Trip Information opens with that trip filled in, for
// the customer to check and change. Their cart stays as it is until they
// continue; then the trip is reordered, updated to these choices, and checkout opens.
const RentalReorderPanel = ({ trip, onReady, onClose }: Props) => {
  const { t } = useTranslation();
  const router = useRouter();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const { configData } = useSelector((state: any) => state.configData);
  const rentalSearch = useSelector(
    (state: any) => state?.rentalSearch?.rentalSearch
  );
  const firstVehicle = trip?.trip_details?.[0]?.vehicle;
  // The panel shows what the Trip Details page shows, from the same API: the
  // last-trips row is only a summary. The row is the fallback if that call fails.
  const { data: fullTrip, isError: fullTripFailed } = useGetTripDetails(
    trip?.id
  ) as { data: any; isError: boolean };
  const tripLoaded = Boolean(fullTrip) || fullTripFailed;
  const tripData = useMemo(
    () => ({ ...trip, ...(fullTrip ?? {}) }),
    [trip, fullTrip]
  );
  const initialSearch = useMemo(() => searchFromTrip(tripData), [tripData]);
  const vehicleCount = (tripData?.trip_details ?? []).reduce(
    (total: number, line: any) => total + (Number(line?.quantity) || 0),
    0
  );

  const { data: vehicle } = useGetVehicleDetails(firstVehicle?.id, {
    enabled: Boolean(firstVehicle?.id),
    onError: () => {
      toast.error(t("Car is unavailable"), { id: "rental-reorder" });
      onClose();
    },
  }) as { data: any };
  const { data: provider } = useGetProviderDetails(
    trip?.provider?.id
  ) as { data: any };

  // The panel's form reads the search when it mounts, so it is saved first.
  const [searchSaved, setSearchSaved] = useState(false);
  useEffect(() => {
    if (!tripLoaded) return;
    dispatch(setRentalSearch(initialSearch));
    setSearchSaved(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripLoaded]);
  const open = searchSaved && Boolean(vehicle);
  useEffect(() => {
    if (open) onReady();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const { mutate: reorder } = usePostReorder();
  const { mutate: updateTrip } = usePostLocationUpdate();
  const [pending, setPending] = useState(false);
  const [booking, setBooking] = useState(false);

  const bookConfirmedTrip = (search: any) => {
    setBooking(true);
    const stop = () => setBooking(false);
    reorder(
      { order_id: trip.id },
      {
        onSuccess: (res: any) => {
          // Says which vehicles couldn't be added, or that none could.
          reOrderToastMessageHandler(res);
          const cart: any = queryClient.getQueryData("booking-items");
          if (!(res?.added_count > 0) || !cart?.user_data?.id) {
            stop();
            return;
          }
          const start = new Date(
            search.selectedDate?.$d ?? search.selectedDate
          );
          updateTrip(
            {
              userId: cart.user_data.id,
              pickup_location: search.pickup_location,
              destination_location: search.destination_location,
              pickup_time: formattedDate(start),
              ...newTripApiFields({
                search,
                drivenBy: search.driver_type,
                // Not measured yet when nothing changed: the trip's own route.
                routeData: search.distanceData ?? initialSearch.distanceData,
                userDate: start,
              }),
            },
            {
              onSuccess: (updated: any) => {
                const nextCart = updated?.carts ? updated : cart;
                dispatch(setCartList(nextCart));
                const problem = cartBookingProblem(nextCart);
                if (problem) {
                  toast.error(t(problem), { id: "rental-cart-problem" });
                  stop();
                  return;
                }
                router.push("/rental/checkout").catch(stop);
              },
              onError: (error: any) => {
                onErrorResponse(error);
                stop();
              },
            }
          );
        },
        onError: (error: any) => {
          reOrderToastMessageHandler(error, false);
          stop();
        },
      }
    );
  };

  // Runs once the panel has written the confirmed trip to the store.
  useEffect(() => {
    if (!pending) return;
    setPending(false);
    bookConfirmedTrip(rentalSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending, rentalSearch]);

  if (!searchSaved) return null;

  return (
    <RentalModifySearchDrawer
      open={open}
      onClose={onClose}
      variant="trip-info"
      allowedTripTypes={tripTypesByDriver(vehicle)}
      allowedDriverTypes={bookableDriverTypes(
        vehicle,
        configData?.rental_trip_types
      )}
      instantOnly={!providerAllowsSchedule(provider)}
      vehicleCount={vehicleCount || undefined}
      validateTrip={(tripType, amount) =>
        tripLimitError(vehicle?.trip_limits, tripType, amount)
      }
      onSubmitted={() => setPending(true)}
      keepOpenOnSubmit
      submitting={pending || booking}
    />
  );
};

export default RentalReorderPanel;
