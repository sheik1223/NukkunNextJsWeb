import {
  alpha,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Box } from "@mui/system";
import {
  cardDiscount,
  cardTotalPrice,
  mainPrice,
} from "components/home/module-wise-components/rental/components/utils/bookingHepler";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import RentalCardWrapper from "../global/RentalCardWrapper";
import RentWithIncrementDecrement from "../global/RentWithIncrementDecrement";

import CloseIcon from "@mui/icons-material/Close";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import {
  bookingConfirm,
  cartBookingProblem,
} from "components/home/module-wise-components/rental/components/global/search/searchHepler";
import {
  removeItemFromCart,
  updateCart,
} from "components/home/module-wise-components/rental/components/rental-cart/helper";
import ChangeTripHours from "components/home/module-wise-components/rental/components/vehicle-details/ChangeTripHours";
import ChangeTripType from "components/home/module-wise-components/rental/components/vehicle-details/ChangeTripType";
import useConfirmBooking from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/confirm-booking/useConfirmBooking";
import useDeleteItemFromBooking from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/confirm-booking/useDeleteItemFromBooking";
import useUpdateBookingCart from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/confirm-booking/useUpdateBookingCart";
import { useGetProviderDetails } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/provider/useGetProviderDetails";
import CustomModal from "components/modal";
import {
  getAmountWithSign,
  getDiscountedAmount,
} from "helper-functions/CardHelpers";
import { getGuestId, getToken } from "helper-functions/getToken";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import RentalModifySearchDrawer from "components/home/module-wise-components/rental/components/vehicle-search/RentalModifySearchDrawer";
import {
  buildTripOptions,
  computeTripFare,
  hasFlowPricing,
  selectionFromSearch,
  tripLimitError,
  tripTypesByDriver,
} from "./vehicleTripOptions";
import { createPortal } from "react-dom";
import { toast } from "react-hot-toast";
import { setCartList } from "redux/slices/cart";
import { setOpenSignInModal } from "redux/slices/utils";
import usePostLocationUpdate from "../../rental-api-manage/hooks/react-query/confirm-booking/usePostLocationUpdate";
import ProviderCheck from "../global/ProviderCheck";
import TripModalContent from "../rental-cart/TripModalContent";
import TripVehicleList from "../rental-cart/TripVehicleList";
import QuantityStepper from "./QuantityStepper";
import { providerAllowsSchedule } from "components/home/module-wise-components/rental/components/utils/providerSchedule";
const CarBookingModal = dynamic(() =>
  import(
    "components/home/module-wise-components/rental/components/global/CarBookingModal"
  )
);
const ModalWithCloseButton = ({
  openModal,
  handleClose,
  children,
  maxWidth,
}) => (
  <CustomModal
    openModal={openModal}
    handleClose={handleClose}
    maxWidth={maxWidth}
  >
    <IconButton
      onClick={handleClose}
      sx={{ position: "absolute", top: 0, insetInlineEnd: 0 }}
    >
      <CloseIcon sx={{ fontSize: "16px" }} />
    </IconButton>
    {children}
  </CustomModal>
);

const VehicleDetailsRentThisCar = ({
  marginTop,
  isFixed = true,
  mobileFooter = false,
  vehicleDetails,
  typeWisePrice,
  fromSearch = true,
  userData,
  selectedPricing,
  from,
  handleClose,
  openCarBookingModal,
  handleIncrementFromCard,
  handleDecrementFromCard,
  addToCartHandler: addToCartHandlerFromCard,
  fullWidth,
  driveType = "driver",
  driverTypes = ["driver"],
  pageTripType = null,
}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const [isVisible, setIsVisible] = useState(false);
  const [open, setOpen] = React.useState(false);
  const [distanceOrHours, setDistanceOrHours] = React.useState(0);
  const [cartItemData, setCartItemData] = useState({});
  const [openProviderCheck, setOpenProviderCheck] = useState(false);
  const [isSameOpen, setIsSameOpen] = useState(false);
  const [openTripChange, setOpenTripChange] = React.useState(false);
  const [ids, setIds] = React.useState(null);
  const [openHourDiffModal, setOpenHourDiffModal] = useState(false);
  const [updateOrAdd, setUpdateOrAdd] = useState({
    type: "add",
    quantity: 0,
  });
  const [updateCartObject, setUpdateCartObject] = React.useState({});
  const [quantity, setQuantity] = useState(1);
  const router = useRouter();
  // "Rent This Car" opens the Trip Information panel (Figma 5506-61470);
  // once it saves the trip, the car is booked and checkout opens.
  const [tripPanelOpen, setTripPanelOpen] = useState(false);
  const [pendingBooking, setPendingBooking] = useState(false);
  // Holds the loader until checkout has opened.
  const [openingCheckout, setOpeningCheckout] = useState(false);
  const allowedTripTypes = React.useMemo(
    () => tripTypesByDriver(vehicleDetails),
    [vehicleDetails]
  );
  const newTripApi = hasFlowPricing(vehicleDetails);
  const goToCheckout = () => router.push("/rental/checkout");
  // Checkout only when the cart draft can be booked as is: the provider's trip
  // limits are met, and a self-driven trip has the customer's documents.
  const handleCartReady = (cart) => {
    const problem = cartBookingProblem(cart);
    if (problem) {
      toast.error(t(problem), { id: "rental-cart-problem" });
      return;
    }
    setOpeningCheckout(true);
    // Checkout's breadcrumb leads back to the vehicle as it was opened.
    router
      .push({
        pathname: "/rental/checkout",
        query: from === "from_search" ? { from: "from_search" } : {},
      })
      .catch(() => setOpeningCheckout(false));
  };
  const isBelowMd = useMediaQuery(theme.breakpoints.down("md"));
  const floatingFooter = mobileFooter && isBelowMd;
  const rentalSearch = useSelector(
    (state) => state?.rentalSearch?.rentalSearch
  );
  const { cartList } = useSelector((state) => state.cart);
  const { configData } = useSelector((state) => state.configData);
  const distance = rentalSearch?.distanceData?.distanceMeters / 1000;
  const isDifferentProvider = cartList?.carts?.some(
    (cart) => cart.provider?.id !== vehicleDetails?.provider?.id
  );

  const handleProviderCheck = (payload) => {
    setOpenProviderCheck(payload);
  };
  useEffect(() => {
    if (userData) {
      setDistanceOrHours(
        userData?.rental_type === "hourly"
          ? userData?.estimated_hours
          : userData?.rental_type === "day_wise"
          ? userData?.estimated_hours / 24
          : userData?.distance
      );
    } else {
      if (rentalSearch) {
        setDistanceOrHours(
          // The search stores day-wise (and month-wise) trips in days.
          rentalSearch?.tripType === "day_wise"
            ? rentalSearch?.duration
            : rentalSearch?.tripType === "hourly"
            ? rentalSearch?.duration
            : distance
        );
      }
    }
  }, [userData, rentalSearch]);

  const { mutate: confirmMutate, isLoading: confirmIsLoading } =
    useConfirmBooking();
  const { mutate: updateMutate, isLoading: updateIsLoading } =
    useUpdateBookingCart();
  const { mutate: userDataUpdateMutate, isLoading: userDataIsLoading } =
    usePostLocationUpdate();
  const isProductExist = cartList?.carts?.find(
    (item) => item.vehicle?.id === vehicleDetails?.id
  );
  const { mutate } = useDeleteItemFromBooking();
  const { data: providerDetails } = useGetProviderDetails(
    vehicleDetails?.provider?.id
  );
  const scheduleOrderEnabled = providerAllowsSchedule(providerDetails);

  const handleIncrement = (cartItem) => {
    if (handleIncrementFromCard) {
      handleIncrementFromCard(cartItem);
    } else {
      const updateQuantity = cartItem?.quantity + 1;
      if (vehicleDetails?.total_vehicles < updateQuantity) {
        toast.error(
          t(
            `You can't add more than ${vehicleDetails?.total_vehicles} quantities of this vehicle.`
          )
        );
      } else {
        if (from === "from_search") {
          if (
            Number(rentalSearch?.duration) ===
            Number(cartList?.user_data?.estimated_hours)
          ) {
            updateCart(
              cartItem,
              cartList?.user_data,
              dispatch,
              setCartList,
              updateQuantity,
              updateMutate
            );
          } else {
            setUpdateOrAdd({
              type: "update",
              quantity: updateQuantity,
              cartItem: cartItem,
            });
            setOpenHourDiffModal(true);
          }
        } else {
          updateCart(
            cartItem,
            cartList?.user_data,
            dispatch,
            setCartList,
            updateQuantity,
            updateMutate
          );
        }
      }
    }
  };

  const handleDecrement = (cartItem) => {
    if (handleDecrementFromCard) {
      handleDecrementFromCard(cartItem);
    } else {
      const updateQuantity = cartItem?.quantity - 1;
      if (from === "from_search") {
        if (
          Number(rentalSearch?.duration) ===
          Number(cartList?.user_data?.estimated_hours)
        ) {
          updateCart(
            cartItem,
            cartList?.user_data,
            dispatch,
            setCartList,
            updateQuantity,
            updateMutate
          );
        } else {
          setUpdateOrAdd({
            type: "update",
            quantity: updateQuantity,
            cartItem: cartItem,
          });
          setOpenHourDiffModal(true);
        }
      } else {
        updateCart(
          cartItem,
          cartList?.user_data,
          dispatch,
          setCartList,
          updateQuantity,
          updateMutate
        );
      }
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 200) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // When the user came from the search flow we always show totals built from
  // the search-bar selection (type-price × distance/hours), even if the
  // vehicle isn't in the cart yet.
  const isFromSearch = from === "from_search";

  const calculatePrice = () => {
    if (isProductExist) {
      return cardTotalPrice(
        typeWisePrice,
        distanceOrHours,
        isProductExist.quantity
      );
    }
    if (isFromSearch && typeWisePrice != null) {
      return cardTotalPrice(typeWisePrice, distanceOrHours, 1);
    }
    return mainPrice(vehicleDetails, rentalSearch?.tripType);
  };

  const priceWithDiscount = () => {
    if (isProductExist) {
      return cardDiscount(
        typeWisePrice,
        distanceOrHours,
        isProductExist.quantity,
        vehicleDetails?.discount_price,
        vehicleDetails?.discount_type,
        vehicleDetails?.provider?.discount?.discount,
        vehicleDetails?.provider?.discount?.max_discount
      );
    }
    if (isFromSearch && typeWisePrice != null) {
      return cardDiscount(
        typeWisePrice,
        distanceOrHours,
        1,
        vehicleDetails?.discount_price,
        vehicleDetails?.discount_type,
        vehicleDetails?.provider?.discount?.discount,
        vehicleDetails?.provider?.discount?.max_discount
      );
    }
    return getDiscountedAmount(
      mainPrice(vehicleDetails, rentalSearch?.tripType),
      vehicleDetails?.discount_price,
      vehicleDetails?.discount_type,
      vehicleDetails?.provider?.discount,
      1,
      vehicleDetails?.provider?.discount?.max_discount
    );
  };

  const handleSameProvider = (bookingDetails, onBooked = null) => {
    if (cartList?.carts?.length > 0) {
      if (rentalSearch?.tripType === cartList?.user_data?.rental_type) {
        if (
          cartList?.user_data?.rental_type === "hourly" ||
          cartList?.user_data?.rental_type === "day_wise"
        ) {
          if (
            Number(rentalSearch?.duration) ===
            Number(cartList?.user_data?.estimated_hours)
          ) {
            bookingConfirm({
              ...bookingDetails,
              confirmMutate,
              dispatch,
              setCartList,
              toast,
              handleClose: null,
              onBooked: onBooked ?? undefined,
              onErrorResponse,
            });
          } else {
            setOpenHourDiffModal(true);
          }
        } else {
          bookingConfirm({
            ...bookingDetails,
            confirmMutate,
            dispatch,
            setCartList,
            toast,
            handleClose: null,
            onBooked: onBooked ?? undefined,
            onErrorResponse,
          });
        }
      } else {
        setUpdateCartObject?.({
          ...bookingDetails,
          userId: cartList?.user_data?.id,
          id: vehicleDetails?.id,
        });
        setIsSameOpen?.(true);
        handleClose?.();
      }
    } else {
      bookingConfirm({
        ...bookingDetails,
        confirmMutate,
        dispatch,
        setCartList,
        toast,
        handleClose: null,
        onBooked: onBooked ?? undefined,
        onErrorResponse,
      });
    }
  };

  const handleDifferentProvider = (bookingDetails) => {
    handleProviderCheck(true);
    setCartItemData(bookingDetails);
  };
  const bookingDetails = {
    id: vehicleDetails?.id,
    locations: {
      pickup: rentalSearch?.pickup_location,
      destination: rentalSearch?.destination_location,
    },
    searchKey1: rentalSearch?.pickup_location?.location_name,
    searchKey2: rentalSearch?.destination_location?.location_name,
    tripType: rentalSearch?.tripType,
    durationValue: rentalSearch?.duration,
    dateValue: rentalSearch?.selectedDate?.$d ?? rentalSearch?.selectedDate,
    data: rentalSearch?.distanceData,
    quantity,
    newTripApi,
    drivenBy: driveType,
    search: rentalSearch,
  };

  // Runs once the Trip Information panel has written the trip to the store,
  // so the booking uses the trip the visitor just confirmed.
  useEffect(() => {
    if (!pendingBooking) return;
    setPendingBooking(false);
    if (newTripApi) {
      // New rental API (RENTAL_API_CHANGES.md §5–7): a request with `driven_by`
      // replaces the cart draft — one vehicle per checkout — so the old
      // multi-vehicle prompts (other provider, other trip length) don't apply.
      bookingConfirm({
        ...bookingDetails,
        confirmMutate,
        dispatch,
        setCartList,
        toast,
        handleClose: null,
        onErrorResponse,
        onBooked: handleCartReady,
      });
      return;
    }
    setTripPanelOpen(false);
    if (isDifferentProvider) {
      handleDifferentProvider(bookingDetails);
    } else {
      handleSameProvider(bookingDetails, goToCheckout);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingBooking, rentalSearch]);
  // Closed at the searched pickup time (opening hours, QA HS-RW-058 / 116).
  const providerClosed = vehicleDetails?.provider?.is_open === false;
  const addToCartHandler = () => {
    // `provider.is_open` (API 15 Oct) is false when the provider is closed at
    // the requested time; booking would be refused, so stop here.
    if (vehicleDetails?.provider?.is_open === false) {
      toast.error(t("This provider is closed at the selected time"), {
        id: "provider-closed",
      });
      return;
    }
    // Guests book driver-driven trips only when guest checkout is ON;
    // self-driven needs an account for the documents (QA HS-RW-054 / 056).
    if (
      !getToken() &&
      (driveType === "self" || configData?.guest_checkout_status !== 1)
    ) {
      toast.error(t("Please sign in to book this trip"), {
        id: "rental-sign-in",
      });
      dispatch(setOpenSignInModal(true));
      return;
    }
    if (addToCartHandlerFromCard) {
      addToCartHandlerFromCard();
    } else if (openCarBookingModal) {
      // Car cards and the quick view bring their own booking modal.
      openCarBookingModal();
    } else {
      // Every booking from the details page is confirmed in the Trip
      // Information panel, from a search as well: it is the last chance to
      // check the trip before the car is booked. Coming from a search the
      // panel opens on the searched trip, so confirming is one tap.
      setTripPanelOpen(true);
    }
  };

  const removeItemCart = (cartItem) => {
    removeItemFromCart(cartItem, mutate, dispatch, setCartList);
  };
  const handleChangePrvTripType = () => {
    const tempUpdateCartObject = {
      userId: updateCartObject?.userId,
      pickup_location: updateCartObject?.locations?.pickup,
      destination_location: updateCartObject?.locations?.destination,
      rental_type: updateCartObject?.tripType,
      estimated_hours: updateCartObject?.durationValue,
      pickup_time: updateCartObject?.dateValue,
      destination_time: Math.floor(
        updateCartObject?.data?.distanceMeters / (60 * 60)
      ),
      distance:
        Number(updateCartObject?.data?.duration?.replace("s", "")) / 1000,
      guest_id: getToken() ? null : getGuestId(),
    };

    userDataUpdateMutate(tempUpdateCartObject, {
      onSuccess: (res) => {
        bookingConfirm({
          ...updateCartObject,
          confirmMutate,
          dispatch,
          setCartList,
          toast,
          handleClose: setIsSameOpen(false),
          onErrorResponse,
        });
      },
      onError: (error) => {
        if (error.response.data?.length > 0) {
          setIds?.(error.response.data);
          setUpdateCartObject?.(updateCartObject);
          setOpenTripChange?.(true);
          setIsSameOpen(false);
        } else {
          onErrorResponse(error);
        }
      },
    });
  };

  const handleHourDiffModal = (bookingDetails, updateOrAdd) => {
    if (updateOrAdd?.type === "add") {
      bookingConfirm({
        ...bookingDetails,
        confirmMutate,
        dispatch,
        setCartList,
        toast,
        handleClose: () => setOpenHourDiffModal(false),
        onErrorResponse,
      });
    } else {
      const tempUserData = {
        ...cartList?.user_data,
        estimated_hours: rentalSearch?.duration,
      };
      updateCart(
        updateOrAdd?.cartItem,
        tempUserData,
        dispatch,
        setCartList,
        updateOrAdd?.quantity,
        updateMutate
      );
      setOpenHourDiffModal(false);
    }
  };

  const atMobile = (floating, inline) =>
    mobileFooter ? { xs: floating, md: inline } : inline;
  const footerShadow = `0px -1px 4px ${alpha(
    theme.palette.neutral[900],
    0.1
  )}, 0px -1px 4px ${alpha(theme.palette.neutral[900], 0.05)}`;
  // A trip total only exists once there is a search or a cart entry; opened
  // directly the trip length isn't known yet, so the footer shows no total.
  const hasTripTotal = Boolean(isProductExist || isFromSearch);
  // From a search the footer uses the same fare as the trip summary card
  // (per-flow rate × length, round-way stay charge, trip discount) × quantity.
  const searched = isFromSearch ? selectionFromSearch(rentalSearch) : null;
  const searchedOption = searched
    ? buildTripOptions(vehicleDetails, driveType).find(
        (option) => option.value === searched.tripType
      )
    : null;
  const searchedFare =
    searchedOption && searched?.amount != null && !isProductExist
      ? computeTripFare(vehicleDetails, searchedOption, searched.amount, {
          driverType: driveType,
          stayDays: searched.stayDays,
          quantity,
        }).total
      : null;
  const totalAmount = hasTripTotal
    ? searchedFare ?? priceWithDiscount() * (isProductExist ? 1 : quantity)
    : null;

  const bar = (
    <RentalCardWrapper
      padding={atMobile("16px 20px 20px", 0)}
      borderRadius={0}
      sx={{
        marginTop: atMobile(0, marginTop),
        position: atMobile("fixed", isFixed ? "fixed" : "static"),
        bottom:
          mobileFooter && !isFixed
            ? 0
            : isVisible
            ? { xs: 60, lg: 0 }
            : "-100px",
        left: 0,
        right: 0,
        width: "100%",
        height: "auto",
        display: "flex",
        justifyContent: "center",
        gap: atMobile("8px", 0),
        zIndex: atMobile(1200, 10),
        backgroundColor: atMobile("background.paper", "transparent"),
        boxShadow: atMobile(footerShadow, "none"),
        transition: "bottom 0.3s ease-in-out",
      }}
    >
      {mobileFooter && totalAmount != null && (
        // Subtotal Info: label on the left, price pushed to the right
        <Box
          sx={{
            display: { xs: "flex", md: "none" },
            alignItems: "center",
            alignSelf: "stretch",
            gap: "4px",
            height: "22px",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "flex-start",
              gap: "2px",
              flex: "none",
            }}
          >
            <Typography
              sx={{
                display: "flex",
                alignItems: "center",
                fontSize: "16px",
                fontWeight: 500,
                lineHeight: "110%",
                letterSpacing: "-0.03em",
                textTransform: "capitalize",
                color: (theme) => theme.palette.neutral[1050],
              }}
            >
              {t("Total")}
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              flexGrow: 1,
            }}
          >
            <Typography
              sx={{
                display: "flex",
                alignItems: "center",
                fontSize: "20px",
                fontWeight: 700,
                lineHeight: "110%",
                letterSpacing: "-0.03em",
                color: (theme) => theme.palette.neutral[1050],
              }}
            >
              {getAmountWithSign(totalAmount)}
            </Typography>
          </Box>
        </Box>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "136px 1fr", md: "1fr 1fr" },
          alignItems: "center",
          gap: { xs: "20px", md: "16px" },
          width: "100%",
        }}
      >
        {/* Units of this vehicle (RENTAL_API_CHANGES: deposit × quantity);
            capped at the provider's unit count, the cart refuses more. */}
        <QuantityStepper
          value={quantity}
          onChange={setQuantity}
          max={Math.max(1, Number(vehicleDetails?.total_vehicles) || 1)}
          onLimit={(max) =>
            toast.error(
              `${t("Only")} ${max} ${t(
                max === 1 ? "vehicle is available" : "vehicles are available"
              )}`,
              { id: "rental-quantity-limit" }
            )
          }
          sx={{ width: "100%" }}
        />
        <Box sx={{ minWidth: 0 }}>
          <RentWithIncrementDecrement
            text={t("Rent This Car")}
            borderRadius={{ xs: "12px", md: "8px" }}
            fontSize="16px"
            height="44px"
            paddingTop="12px"
            paddingBottom="12px"
            paddingLeft="16px"
            paddingRight="16px"
            buttonSx={{
              width: "100%",
              gap: "8px",
              fontWeight: 700,
              lineHeight: "110%",
              letterSpacing: "-0.03em",
              textTransform: "capitalize",
              color: (theme) => theme.palette.whiteContainer.main,
            }}
            addToCartHandler={addToCartHandler}
            // Always "Rent This Car": booking again replaces the cart draft, so
            // the page has no in-cart quantity counter.
            isProductExist={null}
            count={isProductExist?.quantity}
            itemId={isProductExist?.id}
            quantity={isProductExist?.quantity || 1}
            handleDecrement={handleDecrement}
            updateLoading={updateIsLoading}
            removeItemCart={removeItemCart}
            handleIncrement={handleIncrement}
            fullWidth={fullWidth}
            disabled={providerClosed}
          />
        </Box>
      </Box>
      {providerClosed ? (
        <Typography
          role="status"
          sx={{
            mt: "8px",
            fontSize: "13px",
            color: (theme) => theme.palette.error.dangerText,
          }}
        >
          {t("This provider is closed at the selected time")}
        </Typography>
      ) : null}

      <RentalModifySearchDrawer
        open={tripPanelOpen}
        onClose={() => setTripPanelOpen(false)}
        variant="trip-info"
        // Opened without a search, the panel starts from what was picked on
        // the page (a search already holds its own choices).
        initialDriverType={isFromSearch ? undefined : driveType}
        // The driving option is picked on the page; the panel can't switch it.
        lockedDriverType={driveType}
        instantOnly={!scheduleOrderEnabled}
        vehicleCount={quantity}
        initialTripType={isFromSearch ? undefined : pageTripType ?? undefined}
        allowedTripTypes={allowedTripTypes}
        allowedDriverTypes={driverTypes}
        validateTrip={(tripType, amount) =>
          tripLimitError(vehicleDetails?.trip_limits, tripType, amount)
        }
        onSubmitted={() => setPendingBooking(true)}
        // New API: the panel stays open with a loader while the car is added
        // to the cart, so a failed booking can be fixed and retried in place.
        keepOpenOnSubmit={newTripApi}
        submitting={
          newTripApi && (pendingBooking || confirmIsLoading || openingCheckout)
        }
      />

      {open && (
        <CarBookingModal
          open={open}
          handleClose={() => setOpen(false)}
          id={vehicleDetails?.id}
          fromCard={cartList?.carts?.length > 0}
          selectedPricing={selectedPricing}
          isHourly={vehicleDetails?.trip_hourly}
          isDistence={vehicleDetails?.trip_distance}
          isDifferentProvider={isDifferentProvider}
          handleProviderCheck={handleProviderCheck}
          setCartItemData={setCartItemData}
          callUpdateUserData={false}
          setIsSameOpen={setIsSameOpen}
          setOpenTripChange={setOpenTripChange}
          updateCartObject={updateCartObject}
          setIds={setIds}
          setUpdateCartObject={setUpdateCartObject}
          isDayWise={vehicleDetails?.trip_day_wise}
          scheduleOrderEnabled={scheduleOrderEnabled}
        />
      )}

      <ModalWithCloseButton
        openModal={openProviderCheck}
        handleClose={() => handleProviderCheck(false)}
      >
        <ProviderCheck
          cartItemData={cartItemData}
          handleProviderCheck={handleProviderCheck}
          confirmMutate={confirmMutate}
          providerId={vehicleDetails?.provider?.id}
        />
      </ModalWithCloseButton>

      <ModalWithCloseButton
        openModal={isSameOpen}
        handleClose={() => {
          setIsSameOpen(false);
        }}
        maxWidth="380px"
      >
        <ChangeTripType
          cartList={cartList}
          setIsSameOpen={setIsSameOpen}
          userDataIsLoading={userDataIsLoading}
          handleChangePrvTripType={handleChangePrvTripType}
          updateCartObject={updateCartObject}
        />
      </ModalWithCloseButton>

      <CustomModal openModal={openTripChange}>
        <TripModalContent
          title="Trip Vehicle List"
          onCloseModal={() => {
            setOpenTripChange(false);
          }}
          content={
            <TripVehicleList
              onCloseModal={() => {
                setOpenTripChange(false);
              }}
              ids={ids}
              cartLists={cartList?.carts}
              updateCartObject={updateCartObject}
              card
              confirmMutate={confirmMutate}
              dispatch={dispatch}
            />
          }
        />
      </CustomModal>

      <ModalWithCloseButton
        openModal={openHourDiffModal}
        handleClose={() => {
          setOpenHourDiffModal(false);
        }}
        maxWidth="380px"
      >
        <ChangeTripHours
          rentalSearch={rentalSearch}
          setOpenHourDiffModal={setOpenHourDiffModal}
          confirmIsLoading={confirmIsLoading}
          handleHourDiffModal={handleHourDiffModal}
          bookingDetails={bookingDetails}
          updateOrAdd={updateOrAdd}
        />
      </ModalWithCloseButton>
    </RentalCardWrapper>
  );

  return floatingFooter ? createPortal(bar, document.body) : bar;
};

export default VehicleDetailsRentThisCar;
