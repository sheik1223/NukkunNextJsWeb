import {
  alpha,
  Box,
  IconButton,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { Stack } from "@mui/system";
import VerifiedStoreBadge from "components/cards/VerifiedStoreBadge";
import CustomImageContainer from "components/CustomImageContainer";
import { useAddWishlist } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/wishlist/useAddWishlist";
import { useGetWishList } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/wishlist/useGetWishlist";
import { useRemoveRentalWishList } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/wishlist/useRemoveWishlist";
import { getToken } from "helper-functions/getToken";
import { t } from "i18next";
import { useEffect } from "react";
import { toast } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import {
  addWishListProvider,
  removeWishListProvider,
  setWishList,
} from "redux/slices/wishList";
import { not_logged_in_message } from "utils/toasterMessages";

const VendorProfile = ({ vehicleDetails, onVisitVendor }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { wishLists } = useSelector((state) => state?.wishList);

  const onSuccessHandler = (response) => {
    dispatch(setWishList(response));
  };
  const { refetch } = useGetWishList(onSuccessHandler);
  const token = getToken();

  useEffect(() => {
    if (token) {
      refetch();
    }
  }, [token]);

  const { mutate: addFavoriteMutation } = useAddWishlist();
  const { mutate: removeFavoriteMutation } = useRemoveRentalWishList();

  const checkIsWishListed = () => {
    return wishLists?.providers?.find(
      (wishItem) => wishItem.id === vehicleDetails?.provider_id
    );
  };

  const addToWishlistHandler = (e) => {
    e.stopPropagation();
    if (getToken()) {
      addFavoriteMutation(
        { key: "provider_id", id: vehicleDetails?.provider_id },
        {
          onSuccess: (response) => {
            if (response) {
              dispatch(addWishListProvider(vehicleDetails?.provider));
              toast.success(response?.message);
            }
          },
          onError: (error) => {
            toast.error(error.response.data.message);
          },
        }
      );
    } else toast.error(t(not_logged_in_message));
  };

  const removeFromWishlistHandler = (e) => {
    e.stopPropagation();
    const onSuccessHandlerForDelete = (res) => {
      dispatch(removeWishListProvider(vehicleDetails?.provider_id));
      toast.success(res.message, {
        id: "wishlist_removeWishlist",
      });
    };
    removeFavoriteMutation(
      { key: "provider_id", id: vehicleDetails?.provider_id },
      {
        onSuccess: onSuccessHandlerForDelete,
        onError: (error) => {
          toast.error(error.response.data.message);
        },
      }
    );
  };

  const defaultTextColor = theme.palette.neutral[1050];

  const headerIconSx = {
    width: 28,
    height: 28,
    padding: 0,
    borderRadius: "50%",
    backgroundColor: theme.palette.background.secondary,
    "&:hover": {
      backgroundColor: alpha(defaultTextColor, 0.06),
    },
  };

  return (
    <Stack spacing="8px" sx={{ width: "100%" }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing="10px"
      >
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: { xs: "18px", md: "24px" },
            lineHeight: 1.1,
            letterSpacing: { xs: "-0.54px", md: "-1.2px" },
            color: defaultTextColor,
          }}
        >
          {t("Provider Info")}
        </Typography>
        <Stack direction="row" spacing="12px">
          <Tooltip
            title={
              checkIsWishListed()
                ? t("Remove from wishlist")
                : t("Add to wishlist")
            }
            arrow
          >
            <IconButton
              onClick={(e) =>
                checkIsWishListed()
                  ? removeFromWishlistHandler(e)
                  : addToWishlistHandler(e)
              }
              sx={headerIconSx}
            >
              <i
                className={
                  checkIsWishListed() ? "fi fi-sr-heart" : "fi fi-br-heart"
                }
                style={{
                  fontSize: "14px",
                  lineHeight: 1,
                  display: "flex",
                  color: theme.palette.error.danger,
                }}
              />
            </IconButton>
          </Tooltip>
          <Tooltip title={t("Visit provider")} arrow>
            <IconButton onClick={onVisitVendor} sx={headerIconSx}>
              <i
                className="fi fi-rr-arrow-up-right-from-square"
                style={{
                  fontSize: "13px",
                  lineHeight: 1,
                  display: "flex",
                  color: theme.palette.text.info,
                }}
              />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      <Stack
        direction="row"
        alignItems="flex-start"
        sx={{ gap: { xs: "8px", md: "12px" } }}
      >
        <Box
          sx={{
            position: "relative",
            width: { xs: 40, md: 48 },
            height: { xs: 40, md: 48 },
            flexShrink: 0,
            borderRadius: "8px",
            overflow: "hidden",
            border: `1px solid ${theme.palette.customColor.tagBg}`,
            backgroundColor: theme.palette.background.paper,
          }}
        >
          <CustomImageContainer
            src={vehicleDetails?.provider?.logo_full_url}
            height="100%"
            width="100%"
            objectfit="cover"
            borderRadius="8px"
          />
        </Box>
        <Stack
          justifyContent="center"
          minWidth={0}
          flex={1}
          sx={{ gap: { xs: "4px", md: "6px" }, minHeight: { xs: 40, md: 48 } }}
        >
          <Stack direction="row" alignItems="center" spacing="6px" minWidth={0}>
            {/* The name opens the provider page too (QA HS-RW-057). */}
            <Typography
              noWrap
              component={onVisitVendor ? "button" : "p"}
              type={onVisitVendor ? "button" : undefined}
              onClick={onVisitVendor}
              sx={{
                minWidth: 0,
                p: 0,
                border: 0,
                background: "none",
                fontFamily: "inherit",
                textAlign: "start",
                cursor: onVisitVendor ? "pointer" : "default",
                fontWeight: 400,
                fontSize: { xs: "14px", md: "18px" },
                lineHeight: 1,
                letterSpacing: { xs: "-0.42px", md: "-0.54px" },
                textTransform: "capitalize",
                color: defaultTextColor,
                "&:hover": onVisitVendor ? { textDecoration: "underline" } : {},
              }}
            >
              {vehicleDetails?.provider?.name}
            </Typography>
            <VerifiedStoreBadge
              verified={
                vehicleDetails?.provider?.verified_seller ??
                vehicleDetails?.verified_seller
              }
              fontSize="20px"
              sx={{
                marginInlineStart: 0,
                "& svg": {
                  width: { xs: "18px", md: "20px" },
                  height: { xs: "18px", md: "20px" },
                },
              }}
            />
          </Stack>
          <Typography
            noWrap
            sx={{
              fontWeight: { xs: 400, md: 500 },
              fontSize: { xs: "12px", md: "16px" },
              lineHeight: { xs: 1.2, md: 1.1 },
              letterSpacing: { xs: "-0.36px", md: "-0.48px" },
              textTransform: { xs: "none", md: "capitalize" },
              color: theme.palette.customColor.textDefaultSecondary,
            }}
          >
            {vehicleDetails?.provider?.address}
          </Typography>
        </Stack>
      </Stack>
    </Stack>
  );
};

export default VendorProfile;
