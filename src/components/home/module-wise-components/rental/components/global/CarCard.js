import { CustomCarCard } from "components/home/module-wise-components/rental/components/Rental.style";
import { Box, Stack } from "@mui/system";
import {
  alpha,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import GroupIcon from "@mui/icons-material/Group";
import DirectionsCarFilledIcon from "@mui/icons-material/DirectionsCarFilled";
import AirIcon from "@mui/icons-material/Air";
import ManageHistoryIcon from "@mui/icons-material/ManageHistory";
import EvStationIcon from "@mui/icons-material/EvStation";
import InfoIcon from "@mui/icons-material/Info";
import QuickView from "components/cards/QuickView";
import { CustomOverLay } from "components/cards/Card.style";
import RentWithIncrementDecrement from "components/home/module-wise-components/rental/components/global/RentWithIncrementDecrement";
import HorizontalCarCard from "./HorizontalCarCard";
import { t } from "i18next";
import WarningIcon from "@mui/icons-material/Warning";
import React, {
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import {
  ACTIONS,
  carCardInitialState,
  carCardReducer,
} from "components/home/module-wise-components/rental/components/global/carCardState";
import CustomModal from "components/modal";
import VerifiedStoreBadge from "components/cards/VerifiedStoreBadge";
import RentalCarQuickView from "./RentalCarQuickView";
import { useRouter } from "next/router";
import useTextEllipsis from "api-manage/hooks/custom-hooks/useTextEllipsis";

import { useDispatch, useSelector } from "react-redux";
import useUpdateBookingCart from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/confirm-booking/useUpdateBookingCart";
import useDeleteItemFromBooking from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/confirm-booking/useDeleteItemFromBooking";
import {
  removeItemFromCart,
  updateCart,
} from "components/home/module-wise-components/rental/components/rental-cart/helper";
import { setCartList } from "redux/slices/cart";
import {
  getAmountWithSign,
  getDiscountedAmount,
} from "helper-functions/CardHelpers";
import useConfirmBooking from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/confirm-booking/useConfirmBooking";
import { bookingConfirm } from "components/home/module-wise-components/rental/components/global/search/searchHepler";
import { toast } from "react-hot-toast";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { useAddWishlist } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/wishlist/useAddWishlist";
import { mainPrice } from "components/home/module-wise-components/rental/components/utils/bookingHepler";
import {
  bookableDriverTypes,
  buildTripOptions,
  hasFlowPricing,
  selectionFromSearch,
} from "components/home/module-wise-components/rental/components/vehicle-details/vehicleTripOptions";
import CustomImageContainer from "components/CustomImageContainer";
import { not_logged_in_message } from "utils/toasterMessages";
import {
  addWishListVehicle,
  removeWishListVehicle,
} from "redux/slices/wishList";
import { useRemoveRentalWishList } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/wishlist/useRemoveWishlist";
import { getGuestId, getToken } from "helper-functions/getToken";
import CustomBadge from "components/cards/CustomBadge";
import dynamic from "next/dynamic";
import ProviderCheck from "components/home/module-wise-components/rental/components/global/ProviderCheck";
import TripModalContent from "../rental-cart/TripModalContent";
import TripVehicleList from "../rental-cart/TripVehicleList";
import usePostLocationUpdate from "../../rental-api-manage/hooks/react-query/confirm-booking/usePostLocationUpdate";
import { LoadingButton } from "@mui/lab";
import ChangeTripType from "components/home/module-wise-components/rental/components/vehicle-details/ChangeTripType";
import ChangeTripHours from "components/home/module-wise-components/rental/components/vehicle-details/ChangeTripHours";
import NextImage from "components/NextImage";
import AutoImageSlider from "components/common/AutoImageSlider";
import { DiscountBadge } from "components/cards/newCard/NewProductCard";
import { useGetProviderDetails } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/provider/useGetProviderDetails";
import { providerAllowsSchedule } from "components/home/module-wise-components/rental/components/utils/providerSchedule";

const CarBookingModal = dynamic(() =>
  import(
    "components/home/module-wise-components/rental/components/global/CarBookingModal"
  )
);

const p_off = t("% off");

export const handleBadgeRental = (data) => {
  if (Number.parseInt(data?.discount_price) > 0) {
    if (data?.discount_type === "percent") {
      return (
        <CustomBadge
          bg_color="#DA6868"
          fontSize="12px"
          border_radius="5px 1px 14px 0px"
          top={0}
          text={`${data?.discount_price}${p_off}`}
        />
      );
    } else {
      return (
        <CustomBadge
          fontSize="12px"
          bg_color="#DA6868"
          border_radius="5px 1px 14px 0px"
          top={0}
          text={`${getAmountWithSign(
            data?.discount_price,
            data?.discount_price % 1 ? true : false
          )} ${t("off")}`}
        />
      );
    }
  }
};

const CarFeatureTag = ({
  iconClass,
  iconSize = 12,
  label,
  capitalize = false,
}) => (
  <Stack
    direction="row"
    alignItems="center"
    justifyContent="center"
    gap="4px"
    sx={{ flexShrink: 0 }}
  >
    {iconClass && (
      <Box
        sx={{
          width: 12,
          height: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Box
          component="i"
          className={iconClass}
          sx={{
            fontSize: `${iconSize}px`,
            lineHeight: 1,
            display: "flex",
            color: "neutral.1050",
          }}
        />
      </Box>
    )}
    <Typography
      sx={{
        fontSize: { xs: "12px", md: "14px" },
        fontWeight: 400,
        color: "customColor.textDefaultSecondary",
        lineHeight: 1.2,
        letterSpacing: "-0.03em",
        whiteSpace: "nowrap",
        textTransform: capitalize ? "capitalize" : "none",
      }}
    >
      {label}
    </Typography>
  </Stack>
);

const FEATURE_TAG_GAP = 12;

// Shows as many tags as fit the card's width, then a "+N" for the rest. Cards
// range from about 125px (two columns on a 320px phone) to about 400px, so the
// split has to come from measuring, not from a fixed count. `alwaysHidden` is
// the number of features with no tag of their own, which always count in +N.
const CarFeatureTags = ({ tags, alwaysHidden = 0 }) => {
  const rowRef = useRef(null);
  const measureRef = useRef(null);
  const [visibleCount, setVisibleCount] = useState(tags.length);
  const total = tags.length + alwaysHidden;
  const tagsSignature = tags.map((tag) => tag.label).join("|");

  useLayoutEffect(() => {
    const row = rowRef.current;
    const measure = measureRef.current;
    if (!row || !measure) return undefined;

    const fit = () => {
      const available = row.getBoundingClientRect().width;
      if (!available) return;
      const [countNode, ...tagNodes] = Array.from(measure.children);
      const widths = tagNodes.map((node) => node.getBoundingClientRect().width);
      const countWidth = countNode.getBoundingClientRect().width;
      const usedBy = (count) => {
        const shown = widths.slice(0, count);
        if (count < total) shown.push(countWidth);
        return (
          shown.reduce((sum, width) => sum + width, 0) +
          FEATURE_TAG_GAP * Math.max(shown.length - 1, 0)
        );
      };
      let count = widths.length;
      while (count > 0 && usedBy(count) > available) count -= 1;
      setVisibleCount(count);
    };

    fit();
    if (typeof ResizeObserver === "undefined") return undefined;
    // The tags are observed too: their widths change when the web font loads.
    const observer = new ResizeObserver(fit);
    observer.observe(row);
    Array.from(measure.children).forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [tagsSignature, total]);

  const shownCount = Math.min(visibleCount, tags.length);
  const moreCount = total - shownCount;

  return (
    <Stack
      ref={rowRef}
      direction="row"
      gap={`${FEATURE_TAG_GAP}px`}
      alignItems="center"
      sx={{
        position: "relative",
        flexWrap: "nowrap",
        overflow: "hidden",
        minWidth: 0,
      }}
    >
      {tags.slice(0, shownCount).map(({ key, ...tag }) => (
        <CarFeatureTag key={key} {...tag} />
      ))}
      {moreCount > 0 && <CarFeatureTag label={`+${moreCount}`} />}
      <Stack
        ref={measureRef}
        direction="row"
        aria-hidden
        sx={{
          position: "absolute",
          width: 0,
          height: 0,
          overflow: "hidden",
          visibility: "hidden",
        }}
      >
        <CarFeatureTag label={`+${total}`} />
        {tags.map(({ key, ...tag }) => (
          <CarFeatureTag key={key} {...tag} />
        ))}
      </Stack>
    </Stack>
  );
};

const CarCardImageOverlay = ({
  discountText,
  item,
  isWishlisted,
  isWishlistLoading,
  onWishlist,
  isUnavailable,
}) => {
  const theme = useTheme();
  const totalVehicleCount = Number(
    item?.total_vehicle_count ?? item?.total_vehicles ?? 0
  );
  const extraVehicleCount = Math.max(totalVehicleCount - 1, 0);
  const showInfoButton = totalVehicleCount > 1;
  const tooltipContent = showInfoButton
    ? `${extraVehicleCount} ${t(
        extraVehicleCount === 1
          ? "More Similar Vehicle"
          : "More Similar Vehicles"
      )}`
    : "";

  return (
    <>
      {!!discountText && (
        <Box sx={{ position: "absolute", top: 10, left: 10, zIndex: 2 }}>
          <DiscountBadge>
            <Typography
              sx={{
                fontSize: "12px",
                fontWeight: 600,
                color: alpha(theme.palette.whiteContainer.main, 0.95),
                lineHeight: 1.3,
                whiteSpace: "nowrap",
              }}
            >
              {discountText}
            </Typography>
          </DiscountBadge>
        </Box>
      )}

      <IconButton
        onClick={onWishlist}
        aria-busy={isWishlistLoading}
        sx={{
          position: "absolute",
          top: 10,
          right: 10,
          width: 26,
          height: 26,
          p: 0,
          zIndex: 2,
          borderRadius: "50%",
          backgroundColor: theme.palette.background.secondary,
          "&:hover": { backgroundColor: theme.palette.neutral[200] },
        }}
      >
        {isWishlistLoading ? (
          <CircularProgress
            size={14}
            sx={{ color: theme.palette.error.danger }}
          />
        ) : (
          <i
            className={isWishlisted ? "fi fi-sr-heart" : "fi fi-rr-heart"}
            style={{
              fontSize: "14px",
              lineHeight: 1,
              display: "flex",
              color: theme.palette.error.danger,
            }}
          />
        )}
      </IconButton>

      {showInfoButton && (
        <Box
          sx={{
            position: "absolute",
            bottom: 10,
            right: 10,
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            height: 28,
            maxWidth: "calc(100% - 20px)",
            borderRadius: "999px",
            backgroundColor: theme.palette.text.info,
            color: theme.palette.whiteContainer.main,
            cursor: "pointer",
            overflow: "hidden",
            transition: "max-width 0.3s ease, padding 0.3s ease",
            "& .info-label": {
              maxWidth: 0,
              opacity: 0,
              whiteSpace: "nowrap",
              overflow: "hidden",
              fontSize: "12px",
              fontWeight: 500,
              lineHeight: 1.2,
              transition:
                "max-width 0.3s ease, opacity 0.25s ease, padding 0.3s ease",
            },
            "&:hover": {
              paddingInlineStart: "6px",
            },
            "&:hover .info-label": {
              maxWidth: 220,
              opacity: 1,
            },
          }}
        >
          <Typography
            component="span"
            className="info-label"
            sx={{ textOverflow: "ellipsis", overflow: "hidden" }}
          >
            {tooltipContent}
          </Typography>
          <Box
            component="span"
            sx={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <i
              className="fi fi-sr-info"
              style={{
                fontSize: "16px",
                lineHeight: 1,
                display: "flex",
                color: theme.palette.whiteContainer.main,
              }}
            />
          </Box>
        </Box>
      )}

      {isUnavailable && (
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "100%",
            backgroundColor: (theme) => alpha(theme.palette.primary.overLay, 0.5),
            padding: "6px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2,
          }}
        >
          <Typography
            align="center"
            sx={{ color: theme.palette.whiteContainer.main, fontSize: "13px" }}
          >
            {t("Not available for booking")}
          </Typography>
        </Box>
      )}
    </>
  );
};

const CarCard = ({
  data,
  setOpenModal,
  currentView = 0,
  direction = "column",
  showSameVehicleText = true,
  from,
  // Grid cells (search results) size the card; sliders keep the 270px cap.
  fullWidth = false,
}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const router = useRouter();
  const { ref: textRef, isEllipsed } = useTextEllipsis(data?.name);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [cartItemData, setCartItemData] = useState({});
  const [carDetails, setCarDetails] = useState({});
  const [open, setOpen] = useState(false);
  const [isSameOpen, setIsSameOpen] = useState(false);
  const [openTripChange, setOpenTripChange] = React.useState(false);
  const [ids, setIds] = React.useState(null);
  const [updateCartObject, setUpdateCartObject] = React.useState({});
  const [callUpdateUserData, setCallUpdateUserData] = useState(false);
  const [openHourDiffModal, setOpenHourDiffModal] = useState(false);
  const [updateOrAdd, setUpdateOrAdd] = useState({
    type: "add",
    quantity: 0,
  });
  const [state, carCardDispatch] = useReducer(
    carCardReducer,
    carCardInitialState
  );
  // Only the booking modal reads the schedule setting, so the provider is fetched
  // when it opens, not for every card on a list.
  const { data: providerDetails } = useGetProviderDetails(
    data?.provider?.id,
    undefined,
    state.open
  );
  const scheduleOrderEnabled = providerAllowsSchedule(providerDetails);
  const { cartList } = useSelector((state) => state.cart);
  const { configData } = useSelector((state) => state.configData);
  const rentalSearch = useSelector(
    (state) => state?.rentalSearch?.rentalSearch
  );
  const fromSearch = router?.query?.from;
  const { mutate: addFavoriteMutation, isLoading: addFavoriteIsLoading } =
    useAddWishlist();
  const { mutate: removeFavoriteMutation, isLoading: removeFavoriteIsLoading } =
    useRemoveRentalWishList();
  const isWishlistLoading = addFavoriteIsLoading || removeFavoriteIsLoading;
  const { mutate: userDataUpdateMutate, isLoading: userDataIsLoading } =
    usePostLocationUpdate();
  const { wishLists } = useSelector((state) => state?.wishList);

  useEffect(() => {
    wishlistItemExistHandler();
  }, [wishLists]);

  const wishlistItemExistHandler = () => {
    if (wishLists?.vehicles?.find((wishItem) => wishItem.id === data?.id)) {
      setIsWishlisted(true);
    } else {
      setIsWishlisted(false);
    }
  };

  const addToWishlistHandler = (e) => {
    e.stopPropagation();
    if (getToken()) {
      addFavoriteMutation(
        { key: "vehicle_id", id: data?.id },
        {
          onSuccess: (response) => {
            if (response) {
              dispatch(addWishListVehicle(data));
              setIsWishlisted(true);
              toast.success(response?.message);
            }
          },
          onError: (error) => {
            toast.error(error?.response?.data?.message);
          },
        }
      );
    } else toast.error(t(not_logged_in_message));
  };

  const removeFromWishlistHandler = (e) => {
    e.stopPropagation();
    const onSuccessHandlerForDelete = (res) => {
      dispatch(removeWishListVehicle(data?.id));
      setIsWishlisted(false);
      toast.success(res.message, {
        id: "wishlist",
      });
    };
    removeFavoriteMutation(
      { key: "vehicle_id", id: data?.id },
      {
        onSuccess: onSuccessHandlerForDelete,
        onError: (error) => {
          toast.error(error?.response?.data?.message);
        },
      }
    );
  };

  const { mutate: confirmMutate, isLoading: confirmIsLoading } =
    useConfirmBooking();

  const isProductExist = cartList?.carts?.find(
    (item) => item.vehicle?.id === data?.id
  );
  const { mutate: updateMutate, isLoading: updateIsLoading } =
    useUpdateBookingCart();
  const { mutate } = useDeleteItemFromBooking();

  const handleIncrement = (cartItem) => {
    const updateQuantity = cartItem?.quantity + 1;
    if (data?.total_vehicle_count < updateQuantity) {
      toast.error(
        t(
          `You can't add more than ${data?.total_vehicle_count} quantities of this vehicle.`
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
          setOpen(false);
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

  const handleDecrement = (cartItem) => {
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
  };

  const removeItemCart = (cartItem) => {
    removeItemFromCart(cartItem, mutate, dispatch, setCartList);
  };

  const isDifferentProvider = cartList?.carts?.some(
    (cart) => cart.provider?.id !== data?.provider?.id
  );

  const openCarBookingModal = () => {
    carCardDispatch({ type: ACTIONS.setOpen, payload: true });
    setOpen(false);
  };

  const rentalLocations = {
    pickup: rentalSearch?.pickup_location,
    destination: rentalSearch?.destination_location,
  };

  const bookingDetails = {
    id: data?.id,
    locations: rentalLocations,
    searchKey1: rentalSearch?.pickup_location?.location_name,
    searchKey2: rentalSearch?.destination_location?.location_name,
    tripType: rentalSearch?.tripType,
    durationValue: rentalSearch?.duration,
    dateValue: rentalSearch?.selectedDate?.$d,
    data: rentalSearch?.distanceData,
  };

  const addToCartHandler = () => {
    if (from === "from_search") {
      if (isDifferentProvider) {
        handleDifferentProvider(bookingDetails);
      } else {
        handleSameProvider(bookingDetails);
      }
      setOpen(false);
    } else {
      openCarBookingModal();
      setOpen(false);
    }
  };

  const handleDifferentProvider = (bookingDetails) => {
    carCardDispatch({ type: ACTIONS.setOpenSameProvider, payload: true });
    setCartItemData(bookingDetails);
  };

  const handleSameProvider = (bookingDetails) => {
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
              onErrorResponse,
            });
          } else {
            setUpdateOrAdd({
              type: "add",
            });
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
            onErrorResponse,
          });
        }
      } else {
        setUpdateCartObject?.({
          ...bookingDetails,
          userId: cartList?.user_data?.id,
          id: data?.id,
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
        onErrorResponse,
      });
    }
  };

  const handleClose = (value) => {
    carCardDispatch({
      type: ACTIONS.setOpen,
      payload: value,
    });
  };

  const handleProviderCheck = (payload) => {
    carCardDispatch({
      type: ACTIONS.setOpenSameProvider,
      payload: payload,
    });
  };

  const handleRentalTripType = (value) => {
    carCardDispatch({
      type: ACTIONS.setSelectedTripType,
      payload: value,
    });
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
        handleClose?.(false);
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

  const handleClick = () =>
    router.push({
      pathname: `/rental/vehicle/${data?.slug || data?.id}`,
      query: {
        from: from,
        module: router?.query?.module || router?.query?.module_id,
      },
    });

  const toggleWishlist = (e) => {
    // Not `disabled`: MUI gives that pointer-events: none, which would let the
    // click fall through to the card and open the vehicle page.
    e.stopPropagation();
    if (isWishlistLoading) return;
    if (isWishlisted) {
      removeFromWishlistHandler(e);
    } else {
      addToWishlistHandler(e);
    }
  };

  // New API (§3, 15 Oct): per-flow `pricing` and `start_from`. On search
  // results the card shows the searched option's rate for the searched trip
  // type (the same rate the server sorts and filters on); elsewhere the
  // lowest bookable rate. A fixed-amount discount comes off the whole trip,
  // so the rate stays full and only percent discounts show a struck price.
  const flowPricing = hasFlowPricing(data);
  const isUnavailable =
    flowPricing &&
    bookableDriverTypes(data, configData?.rental_trip_types).length === 0;
  const onSearchResults = router.pathname === "/rental/vehicle-search";
  const searched = onSearchResults ? selectionFromSearch(rentalSearch) : null;
  const cardDriveType =
    (searched?.driverType && data?.pricing?.[searched.driverType]
      ? searched.driverType
      : null) ??
    data?.start_from_driven_by ??
    "driver";
  const searchedOption =
    flowPricing && searched
      ? buildTripOptions(data, cardDriveType).find(
          (option) => option.value === searched.tripType
        )
      : null;
  const flowDiscount = data?.pricing?.[cardDriveType];

  let displayPrice;
  let originalPrice;
  let discountText;
  if (flowPricing) {
    displayPrice = searchedOption
      ? searchedOption.unitPrice
      : Number(data?.start_from) || 0;
    originalPrice = searchedOption
      ? searchedOption.originalUnitPrice || 0
      : Number(data?.start_from_original) || 0;
    const discountValue = Number(flowDiscount?.discount) || 0;
    discountText =
      discountValue > 0
        ? flowDiscount?.discount_type === "percent"
          ? `-${discountValue}%`
          : `-${getAmountWithSign(discountValue)}`
        : "";
  } else {
    // Older backends: driver-driven legacy fields.
    discountText =
      data?.discount_price > 0
        ? data?.discount_type === "percent"
          ? `-${data?.discount_price}%`
          : `-${getAmountWithSign(data?.discount_price)}`
        : "";
    const basePrice = mainPrice(data, rentalSearch?.tripType);
    const hasDiscount =
      data?.discount_price > 0 || data?.provider?.discount?.discount > 0;
    const discountedPrice = getDiscountedAmount(
      basePrice,
      data?.discount_price,
      data?.discount_type,
      data?.provider?.discount,
      1,
      data?.provider?.discount?.max_discount
    );
    displayPrice = hasDiscount ? discountedPrice : basePrice;
    originalPrice = hasDiscount ? basePrice : 0;
  }
  const isStore = data?.is_store ?? false;

  const shortenTransmission = (val) => {
    if (!val) return val;
    const lower = String(val).toLowerCase();
    if (lower.includes("semi")) return "Semi";
    if (lower.includes("auto")) return "Auto";
    if (lower.includes("manual")) return "Manual";
    if (lower.includes("dual")) return "Dual";
    if (lower.includes("cvt")) return "CVT";
    const first = val.replace(/_/g, " ").trim().split(/\s+/)[0] || val;
    return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
  };

  const builtFeatureCount =
    (data?.seating_capacity ? 1 : 0) +
    (data?.air_condition > 0 ? 1 : 0) +
    (data?.transmission_type ? 1 : 0);
  const hiddenFeatures = data?.fuel_type ? 1 : 0;

  // Search API and home API expose the vehicle thumbnail under different
  // keys — `thumbnail_full_url`, `image_full_url`, the first of an
  // `images_full_url[]` array, or nested under `vehicle_details`. Resolve
  // through every candidate so list / grid view always paint something.
  // next/image requires absolute URLs (http(s)://) or paths with a leading
  // "/" — bare relative filenames like "2025-07-02-...png" throw at runtime,
  // so we filter them out here and let the empty-string branch render a
  // placeholder instead.
  const isUsableImageUrl = (value) =>
    typeof value === "string" &&
    value.length > 0 &&
    (value.startsWith("http://") ||
      value.startsWith("https://") ||
      value.startsWith("/"));
  const thumbnailCandidates = [
    data?.thumbnail_full_url,
    data?.image_full_url,
    Array.isArray(data?.images_full_url) ? data?.images_full_url[0] : null,
    data?.vehicle?.thumbnail_full_url,
    data?.vehicle_details?.thumbnail_full_url,
  ];
  const resolvedThumbnail =
    thumbnailCandidates.find((value) => isUsableImageUrl(value)) || "";

  // `images_full_url` can hold null entries and repeat the thumbnail.
  const sliderImages = Array.from(
    new Set(
      [
        resolvedThumbnail,
        ...(Array.isArray(data?.images_full_url) ? data.images_full_url : []),
      ].filter((value) => isUsableImageUrl(value))
    )
  );

  const enrichedItem = {
    ...data,
    thumbnail_full_url: resolvedThumbnail,
    store_name: data?.provider?.name || data?.store_name || "",
    store: {
      ...(data?.store || {}),
      logo_full_url:
        data?.provider?.logo_full_url || data?.store?.logo_full_url || "",
    },
    capacity: data?.seating_capacity || data?.capacity,
    air_conditioning: data?.air_condition > 0 || data?.air_conditioning,
    transmission:
      shortenTransmission(data?.transmission_type) || data?.transmission,
    extra_features:
      builtFeatureCount >= 3 && hiddenFeatures > 0
        ? `+${hiddenFeatures}`
        : data?.fuel_type
        ? data.fuel_type.replace("_", " ")
        : undefined,
  };

  const featureTags = [
    data?.seating_capacity && {
      key: "seats",
      iconClass: "fi fi-rr-users",
      iconSize: 12,
      label: `${data.seating_capacity} ${t("Seats")}`,
    },
    data?.air_condition > 0 && {
      key: "ac",
      iconClass: "fi fi-rr-wind",
      iconSize: 11,
      label: t("AC"),
    },
    enrichedItem?.transmission && {
      key: "transmission",
      iconClass: "fi fi-rr-command",
      iconSize: 10,
      label: enrichedItem.transmission,
      capitalize: true,
    },
    data?.bag_capacity > 0 && {
      key: "bags",
      iconClass: "fi fi-rr-shopping-bag",
      iconSize: 11,
      label: `${data.bag_capacity} ${t(
        Number(data.bag_capacity) === 1 ? "Bag" : "Bags"
      )}`,
    },
  ].filter(Boolean);

  // List-view (currentView === 1) renders the horizontal/wide layout.
  // Grid (currentView === 0) falls through to the inline Box markup below.
  const isListView = Number(currentView) === 1;
  if (isListView) {
    return (
      <>
        <HorizontalCarCard
          data={enrichedItem}
          setCarDetails={setCarDetails}
          setOpenModal={setOpenModal}
          addToCartHandler={addToCartHandler}
          isProductExist={isProductExist}
          count={isProductExist?.quantity}
          handleIncrement={handleIncrement}
          itemId={isProductExist?.id}
          handleDecrement={handleDecrement}
          updateLoading={updateIsLoading}
          removeItemCart={removeItemCart}
          fromSearch={fromSearch}
          addToWishlistHandler={addToWishlistHandler}
          removeFromWishlistHandler={removeFromWishlistHandler}
          isWishlisted={isWishlisted}
          hideRentButton
        />
      </>
    );
  }

  return (
    <>
      <Box
        onClick={handleClick}
        sx={{
          width: "100%",
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          borderRadius: "12px",
          cursor: "pointer",
        }}
      >
        <Box
          className="card-img"
          sx={{
            position: "relative",
            backgroundColor: theme.palette.background.secondary,
            border: `1px solid ${theme.palette.customColor.tagBg}`,
            borderRadius: "12px",
            overflow: "hidden",
            width: "100%",
            aspectRatio: "376 / 189.39",
            display: "block",
          }}
        >
          {/* Slides only on hover or a dot click, not on its own. */}
          <AutoImageSlider
            images={sliderImages}
            alt={enrichedItem?.name}
            autoplay="hover"
          />
          <CarCardImageOverlay
            discountText={discountText}
            item={enrichedItem}
            isWishlisted={isWishlisted}
            isWishlistLoading={isWishlistLoading}
            onWishlist={toggleWishlist}
            isUnavailable={isUnavailable}
          />
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: { xs: "2px", md: "4px" },
            pt: "8px",
            px: "4px",
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              minWidth: 0,
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              gap="6px"
              sx={{ pb: "2px" }}
            >
              <Stack
                direction="row"
                alignItems="center"
                gap="4px"
                sx={{ flex: 1, minWidth: 0 }}
              >
                <Box
                  sx={{
                    width: 15,
                    height: 15,
                    borderRadius: "50%",
                    overflow: "hidden",
                    flexShrink: 0,
                    border: `1px solid ${theme.palette.customColor.tagBg}`,
                    backgroundColor: theme.palette.background.paper,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {enrichedItem?.store?.logo_full_url ? (
                    <NextImage
                      src={enrichedItem.store.logo_full_url}
                      alt={enrichedItem?.store_name}
                      width="15"
                      height="15"
                      objectFit="cover"
                    />
                  ) : (
                    <i
                      className="fi fi-br-shop"
                      style={{
                        fontSize: "9px",
                        lineHeight: 1,
                        display: "flex",
                        color: theme.palette.neutral[500],
                      }}
                    />
                  )}
                </Box>
                <Typography
                  sx={{
                    fontSize: { xs: "12px", md: "14px" },
                    fontWeight: { xs: 600, md: 400 },
                    color: theme.palette.customColor.textDefaultSecondary,
                    lineHeight: 1.3,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {enrichedItem?.store_name}
                </Typography>
              </Stack>
              {data?.avg_rating > 0 && (
                <Stack
                  direction="row"
                  alignItems="center"
                  gap="2px"
                  sx={{ flexShrink: 0 }}
                >
                  <i
                    className="fi fi-sr-star"
                    style={{
                      fontSize: "12px",
                      lineHeight: 1,
                      display: "flex",
                      color: theme.palette.customColor.newBadge,
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: { xs: "12px", md: "14px" },
                      fontWeight: 600,
                      color: theme.palette.customColor.textDefaultSecondary,
                      lineHeight: 1.3,
                    }}
                  >
                    {Number(data?.avg_rating).toFixed(1)}
                  </Typography>
                </Stack>
              )}
            </Stack>

            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: { xs: "4px", md: "6px" },
                pb: "4px",
                minWidth: 0,
              }}
            >
              <Typography
                ref={textRef}
                sx={{
                  fontSize: { xs: "14px", md: "16px" },
                  fontWeight: 700,
                  color: theme.palette.customColor.textNeutral,
                  lineHeight: 1.1,
                  letterSpacing: "-0.03em",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  textTransform: "capitalize",
                }}
              >
                {data?.name}
              </Typography>

              <CarFeatureTags
                tags={featureTags}
                alwaysHidden={data?.fuel_type ? 1 : 0}
              />
            </Box>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column" }}>
            <Typography
              sx={{
                fontSize: { xs: "12px", md: "14px" },
                fontWeight: 400,
                color: theme.palette.customColor.textDefaultSecondary,
                lineHeight: 1.2,
                letterSpacing: "-0.03em",
              }}
            >
              {t("Start From")}
            </Typography>
            <Stack
              direction="row"
              alignItems="center"
              gap="4px"
              flexWrap="wrap"
              sx={{ py: "2px" }}
            >
              <Typography
                sx={{
                  fontSize: "18px",
                  fontWeight: 700,
                  color: theme.palette.neutral[1050],
                  lineHeight: 1.1,
                  letterSpacing: "-0.03em",
                }}
              >
                {getAmountWithSign(displayPrice)}
              </Typography>
              {originalPrice > displayPrice && (
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: 400,
                    color: theme.palette.customColor.textDefaultSecondary,
                    lineHeight: 1.2,
                    letterSpacing: "-0.03em",
                    textDecoration: "line-through",
                  }}
                >
                  {getAmountWithSign(originalPrice)}
                </Typography>
              )}
            </Stack>
          </Box>
        </Box>
      </Box>

      {state.open && (
        <CarBookingModal
          open={state.open}
          handleClose={handleClose}
          id={data?.id}
          fromCard={cartList?.carts?.length > 0}
          isDifferentProvider={isDifferentProvider}
          handleProviderCheck={handleProviderCheck}
          setCartItemData={setCartItemData}
          selectedPricing={state.selectedTripType}
          isHourly={data?.trip_hourly}
          isDistence={data?.trip_distance}
          card
          setIsSameOpen={setIsSameOpen}
          setOpenTripChange={setOpenTripChange}
          setIds={setIds}
          setUpdateCartObject={setUpdateCartObject}
          isDayWise={data?.trip_day_wise}
          scheduleOrderEnabled={scheduleOrderEnabled}
        />
      )}
      <CustomModal
        openModal={state.openSameProvider}
        handleClose={() => handleProviderCheck(false)}
      >
        <IconButton
          onClick={() => handleProviderCheck(false)}
          sx={{ position: "absolute", top: 0, right: 0 }}
        >
          <CloseIcon sx={{ fontSize: "16px" }} />
        </IconButton>
        <ProviderCheck
          cartItemData={cartItemData}
          handleProviderCheck={handleProviderCheck}
          confirmMutate={confirmMutate}
          providerId={data?.provider?.id}
        />
      </CustomModal>
      <CustomModal
        openModal={open}
        handleClose={() => setOpen(false)}
        maxWidth="900px"
      >
        <IconButton
          onClick={() => setOpen(false)}
          sx={{ position: "absolute", top: 0, right: 0 }}
        >
          <CloseIcon sx={{ fontSize: "16px" }} />
        </IconButton>
        <RentalCarQuickView
          carDetails={{
            ...carDetails,
            mainPrice: mainPrice(data, rentalSearch?.tripType),
          }}
          addToCartHandler={addToCartHandler}
          selectedTripType={rentalSearch?.tripType}
          tripHours={
            rentalSearch?.duration ||
            (cartList?.carts?.length > 0 &&
              cartList?.user_data?.estimated_hours)
          }
          quantity={isProductExist?.quantity || 1}
          isProductExist={isProductExist}
          count={isProductExist?.quantity}
          handleIncrement={handleIncrement}
          itemId={isProductExist?.id}
          handleDecrement={handleDecrement}
          updateLoading={updateIsLoading}
          removeItemCart={removeItemCart}
          userData={cartList?.user_data}
          tripDistance={cartList?.user_data?.distance}
          handleRentalTripType={handleRentalTripType}
          handleClose={() => {
            setOpen(false);
          }}
          setIsSameOpen={setIsSameOpen}
          setOpenTripChange={setOpenTripChange}
          updateCartObject={updateCartObject}
          setIds={setIds}
          setUpdateCartObject={setUpdateCartObject}
          openCarBookingModal={openCarBookingModal}
          handleIncrementFromCard={handleIncrement}
          handleDecrementFromCard={handleDecrement}
          from={fromSearch}
        />
      </CustomModal>
      <CustomModal
        openModal={isSameOpen}
        handleClose={() => {
          setIsSameOpen(false);
        }}
        maxWidth="380px"
      >
        <IconButton
          onClick={() => setIsSameOpen(false)}
          sx={{ position: "absolute", top: 0, right: 0 }}
        >
          <CloseIcon sx={{ fontSize: "16px" }} />
        </IconButton>
        <ChangeTripType
          cartList={cartList}
          setIsSameOpen={setIsSameOpen}
          userDataIsLoading={userDataIsLoading}
          handleChangePrvTripType={handleChangePrvTripType}
          updateCartObject={updateCartObject}
        />
      </CustomModal>
      <CustomModal openModal={openTripChange} maxWidth="380px">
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
      <CustomModal
        openModal={openHourDiffModal}
        handleClose={() => {
          setOpenHourDiffModal(false);
        }}
        maxWidth="350px"
      >
        <IconButton
          onClick={() => setOpenHourDiffModal(false)}
          sx={{ position: "absolute", top: 0, right: 0 }}
        >
          <CloseIcon sx={{ fontSize: "16px" }} />
        </IconButton>
        <ChangeTripHours
          rentalSearch={rentalSearch}
          setOpenHourDiffModal={setOpenHourDiffModal}
          confirmIsLoading={confirmIsLoading}
          handleHourDiffModal={handleHourDiffModal}
          bookingDetails={bookingDetails}
          updateOrAdd={updateOrAdd}
        />
      </CustomModal>
    </>
  );
};

export default CarCard;
