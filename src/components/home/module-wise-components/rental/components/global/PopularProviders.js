import { useEffect, useMemo } from "react";
import { Box, Skeleton, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import CustomSlider from "components/common/CustomSlider";
import NewStoreCard from "components/cards/newCard/NewStoreCard";
import NewStoreCardSkeleton from "components/Shimmer/NewStoreCardSkeleton";
import { getToken } from "helper-functions/getToken";
import { setWishList } from "redux/slices/wishList";
import { useGetPopularProviders } from "../../rental-api-manage/hooks/popular-providers/useGetPopularProviders";
import { useGetWishList } from "../../rental-api-manage/hooks/react-query/wishlist/useGetWishlist";
import { useRentalProviderWishlist } from "../../rental-api-manage/hooks/react-query/wishlist/useRentalProviderWishlist";
import { normalizeProviderForStoreCard } from "./rentalProviderModel";

// Swiper breakpoints are min-width ascending.
const POPULAR_PROVIDERS_BREAKPOINTS = {
  481: { slidesPerView: 1.8 },
  601: { slidesPerView: 2.2 },
  901: { slidesPerView: 3 },
  1201: { slidesPerView: 3.5 },
};

const SKELETON_COUNT = 4;

const PopularProviders = ({ title, subtitle, limit = 10 }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const { data, isLoading } = useGetPopularProviders(limit);
  const providers = useMemo(
    () => (data ?? []).map(normalizeProviderForStoreCard),
    [data]
  );

  // Rental providers have their own wishlist, so the cards get it through
  // NewStoreCard's `wishlist` prop. Load the saved providers once for the
  // whole section so the hearts paint correctly.
  const { isWishlisted, toggle } = useRentalProviderWishlist();
  const { refetch: refetchWishlist } = useGetWishList((response) =>
    dispatch(setWishList(response))
  );
  useEffect(() => {
    if (getToken()) refetchWishlist();
  }, []);

  if (!isLoading && providers.length === 0) return null;

  return (
    <CustomSlider
      items={isLoading ? Array.from({ length: SKELETON_COUNT }) : providers}
      getKey={(item, index) => item?.id ?? index}
      renderItem={(item) =>
        isLoading ? (
          <NewStoreCardSkeleton />
        ) : (
          <NewStoreCard
            variant="normal"
            item={
              item.delivery_time
                ? {
                    ...item,
                    delivery_time: t("In {{time}}", {
                      time: item.delivery_time,
                    }),
                  }
                : item
            }
            imageUrl={item.cover_photo_full_url}
            wishlist={{
              isWishlisted: isWishlisted(item.id),
              onToggle: () => toggle(item),
            }}
            metaExtra={
              item.vehicles_count > 0 ? (
                <Stack direction="row" alignItems="center" gap="4px">
                  <Box
                    component="i"
                    className="fi fi-rr-car-side"
                    sx={{
                      fontSize: "13px",
                      lineHeight: 1,
                      display: "flex",
                      color: "customColor.deliveryText",
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "customColor.deliveryText",
                      lineHeight: 1.3,
                      whiteSpace: "nowrap",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {item.vehicles_count}
                  </Typography>
                </Stack>
              ) : null
            }
          />
        )
      }
      arrowVariant="section"
      title={
        isLoading ? (
          <Box>
            <Skeleton width={200} height={32} />
          </Box>
        ) : (
          <Stack gap="4px">
            <Typography
              component="h2"
              sx={{
                fontSize: { xs: "18px", md: "24px" },
                fontWeight: 700,
                color: "neutral.1050",
                lineHeight: 1.1,
                letterSpacing: "-1.2px",
              }}
            >
              {title ?? t("Popular Providers")}
            </Typography>
            {subtitle ? (
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: 400,
                  color: "neutral.500",
                  lineHeight: 1.3,
                }}
              >
                {subtitle}
              </Typography>
            ) : null}
          </Stack>
        )
      }
      slidesPerView={1.2}
      spaceBetween={16}
      breakpoints={POPULAR_PROVIDERS_BREAKPOINTS}
    />
  );
};

export default PopularProviders;
