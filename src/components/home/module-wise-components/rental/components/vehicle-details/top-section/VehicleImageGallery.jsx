import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import { CircularProgress, Stack, Typography, useTheme } from "@mui/material";
import { alpha, Box } from "@mui/system";
import CustomImageContainer from "components/CustomImageContainer";
import { IconButtonStyled, PrimaryToolTip } from "components/cards/QuickView";
import CustomSlider from "components/common/CustomSlider";
import { useAddWishlist } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/wishlist/useAddWishlist";
import { useRemoveRentalWishList } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/wishlist/useRemoveWishlist";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { getToken } from "helper-functions/getToken";
import { t } from "i18next";
import { useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import {
  addWishListVehicle,
  removeWishListVehicle,
} from "redux/slices/wishList";
import { setOpenSignInModal } from "redux/slices/utils";
import { CustomBoxFullWidth } from "styled-components/CustomStyles.style";
import { not_logged_in_message } from "utils/toasterMessages";

// The selected option's discount (`pricing.{driver|self}`, API §3); older
// backends only send the driver-driven legacy fields.
const getDiscountTagText = (data, driveType) => {
  const flow = data?.pricing?.[driveType ?? "driver"];
  if (flow) {
    const value = Number(flow.discount) || 0;
    if (value <= 0) return null;
    return flow.discount_type === "percent"
      ? `-${value}%`
      : `-${getAmountWithSign(value, value % 1 ? true : false)}`;
  }
  if (Number.parseInt(data?.discount_price) > 0) {
    return data?.discount_type === "percent"
      ? `-${data?.discount_price}%`
      : `-${getAmountWithSign(
          data?.discount_price,
          data?.discount_price % 1 ? true : false
        )}`;
  }
  return null;
};

const ImageTag = ({ text, bgColor, sx }) => (
  <Typography
    component="span"
    sx={{
      display: "flex",
      alignItems: "center",
      px: "8px",
      py: "4px",
      borderRadius: "24px",
      backgroundColor: bgColor,
      color: (theme) => alpha(theme.palette.whiteContainer.main, 0.95),
      fontSize: "16px",
      fontWeight: 400,
      lineHeight: "120%",
      letterSpacing: "-0.03em",
      whiteSpace: "nowrap",
      ...sx,
    }}
  >
    {text}
  </Typography>
);

const VehicleImageGallery = ({ vehicleDetails, driveType }) => {
  const allImages = [
    vehicleDetails?.thumbnail_full_url,
    ...vehicleDetails?.images_full_url,
  ];
  const theme = useTheme();
  const dispatch = useDispatch();
  const [selectImage, setSelectImage] = useState(0);
  const { mutate: addFavoriteMutation, isLoading: addFavoriteIsLoading } =
    useAddWishlist();
  const { mutate: removeFavoriteMutation, isLoading: removeFavoriteIsLoading } =
    useRemoveRentalWishList();
  const isWishlistLoading = addFavoriteIsLoading || removeFavoriteIsLoading;
  const { wishLists } = useSelector((state) => state?.wishList);
  const addToWishlistHandler = (e) => {
    e.stopPropagation();
    if (isWishlistLoading) return;
    if (getToken()) {
      addFavoriteMutation(
        { key: "vehicle_id", id: vehicleDetails?.id },
        {
          onSuccess: (response) => {
            if (response) {
              dispatch(addWishListVehicle(vehicleDetails));
              toast.success(response?.message);
            }
          },
          onError: (error) => {
            toast.error(error?.response?.data?.message);
          },
        }
      );
    } else {
      toast.error(t(not_logged_in_message));
      dispatch(setOpenSignInModal(true));
    }
  };

  const removeFromWishlistHandler = (e) => {
    e.stopPropagation();
    if (isWishlistLoading) return;
    const onSuccessHandlerForDelete = (res) => {
      dispatch(removeWishListVehicle(vehicleDetails?.id));
      toast.success(res.message, {
        id: "wishlist",
      });
    };
    removeFavoriteMutation(
      { key: "vehicle_id", id: vehicleDetails?.id },
      {
        onSuccess: onSuccessHandlerForDelete,
        onError: (error) => {
          toast.error(error?.response?.data?.message);
        },
      }
    );
  };
  const checkIsWishListed = () => {
    return wishLists?.vehicles?.find(
      (wishItem) => wishItem.id === vehicleDetails?.id
    );
  };
  const discountTagText = getDiscountTagText(vehicleDetails, driveType);
  const wishlistButtonSx = {
    borderRadius: "8px",
    p: "6px",
    "&:hover": {
      backgroundColor: theme.palette.background.secondary,
      border: 0,
    },
  };

  return (
    <>
      <CustomBoxFullWidth sx={{ position: "relative" }}>
        {/* Overlays are positioned against the image only (not the thumbnail row below) */}
        <Box sx={{ position: "relative" }}>
          <Stack
            sx={{
              position: "absolute",
              top: "10px",
              insetInlineEnd: "10px",
              zIndex: 3,
            }}
          >
            {checkIsWishListed() ? (
              <PrimaryToolTip text="Remove from wishlist">
                <IconButtonStyled
                  color={theme.palette.error.red}
                  bgColor={theme.palette.background.secondary}
                  margin="0"
                  sx={wishlistButtonSx}
                  onClick={(e) => removeFromWishlistHandler(e)}
                  aria-busy={isWishlistLoading}
                >
                  {isWishlistLoading ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : (
                    <FavoriteIcon />
                  )}
                </IconButtonStyled>
              </PrimaryToolTip>
            ) : (
              <PrimaryToolTip text="Add to wishlist">
                <IconButtonStyled
                  color={theme.palette.neutral[1050]}
                  bgColor={theme.palette.background.secondary}
                  margin="0"
                  sx={wishlistButtonSx}
                  onClick={(e) => addToWishlistHandler(e)}
                  aria-busy={isWishlistLoading}
                >
                  {isWishlistLoading ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : (
                    <FavoriteBorderIcon />
                  )}
                </IconButtonStyled>
              </PrimaryToolTip>
            )}
          </Stack>
          <Box
            sx={{
              position: "absolute",
              top: "10px",
              insetInlineStart: "10px",
              zIndex: 2,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: "4px",
            }}
          >
            {discountTagText ? (
              <ImageTag
                text={discountTagText}
                bgColor={theme.palette.error.danger}
              />
            ) : null}
            {vehicleDetails?.new_tag === 1 ? (
              <Box
                sx={{
                  backgroundColor: theme.palette.customColor.newBadge,
                  borderRadius: 9999,
                  px: "8px",
                  py: "2px",
                }}
              >
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: alpha(theme.palette.whiteContainer.main, 0.95),
                    lineHeight: 1.2,
                    letterSpacing: "-0.42px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {t("New")}
                </Typography>
              </Box>
            ) : null}
          </Box>
          <CustomImageContainer
            src={selectImage || vehicleDetails?.thumbnail_full_url}
            height={"200px"}
            width={"100%"}
            borderRadius="10px"
            objectfit="cover"
          />
        </Box>

        <CustomSlider
          items={allImages}
          getKey={(image, index) => index}
          renderItem={(image) => (
            <CustomImageContainer
              onClick={() => {
                setSelectImage(image);
              }}
              src={image}
              height={"56px"}
              width={"56px"}
              borderRadius="10px"
              sx={{
                cursor: "pointer",
              }}
            />
          )}
          arrowVariant="inline"
          showArrowsOnMobile
          slidesPerView="auto"
          spaceBetween={12}
          allowOverflowY={false}
          wrapperSx={{ mt: "12px" }}
        />
      </CustomBoxFullWidth>
    </>
  );
};

export default VehicleImageGallery;
