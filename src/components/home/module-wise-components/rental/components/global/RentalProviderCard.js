import React, { useEffect } from "react";
import { Box, Stack } from "@mui/system";
import { alpha, IconButton, Typography, useTheme } from "@mui/material";
import useIsVerifiedStoreEnabled from "api-manage/hooks/custom-hooks/useIsVerifiedStoreEnabled";
import NextImage from "components/NextImage";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { useAddWishlist } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/wishlist/useAddWishlist";
import { useRemoveRentalWishList } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/wishlist/useRemoveWishlist";
import { useGetWishList } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/wishlist/useGetWishlist";
import {
  addWishListProvider,
  removeWishListProvider,
  setWishList,
} from "redux/slices/wishList";
import { getToken } from "helper-functions/getToken";
import { not_logged_in_message } from "utils/toasterMessages";

const RentalProviderCard = ({ data, onClick, onWishlistToggle }) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const verifiedStoreEnabled = useIsVerifiedStoreEnabled();
  const { wishLists } = useSelector((state) => state?.wishList);

  const onWishListFetched = (response) => dispatch(setWishList(response));
  const { refetch } = useGetWishList(onWishListFetched);
  const token = getToken();

  useEffect(() => {
    if (token) refetch();
  }, [token]);

  const { mutate: addFavoriteMutation } = useAddWishlist();
  const { mutate: removeFavoriteMutation } = useRemoveRentalWishList();

  // The provider id might live on the card data itself or on a nested
  // `provider`. Resolve both so callers can pass either shape.
  const providerId = data?.id ?? data?.provider_id ?? data?.provider?.id;
  const providerEntity = data?.provider ?? data;

  const isWishlisted = !!wishLists?.providers?.find(
    (wishItem) => wishItem.id === providerId
  );

  const handleWishlist = (e) => {
    e.stopPropagation();
    if (!getToken()) {
      toast.error(t(not_logged_in_message));
      return;
    }
    if (!providerId) return;
    if (isWishlisted) {
      removeFavoriteMutation(
        { key: "provider_id", id: providerId },
        {
          onSuccess: (res) => {
            dispatch(removeWishListProvider(providerId));
            toast.success(res?.message, { id: "wishlist_removeWishlist" });
            onWishlistToggle?.(data, false);
          },
          onError: (error) => {
            toast.error(error?.response?.data?.message);
          },
        }
      );
    } else {
      addFavoriteMutation(
        { key: "provider_id", id: providerId },
        {
          onSuccess: (res) => {
            if (res) {
              dispatch(addWishListProvider(providerEntity));
              toast.success(res?.message);
              onWishlistToggle?.(data, true);
            }
          },
          onError: (error) => {
            toast.error(error?.response?.data?.message);
          },
        }
      );
    }
  };

  const providerName = data?.name || "";
  const coverUrl =
    data?.cover_full_url ||
    data?.cover_photo_full_url ||
    data?.image_full_url ||
    data?.logo_full_url ||
    "";
  const rating = data?.avg_rating ?? data?.rating ?? 0;
  const reviewCount =
    data?.total_reviews ??
    data?.review_count ??
    data?.reviews_count ??
    data?.rating_count ??
    0;
  const verified =
    (data?.verified ?? data?.verified_seller ?? true) && verifiedStoreEnabled;
  // Prefer the human address (from the stores/verified API) when present;
  // fall back to the comma-separated tags / module name used by the demo
  // shape so neither flow regresses.
  const subtitleText =
    data?.address ||
    data?.vehicle_types ||
    data?.tags ||
    data?.module?.module_name ||
    "";
  // The provider's own Approx. Pickup Time (QA HS-RW-115); hidden when unset
  // rather than a made-up default.
  const responseTime = data?.response_time || data?.delivery_time || "";
  const totalVehicles =
    data?.total_vehicles ?? data?.vehicle_count ?? data?.total_items;
  const isAd =
    data?.is_ad ?? data?.sponsored ?? Number(data?.ad) === 1 ?? false;
  const discount = Number(data?.discount_percent ?? data?.discount ?? 0) || 0;

  const hasRating = Number(rating) > 0;

  return (
    <Box
      onClick={onClick}
      sx={{
        position: "relative",
        width: "100%",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        "& .provider-card-img img": {
          position: "absolute !important",
          inset: "0 !important",
          width: "100% !important",
          height: "100% !important",
          objectFit: "cover !important",
          transition: "transform 0.4s ease",
        },
        "&:hover .provider-card-img img": {
          transform: "scale(1.05)",
        },
      }}
    >
      {/* Figma "Card/Restaurant": 2:1 cover, heart top-right, AD tag bottom-right */}
      <Box
        className="provider-card-img"
        sx={{
          position: "relative",
          width: "100%",
          aspectRatio: "2 / 1",
          backgroundColor: theme.palette.background.secondary,
          overflow: "hidden",
          borderRadius: "12px",
        }}
      >
        <NextImage
          src={coverUrl}
          alt={providerName}
          width="370"
          height="185"
          objectFit="cover"
        />

        <IconButton
          onClick={handleWishlist}
          aria-label={t("Wishlist")}
          sx={{
            position: "absolute",
            top: 10,
            right: 10,
            width: 24,
            height: 24,
            padding: 0,
            backgroundColor: theme.palette.background.secondary,
            zIndex: 3,
            "&:hover": {
              backgroundColor: theme.palette.background.secondary,
            },
          }}
        >
          <i
            className={isWishlisted ? "fi fi-sr-heart" : "fi fi-br-heart"}
            style={{
              fontSize: "12px",
              lineHeight: 1,
              display: "flex",
              color: theme.palette.error.red,
            }}
          />
        </IconButton>

        {isAd && (
          <Box
            sx={{
              position: "absolute",
              right: 8,
              bottom: 8,
              backgroundColor: alpha(theme.palette.common.black, 0.7),
              border: `1px solid ${alpha(theme.palette.common.black, 0.24)}`,
              color: theme.palette.common.white,
              fontSize: "14px",
              fontWeight: 600,
              lineHeight: 1.2,
              letterSpacing: "-0.42px",
              px: "6px",
              py: "2px",
              borderRadius: "9999px",
              zIndex: 2,
            }}
          >
            {t("AD")}
          </Box>
        )}
      </Box>

      <Stack sx={{ gap: "2px", pt: "8px", px: "4px" }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          gap="16px"
          sx={{ pb: "2px" }}
        >
          <Stack
            direction="row"
            alignItems="center"
            gap="4px"
            sx={{ flex: 1, minWidth: 0 }}
          >
            {verified && (
              <Box
                sx={{
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  backgroundColor: theme.palette.text.info,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <i
                  className="fi fi-sr-shield-trust"
                  style={{
                    fontSize: "11px",
                    lineHeight: 1,
                    display: "flex",
                    color: theme.palette.common.white,
                  }}
                />
              </Box>
            )}
            <Typography
              sx={{
                fontSize: "16px",
                fontWeight: 700,
                color: theme.palette.neutral[1050],
                lineHeight: 1.1,
                letterSpacing: "-0.48px",
                textTransform: "capitalize",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {providerName}
            </Typography>
          </Stack>
          {hasRating && (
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
                  color: theme.palette.customColor.starAmber,
                }}
              />
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: 400,
                  color: theme.palette.neutral[1050],
                  lineHeight: 1.2,
                  letterSpacing: "-0.42px",
                }}
              >
                {Number(rating).toFixed(1)}
              </Typography>
              {reviewCount > 0 && (
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: theme.palette.customColor.ratingCount,
                    lineHeight: 1.2,
                    letterSpacing: "-0.42px",
                  }}
                >
                  ({reviewCount})
                </Typography>
              )}
            </Stack>
          )}
        </Stack>

        {subtitleText && (
          <Typography
            sx={{
              fontSize: "12px",
              color: theme.palette.neutral[500],
              lineHeight: 1.3,
              pb: "2px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {subtitleText}
          </Typography>
        )}

        <Stack direction="row" alignItems="center" gap="8px" sx={{ pb: "6px" }}>
          {responseTime ? (
            <Stack direction="row" alignItems="center" gap="4px">
              {/* As wide as the verified badge above, so the time lines up with
                  the name. Centred on the text's line: a negative margin here
                  left the icon a pixel above the text on phones. */}
              <Box
                sx={{
                  width: verified ? 18 : 14,
                  display: "flex",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <i
                  className="fi fi-rr-clock"
                  style={{
                    fontSize: "14px",
                    lineHeight: 1,
                    display: "flex",
                    color: theme.palette.customColor.deliveryText,
                  }}
                />
              </Box>
              <Typography
                sx={{
                  fontSize: "12px",
                  fontWeight: 600,
                  color: theme.palette.customColor.deliveryText,
                  lineHeight: 1.3,
                }}
              >
                {t("In")} {responseTime}
              </Typography>
            </Stack>
          ) : null}
          {totalVehicles > 0 && (
            <Stack direction="row" alignItems="center" gap="4px">
              <i
                className="fi fi-rr-car-side"
                style={{
                  fontSize: "14px",
                  lineHeight: 1,
                  display: "flex",
                  color: theme.palette.customColor.deliveryText,
                }}
              />
              <Typography
                sx={{
                  fontSize: "12px",
                  fontWeight: 600,
                  color: theme.palette.customColor.deliveryText,
                  lineHeight: 1.3,
                }}
              >
                {totalVehicles}
              </Typography>
            </Stack>
          )}
        </Stack>

        {discount > 0 && (
          <Box
            sx={{
              alignSelf: "flex-start",
              backgroundColor: theme.palette.error.dangerLight,
              color: theme.palette.error.dangerText,
              fontSize: "12px",
              fontWeight: 600,
              px: "6px",
              py: "2px",
              borderRadius: "24px",
              lineHeight: 1.3,
            }}
          >
            -{discount}%
          </Box>
        )}
      </Stack>
    </Box>
  );
};

export default RentalProviderCard;
